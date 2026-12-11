import { login, getUserById } from "../db/user.js";
import { getUserPasswordTokenFromRequest } from "./auth.js";
import { hasPermission, actionFromMethod } from "./permissions.js";
import { resolveResource } from "./resourceMapper.js";
import { ApiClient, ApiKey } from "../db/models.js";
import { isApiKeyTokenUsable } from "./runtime/apiKeyPolicy.js";
import { isChangePasswordPending, isChangePasswordEnforced } from "./auth.js";
import { isTokenVersionRevoked } from "./runtime/tokenVersionPolicy.js";

/**
 * Recursos que una sesión con cambio de contraseña obligatorio SÍ puede usar.
 *
 * Todo lo demás se deniega mientras el flag siga puesto: el objetivo es que una
 * cuenta sembrada con clave aleatoria (o marcada por un reset) no recorra la API
 * antes de rotarla. Sin esto, `change_password` era decorativo.
 */
const PASSWORD_CHANGE_ALLOWED_RESOURCES = new Set([
  "/user/changepassword",
  "/system/logout/0.01",
  "/user/forgotpassword",
  "/user/resetpassword/confirm",
  "/user/recovery/options",
]);

export class AuthService {
  /**
   * Evaluates Bearer-based authorization.
   *
   * Priority for an internal user:
   *   1. as_admin bypass
   *   2. self-service endpoints (changepassword, linktelegram)
   *   3. endpoint.ctrl.users allowlist (when non-empty)
   *   4. endpoint.ctrl.authenticated ("any valid session")
   *   5. ctrl.env[environment][resource][action]
   *   6. deny (fail-closed)
   *
   * An ApiKey token is granted when it identifies a real client AND a real,
   * enabled key of that client for this app, still inside their validity window.
   * Comparing only `apikey.idapp == idapp` is not enough: the token carries a
   * caller-chosen `idclient`, so a leaked signing key would allow forging one
   * for a client that does not exist.
   */
  static async check_auth_Bearer(handler, data_aut) {
    let check = false;

    // ── ApiKey path ──
    if (data_aut?.Bearer?.data?.apikey?.idapp) {
      check = await AuthService.checkApiKeyToken(
        handler,
        data_aut.Bearer.data.apikey
      );
      // Fail-closed: un token de API key que no valida no cae al camino de
      // usuario admin (no lleva claim `admin`), así que se corta aquí.
      if (!check) {
        return false;
      }
    } else if (data_aut?.Bearer?.data?.admin && handler.params) {
      const tokenUser = data_aut.Bearer.data.admin;

      // For system endpoints re-read the user from the DB on every request so
      // permission changes (as_admin / ctrl.env) take effect immediately and
      // not only at the next login. If the user no longer exists or was
      // disabled → deny.
      let user = tokenUser;
      if (handler.params.app === "system") {
        const fresh = await AuthService.freshUser(tokenUser);
        if (!fresh) return false;
        if (fresh.enabled === false) return false;
        user = fresh;

        // Sesion revocada: el token es anterior al ultimo logout / cambio de
        // contraseña / reset / baja. Se decide con la fila, que en este camino ya
        // se lee (ninguna consulta extra), y un token sin el claim cuenta como
        // version 0: los emitidos antes del fix siguen funcionando.
        if (isTokenVersionRevoked(user.token_version, data_aut?.Bearer?.data?.token_version)) {
          return false;
        }

        // Cambio de contraseña obligatorio: la sesión queda restringida a los
        // endpoints de autoservicio. Se comprueba con la fila re-leída de la BD
        // (no con el claim), así que en cuanto se rota la clave el acceso vuelve
        // sin esperar a que caduque el token.
        if (isChangePasswordEnforced() && isChangePasswordPending(user.change_password)) {
          if (!PASSWORD_CHANGE_ALLOWED_RESOURCES.has(handler.params.resource)) {
            return false;
          }
        }
      }

      const userCtrl = user.ctrl || {};

      // as_admin — global bypass (backward-compatible). Checked before the
      // per-endpoint allowlist so a superadmin is never locked out of an
      // endpoint that restricts itself to a list of users.
      if (userCtrl.as_admin === true) {
        return true;
      }

      // Self-service password change (`/user/changepassword`): any user with a
      // valid session may change their own password. Access control here is the
      // current-password validation performed by `updateUserPassword` (old
      // password must match), NOT the generic `users:<action>` resource
      // permission — otherwise users with an empty/limited ctrl cannot comply
      // with a forced password change on first login.
      if (handler.params.resource === "/user/changepassword") {
        return true;
      }

      // Vincular Telegram (`/user/linktelegram`): cualquier usuario con sesión
      // válida puede vincular su propio chat. El `admin` claim lo ata a su
      // cuenta; sin él (token de ApiKey) la operación de usuario no aplica.
      if (
        handler.params.resource === "/user/linktelegram" &&
        data_aut?.Bearer?.data?.admin
      ) {
        return true;
      }

      // Per-endpoint user allowlist (`endpoint.ctrl.users`). The canonical
      // value is an array of iduser (BIGINT, as number or string). Usernames
      // are also accepted for compatibility with older documentation/backups.
      // An empty array means "no per-user restriction"; the resource
      // permission below still applies.
      const endpointUsers = Array.isArray(handler.params.ctrl?.users)
        ? handler.params.ctrl.users
        : [];
      if (endpointUsers.length > 0) {
        const iduser = user?.iduser;
        const username = user?.username;
        const allowed = endpointUsers.some((entry) => {
          if (entry === null || entry === undefined) return false;
          if (iduser !== null && iduser !== undefined && String(entry) === String(iduser)) {
            return true;
          }
          return username !== null && username !== undefined && String(entry) === String(username);
        });
        if (!allowed) return false;
      }

      // Any authenticated user (no resource permission required). Used by
      // documentation/discovery/self-service endpoints that used to be public
      // and only need a valid session, never a granular permission.
      if (handler.params.ctrl?.authenticated === true) {
        return true;
      }

      // Granular ctrl.env evaluation
      if (handler.params.app === "system") {
        const endpointResource = handler.params.ctrl?.resource || null;
        const resolvedResource =
          endpointResource ||
          resolveResource(handler.params.ctrl, handler.params.resource);
        const environment = handler.params.environment;
        const action = actionFromMethod(handler.params.method);

        if (resolvedResource) {
          check = hasPermission(userCtrl, environment, resolvedResource, action);
        } else {
          // Unmapped resource → deny (system app requires explicit permission)
          check = false;
        }
      }
    }

    return check;
  }

