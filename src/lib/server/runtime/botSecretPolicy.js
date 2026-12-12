/**
 * Política de acceso al token de un bot (módulo puro).
 *
 * El token de Telegram es la credencial del bot: quien lo tiene puede enviar
 * mensajes como el bot y leer sus updates. `GET /bots?include_token=true` lo
 * devolvía a cualquiera con `bots:read` —permiso que tiene el usuario `demo` del
 * seed—, así que un rol de lectura podía extraer todos los tokens.
 *
 * La GUI no necesita el token en claro para trabajar con un bot:
 *  - **editarlo** se hace pegando uno nuevo (ya hay lógica de "token cambiado =>
 *    re-habilitar"), nunca hace falta el anterior;
 *  - **verificarlo** lo hace el propio worker con `getMe()` en el arranque, y ese
 *    resultado ya vive en los atributos de runtime (conectado como @usuario, o el
 *    error de token).
 *
 * Así que el valor por defecto es un *descriptor* (`configured` + `hint`), y el
 * token completo se entrega solo a quien tiene el permiso `bots:secrets`, con
 * registro en auditoría.
 */

/**
 * @param {unknown} token valor guardado (o una referencia a AppVar `$_...`).
 * @returns {{configured: boolean, hint: string}} `hint` son los últimos
 * caracteres, para que el operador distinga un token de otro sin leerlo entero.
 */
export function describeToken(token) {
  const value = typeof token === "string" ? token.trim() : "";
  if (value === "") {
    return { configured: false, hint: "" };
  }
  return { configured: true, hint: value.length > 4 ? value.slice(-4) : "" };
}

/**
 * Quita el token de un bot y deja el descriptor en su lugar.
 * No muta el original.
 *
 * @param {object} bot fila/proyección tal como la devuelve la capa de datos.
 * @returns {object} copia sin `token`, con `token_configured`/`token_hint`.
 */
export function maskBotToken(bot) {
  if (!bot || typeof bot !== "object" || Array.isArray(bot)) return bot;

  // Las consultas devuelven instancias de Sequelize: copiarlas con spread deja
  // solo `dataValues` y la respuesta perdería los getters. Se normalizan antes.
  const plain = typeof bot.toJSON === "function" ? bot.toJSON() : bot;
  if (!plain || typeof plain !== "object" || Array.isArray(plain)) return plain;

  const { token, ...rest } = plain;
  const described = describeToken(token);
  return {
    ...rest,
    token_configured: described.configured,
    token_hint: described.hint,
  };
}

/** Aplica `maskBotToken` a una lista. */
export function maskBotTokens(bots) {
  if (!Array.isArray(bots)) return bots;
  return bots.map((bot) => maskBotToken(bot));
}

/**
 * Redacta el campo `token` de un snapshot (historial de versiones de un bot) sin
 * tocar el resto: el snapshot completo lleva la credencial igual que la fila.
 */
export function maskBotSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== "object") return snapshot;

  if (Array.isArray(snapshot)) {
    return snapshot.map((item) => maskBotSnapshot(item));
  }

  const plain = typeof snapshot.toJSON === "function" ? snapshot.toJSON() : snapshot;
  if (!plain || typeof plain !== "object" || Array.isArray(plain)) return plain;

  // Caso 1: el token está en el primer nivel (la fila del bot).
  if ("token" in plain) {
    const { token, ...rest } = plain;
    return { ...rest, token_configured: describeToken(token).configured };
  }

  // Caso 2: es una fila del historial (`ofapi_bot_bkp`) y el token vive dentro
  // de `data`, que es el snapshot completo del bot.
  if (plain.data && typeof plain.data === "object" && !Array.isArray(plain.data)) {
    const inner = typeof plain.data.toJSON === "function" ? plain.data.toJSON() : plain.data;
    if (inner && typeof inner === "object" && "token" in inner) {
      const { token, ...restData } = inner;
      return { ...plain, data: { ...restData, token_configured: describeToken(token).configured } };
    }
  }

  return plain;
}