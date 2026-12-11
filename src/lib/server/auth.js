import {
  createHmac,
  createHash,
  randomUUID,
  randomBytes,
  pbkdf2Sync,
  timingSafeEqual,
} from "crypto";
import jwt from "jsonwebtoken";
import { Buffer } from "node:buffer";
import { GenToken, JWTKEY } from "./functionVars.js";
import { getCorrectedNowSeconds } from "./timeSync.js";

export function checkToken(token, key = JWTKEY) {
  if (token) {
    try {
      const decodedToken = tokenVerify(token, key);

      if (decodedToken && decodedToken.data) {
        return decodedToken.data;
      }

      return false;
    } catch (error) {
      return false;
    }
  } else {
    return false;
  }
}

export function CreateRandomPassword(prefix = "rp") {
  const password = prefix + "_" + randomUUID();
  return { password, encrypted: EncryptPwd(password) };
}

/**
 * ¿Tiene este usuario el cambio de contraseña obligatorio pendiente?
 *
 * `change_password` es bool
 */
export function isChangePasswordPending(flag) {
  return flag === true || flag === "true" || flag === 1 || flag === "1";
}

/**
 * ¿Está activo el bloqueo por cambio de contraseña? Por defecto SÍ: una cuenta
 * sembrada con clave aleatoria (o una marcada por un reset) no debería poder
 * usar la API antes de rotarla.
 *
 * `OFAPI_ENFORCE_CHANGE_PASSWORD=false` lo desactiva para entornos de
 * desarrollo/CI que necesitan credenciales conocidas sin el paso extra.
 */
export function isChangePasswordEnforced() {
  return String(process.env.OFAPI_ENFORCE_CHANGE_PASSWORD ?? "true").toLowerCase() !== "false";
}

/**
 * Formato del hash de contraseña: PBKDF2-HMAC-SHA512 con sal aleatoria por
 * contraseña. El prefijo va en el propio valor guardado, así que subir las
 * iteraciones más adelante no deja hashes viejos sin verificar: se leen las
 * iteraciones de cada fila y `passwordMatches` pide re-hash cuando quedan por
 * debajo de las actuales.
 *
 * Antes era HMAC-SHA256 sin sal con la JWT_KEY: un único diccionario rompía todo
 * el servidor a la vez (mismos passwords = mismos hashes) y la filtración de
 * JWT_KEY exponía todas las contraseñas.
 */
const PASSWORD_HASH_PREFIX = "pbkdf2_sha512";
/** Prefijo del formato actual, para que otras capas reconozcan el hash. */
export const PASSWORD_HASH_PREFIX_TAG = PASSWORD_HASH_PREFIX;
const PBKDF2_ITERATIONS = 210000;
const PBKDF2_SALT_BYTES = 16;
const PBKDF2_KEYLEN = 64;
const PBKDF2_DIGEST = "sha512";

/** Longitud del hash completo, para validar antes de tocar la base. */
export function isPasswordHashed(value) {
  if (typeof value !== "string") return false;
  const [prefix, iterations, salt, hash] = value.split("$");
  if (prefix !== PASSWORD_HASH_PREFIX) return false;
  if (!/^\d+$/.test(iterations || "")) return false;
  return Boolean(salt) && Boolean(hash);
}

export function EncryptPwd(pwd) {
  const salt = randomBytes(PBKDF2_SALT_BYTES);
  const hash = pbkdf2Sync(
    String(pwd ?? ""),
    salt,
    PBKDF2_ITERATIONS,
    PBKDF2_KEYLEN,
    PBKDF2_DIGEST,
  );
  return [
    PASSWORD_HASH_PREFIX,
    PBKDF2_ITERATIONS,
    salt.toString("base64"),
    hash.toString("base64"),
  ].join("$");
}

/**
 * Hash legacy (HMAC-SHA256 sin sal con la JWT_KEY). Se mantiene SOLO para
 * verificar filas antiguas durante la migración: nunca se vuelve a escribir.
 *
 * Sin JWT_KEY configurada no hay nada que comparar: se devuelve una cadena que
 * no puede coincidir con ningún hash almacenado (vacía), en vez de lanzar.
 */
function encryptPwdLegacy(pwd) {
  if (typeof JWTKEY !== "string" || JWTKEY.trim() === "") {
    return "";
  }
  return createHmac("sha256", JWTKEY).update(String(pwd ?? "")).digest("hex");
}

/**
 * Claves legacy para la migración de servidores con otra/ninguna JWT_KEY.
 * Se leen de la env var AUTH_LEGACY_KEYS (separada por comas).
 */
export function getLegacyPasswordKeys() {
  const raw = process.env.AUTH_LEGACY_KEYS;
  if (typeof raw === "string" && raw.trim()) {
    return raw.split(",").map((k) => k.trim()).filter(Boolean);
  }
  return [];
}

