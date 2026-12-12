/**
 * Valores que la auditoría de seguridad retiró del repositorio.
 *
 * Este fichero existe por dos motivos:
 *
 *  1. **Pruebas de no regresión**: `demo_seed_secrets_test.js` y
 *     `seed_password_test.js` comprueban que estos valores NO vuelvan a aparecer
 *     en semillas ni en código. Necesitan el texto literal para poder buscarlo.
 *  2. **Documentación de la rotación**: son credenciales *comprometidas*, no
 *     credenciales en uso. Cualquier escáner de secretos las marcará; por eso
 *     `secret_scan.js` lleva este fichero en su allowlist explícita.
 *
 * NO añadir aquí credenciales activas. NO usar estos valores para conectarse a
 * nada: ya no sirven (o no deberían).
 */

/** Contraseña de MSSQL `sa` que estuvo en `src/lib/db/default/demo.js`. */
export const LEAKED_MSSQL_PASSWORD = "Of@piMs!2026#Db";

/** Credencial SFTP que estuvo en los endpoints `/api/demo/sftp/*`. */
export const LEAKED_SFTP_PASSWORD = "demo123";

/** Ruta de la clave privada SSH que estuvo en `/api/demo/sftp/download_image`. */
export const LEAKED_SFTP_KEY_PATH = "/tmp/sftp_keys/id_ed25519";

/** Contraseñas de los usuarios por defecto (issue #9). */
export const LEAKED_DEFAULT_USER_PASSWORDS = Object.freeze([
  "Sup3r@0penFusion!",
  "Cl13nt@0penFusion!",
  "Adm1n@0penFusion!",
  "D3m0@0penFusion!",
]);

/**
 * Contraseña que usa el harness de `dev/test` para arrancar su propio servidor.
 *
 * Es un valor de prueba **no comprometido**: las suites fijan
 * `OFAPI_ADMIN_PASSWORD` con él porque el seed ya no siembra contraseñas
 * públicas. No es un secreto del proyecto, pero tampoco conviene que ande
 * escrito en cinco ficheros sueltos.
 */
export const HARNESS_TEST_PASSWORD = "ofapi-harness-local-password";

/**
 * Token de Telegram de prueba, sin formato de token real a propósito: los
 * escáneres buscan `\d{8,10}:AA...`, y un valor con esa forma en el repo
 * devuelve falsos positivos eternos.
 */
export const FAKE_TELEGRAM_TOKEN =
  "123456789:AA-FAKE-TOKEN-NOT-REAL-FOR-LOCAL-TESTS-ONLY";

/**
 * JWT de prueba. Tiene la forma de un JWT real (tres segmentos base64url) para
 * que los caminos que lo parsean funcionen, pero la firma no verifica contra
 * ninguna clave y el payload dice literalmente que es falso.
 */
export const FAKE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
  "eyJkYXRhIjp7ImFwaWtleSI6eyJpZGFwcCI6IlJFUExBQ0VfV0lUSF9GQUtFX1RPS0VOIiwiaWRjbGllbnQiOiJSRVBMQUNFX1dJVEhfRkFLRV9DTElFTlQifX0s" +
  "ImV4cCI6NDA3MDkwODgwMCwibmJmIjoxOTAwMDAwMDAwLCJpYXQiOjE5MDAwMDAwMDB9." +
  "FAKE-SIGNATURE-NOT-A-REAL-JWT";