  /**
   * Valida un token de API key contra la base de datos y aplica la política pura
   * de `runtime/apiKeyPolicy.js`.
   *
   * El JWT solo demuestra que alguien con la `jwt_key` de la app firmó
   * `{apikey:{idapp, idclient}}`; no demuestra que ese cliente exista ni que su
   * key siga vigente. Sin estas lecturas el token era irrevocable: deshabilitar
   * la key no la invalidaba hasta su `endAt`.
   *
   * Devuelve `false` ante cualquier duda (fail-closed), incluidos los errores de
   * base de datos: un fallo de la lectura no puede conceder acceso.
   */
  static async checkApiKeyToken(handler, apikey) {
    try {
      const idclient = apikey?.idclient ? String(apikey.idclient) : null;

      const client = idclient
        ? await ApiClient.findOne({
            where: { idclient },
            attributes: ["idclient", "status", "startAt", "endAt", "token_version"],
          })
        : null;

      // El token no lleva `idkey`, asi que se acepta si alguna key del par
      // (idapp, idclient) está habilitada y vigente.
      const keys = idclient
        ? await ApiKey.findAll({
            where: { idapp: String(apikey.idapp), idclient },
            attributes: ["idkey", "enabled", "startAt", "endAt"],
          })
        : [];

      return isApiKeyTokenUsable(
        apikey,
        handler?.params?.idapp,
        client ? (client.toJSON ? client.toJSON() : client) : null,
        (keys || []).map((key) => (key.toJSON ? key.toJSON() : key)),
      );
    } catch (error) {
      console.error("AuthService.checkApiKeyToken:", error);
      return false;
    }
  }