/**
 * Verifica una contraseña contra el hash almacenado y avisa si hay que
 * re-escribirlo con el formato actual.
 *
 * Orden:
 *  1. Formato actual (PBKDF2 con sal) -> verifica con las iteraciones de la fila.
 *     `needsRehash` si esas iteraciones quedaron por debajo de las vigentes.
 *  2. Formato legacy (HMAC sin sal con la JWT_KEY actual o con AUTH_LEGACY_KEYS)
 *     -> válida + rehash, para que el login migre la fila.
 *
 * NO se acepta la igualdad en texto plano. Ese fallo convertía cualquier fila
 * con la contraseña en claro —de una alta o un reset antiguos— en un login
 * válido, y bastaba con leer la columna para entrar.
 *
 * @param {string} plain contraseña en claro ingresada
 * @param {string} storedHash valor almacenado en la columna password
 * @returns {{ valid: boolean, needsRehash: boolean }}
 */
export function passwordMatches(plain, storedHash) {
  if (
    typeof plain !== "string" ||
    typeof storedHash !== "string" ||
    storedHash === ""
  ) {
    return { valid: false, needsRehash: false };
  }

  if (storedHash.startsWith(`${PASSWORD_HASH_PREFIX}$`)) {
    const [, iterationsRaw, saltB64, hashB64] = storedHash.split("$");
    const iterations = Number(iterationsRaw);
    if (!Number.isInteger(iterations) || iterations < 1) {
      return { valid: false, needsRehash: false };
    }

    let salt;
    let expected;
    try {
      salt = Buffer.from(saltB64 || "", "base64");
      expected = Buffer.from(hashB64 || "", "base64");
    } catch (e) {
      return { valid: false, needsRehash: false };
    }

    if (salt.length === 0 || expected.length === 0) {
      return { valid: false, needsRehash: false };
    }

    const actual = pbkdf2Sync(plain, salt, iterations, expected.length, PBKDF2_DIGEST);
    const valid =
      actual.length === expected.length && timingSafeEqual(actual, expected);

    return { valid, needsRehash: valid && iterations < PBKDF2_ITERATIONS };
  }

  // ── Migración: formato legacy ──
  const legacyHash = encryptPwdLegacy(plain);
  if (legacyHash !== "" && legacyHash === storedHash) {
    return { valid: true, needsRehash: true };
  }

  for (const key of getLegacyPasswordKeys()) {
    const hash = createHmac("sha256", key).update(plain).digest("hex");
    if (hash === storedHash) {
      return { valid: true, needsRehash: true };
    }
  }

  return { valid: false, needsRehash: false };
}

export function tokenVerify(token, key = JWTKEY) {
  return jwt.verify(token, key, { clockTimestamp: getCorrectedNowSeconds() });
}

export function getUserPasswordTokenFromRequest(req) {
  const authHeader = req.headers?.authorization;
  let username, token, password, data_token;

  if (authHeader?.startsWith("Basic ")) {
    const encoded = authHeader.split(" ")[1] ?? "";
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    const idx = decoded.indexOf(":");
    if (idx >= 0) {
      username = decoded.slice(0, idx);
      password = decoded.slice(idx + 1);
    } else {
      username = decoded;
      password = undefined;
    }
  } else if (authHeader?.startsWith("Bearer ")) {
    let jwt_key = JWTKEY;
    token = authHeader.split(" ")[1];

    const decodedToken = jwt.decode(token);

    if (decodedToken?.data?.apikey?.idclient) {
      jwt_key = req?.openfusionapi?.handler?.params?.jwt_key || JWTKEY;
    }

    /*
    if (token.startsWith("OFAPI_KEY@")) {
      token = token.slice("OFAPI_KEY@".length);
      jwt_key = req?.openfusionapi?.handler?.params?.jwt_key || JWTKEY;
    }
    */

    try {
      data_token = checkToken(token, jwt_key);
    } catch (e) {
      data_token = null;
    }
  } else {
    try {
      let token = req.cookies.OFAPI_TOKEN;
      data_token = checkToken(token);
    } catch (e) {
      data_token = null;
    }
  }

  return { Basic: { username, password }, Bearer: { token, data: data_token } };
}

export function websocketUnauthorized(socket) {
  socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
  socket.destroy();
}

export function checkAPIToken(app, endpointData, jwtoken) {
  try {
    let data = tokenVerify(jwtoken);

    if (data && data.app && data.env) {
      return data.app == app && data.env == endpointData.env;
    }

    return false;
  } catch (error) {
    return false;
  }
}

export const md5 = (data) => {
  const hash = createHash("md5");
  hash.update(typeof data !== "string" ? JSON.stringify(data) : data);
  return hash.digest("hex");
};

export const CreateOpenFusionAPIToken = () => {
  return GenToken(
    {
      admin: {
        username: "openfusionapi",
        first_name: "openfusionapi",
        last_name: "openfusionapi",
        ip: "127.0.0.0",
        enabled: true,
        ctrl: {
          as_admin: true,
        },
      },
    },
    60 * 60 * 24 * 365,
  );
};

let cachedSystemToken = null;

/**
 * Token de sistema con el que el propio servidor se autentica contra la app `system`
 * (worker de interval tasks y llamadas internas como el envío del password del
 * apiclient por email).
 *
 * Se emite una sola vez por proceso y se guarda EN MEMORIA (no se expone como
 * variable de entorno). Comparte firma/claims con el token que emite el arranque.
 */
export const getSystemToken = () => {
  if (!cachedSystemToken) {
    cachedSystemToken = CreateOpenFusionAPIToken();
  }
  return cachedSystemToken;
};
