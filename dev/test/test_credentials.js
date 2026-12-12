// Credenciales compartidas por las suites de dev/test.
import { HARNESS_TEST_PASSWORD } from "./known_leaked_secrets.js";
//
// Origen de la verdad: DEFAULT_USERS en src/lib/db/user.js, que es lo que crea
// el servidor al arrancar con BUILD_DB=true. Desde la auditoria de seguridad
// (issue #9) esas contraseas ya NO van literales en el codigo: el seed usa
// OFAPI_ADMIN_PASSWORD si esta definida y, si no, una clave aleatoria que se
// imprime una sola vez al crear la cuenta. Las suites que arrancan su propio
// servidor (index.js, owasp_top10.js, cache_validation.js, ws_cache_events.js)
// fijan OFAPI_ADMIN_PASSWORD y OFAPI_ENFORCE_CHANGE_PASSWORD=false en el entorno
// del proceso hijo, asi que este valor sigue siendo el que se siembra.
// Hasta v13.2.1 la clave del admin era
// "admin@admin"; el commit 7b3cc5a ("endurecer usuarios, credenciales default y
// auditoria") la cambio por una clave hardcodeada y no actualizo las 10 suites que
// la tenian hardcodeada, asi que todas ellas moria con 401 en el STEP 1 y el
// validation packet entero era inecutable.
//
// Se exporta desde aqui para que el valor este en un solo sitio: cambiar la
// clave del seed no vuelve a requerir tocar diez archivos, y basta con
// redefinir OFAPI_TEST_USER/OFAPI_TEST_PASS (y OFAPI_ADMIN_PASSWORD, que es la
// que siembra el servidor) para apuntar a otro entorno.

export const TEST_BASE_URL = process.env.OFAPI_BASE_URL || "http://localhost:3000";
export const TEST_USER = process.env.OFAPI_TEST_USER || "admin";
export const TEST_PASSWORD = process.env.OFAPI_TEST_PASS || HARNESS_TEST_PASSWORD;

/** Header `Authorization: Basic ...` para las credenciales por defecto. */
export const basicAuthHeader = (user = TEST_USER, password = TEST_PASSWORD) =>
  `Basic ${Buffer.from(`${user}:${password}`, "utf8").toString("base64")}`;