  /**
   * Re-reads the user from the DB using the JWT admin claim.
   * Returns null if the user no longer exists or the lookup fails.
   */
  static async freshUser(tokenUser) {
    if (!tokenUser?.iduser) {
      // Token interno de sistema creado por CreateOpenFusionAPIToken
      // (index.js en el arranque): no corresponde a ninguna fila de usuario,
      // por lo que no hay nada que releer de la BD. Es el token con el que el
      // scheduler de interval tasks autentica los endpoints de la app system.
      if (
        tokenUser?.username === "openfusionapi" &&
        tokenUser?.ctrl?.as_admin === true
      ) {
        return tokenUser;
      }
      return null;
    }
    try {
      const fresh = await getUserById(tokenUser.iduser);
      return fresh ? (fresh.toJSON ? fresh.toJSON() : fresh) : null;
    } catch (error) {
      console.error("AuthService.freshUser:", error);
      return null;
    }
  }

  static async check_auth_Basic(handler, data_aut) {
    const user = await login(data_aut.Basic.username, data_aut.Basic.password);

    if (user.login) {
      data_aut.Bearer.data = user;
      return AuthService.check_auth_Bearer(handler, data_aut) ? user : null;
    } else {
      return false;
    }
  }

  /**
   * True when the request originates from the loopback interface.
   * Used by `access: 4` ("Local only"): the endpoint still requires a valid
   * token, but it is only reachable from the same host.
   */
  static isLocalRequest(request) {
    const candidates = [
      request?.ip,
      request?.socket?.remoteAddress,
      request?.raw?.socket?.remoteAddress,
    ]
      .filter(Boolean)
      .map((value) => String(value).trim().toLowerCase());

    return candidates.some((address) => {
      // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1) and plain loopback.
      const normalized = address.startsWith("::ffff:") ? address.slice(7) : address;
      return (
        normalized === "::1" ||
        normalized === "localhost" ||
        /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(normalized)
      );
    });
  }

  static async check_auth(handler, request, reply) {
    // access: 4 = "Local only". Enforced before authentication so a remote
    // client cannot even probe credentials against local-only endpoints.
    if (handler.params.access === 4 && !AuthService.isLocalRequest(request)) {
      reply.code(403).send({
        error: "This endpoint is only available from localhost.",
        url: request.url,
      });
      return;
    }

    if (handler.params.access > 0) {
      const data_aut = getUserPasswordTokenFromRequest(request);

      if (handler.params.app === "system") {
        if (await AuthService.check_auth_Bearer(handler, data_aut)) {
          request.openfusionapi.user = data_aut.Bearer.data;
        } else {
          reply.code(401).send({
            error: "The System API requires a valid Token.",
            url: request.url,
          });
          return;
        }
      } else {
        switch (handler.params.access) {
          case 1: // Basic
            if (data_aut.Basic.username && data_aut.Basic.password) {
              const checkbasic = await AuthService.check_auth_Basic(
                handler,
                data_aut
              );
              if (checkbasic) {
                request.openfusionapi.user = checkbasic;
              } else {
                reply.code(401).send({
                  error: "Invalid Username or Password",
                  url: request.url,
                });
                return;
              }
            } else {
              reply.code(401).send({
                error: "The API requires a valid Username y Password",
                url: request.url,
              });
            }
            break;

          case 3:
            if (await AuthService.check_auth_Bearer(handler, data_aut)) {
              request.openfusionapi.user = data_aut.Bearer.data;
            } else if (data_aut.Basic.username && data_aut.Basic.password) {
              const checkbasic = await AuthService.check_auth_Basic(
                handler,
                data_aut
              );
              if (checkbasic) {
                request.openfusionapi.user = checkbasic;
              } else {
                reply.code(401).send({
                  error: "Invalid Username or Password",
                  url: request.url,
                });
                return;
              }
            } else {
              reply.code(401).send({
                error: "The API requires a Token or Username and Password",
                url: request.url,
              });
            }
            break;

          default:
            if (await AuthService.check_auth_Bearer(handler, data_aut)) {
              request.openfusionapi.user = data_aut.Bearer.data;
            } else {
              reply.code(401).send({
                error: "The API requires a valid Token.",
                url: request.url,
              });
              return;
            }
            break;
        }
      }
    }
  }
}
