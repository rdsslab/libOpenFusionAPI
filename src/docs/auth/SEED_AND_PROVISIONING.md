# Seeded Accounts & Instance Provisioning

How the initial accounts of an OpenFusionAPI instance are created, what password they get,
who knows that password, and how to automate all of it when the instance is provisioned for
someone else (a customer, a teammate, a CI runner).

Everything here is configuration: **no code change and no database access are needed** to run
any of the flows described.

---

## 1. What the seed creates

On a boot with `BUILD_DB=true` the platform seeds the default apps (`system`, `demo`), the
methods, the interval tasks — and these accounts:

| Account | Role (default `OFAPI_SEED_ACCOUNTS=all`) |
|---|---|
| `admin` | System admin (`as_admin`) |
| `superopenfusionapi` | System admin (`as_admin`) |
| `client_api` | API client with full access (`fullAccessCtrl`) |
| `demo` | Read-only in `dev` |
| `apiuser` (API client, not a user) | Default external API client used by `/apiclient/login` |

Ground rules of the seed, unchanged by everything below:

- It **only creates a row that does not exist**. It never overwrites the password of an
  existing account (the single exception is a row whose password column is *empty*, and only
  when `OFAPI_ALLOW_EMPTY_PASSWORD_RESTORE=true`).
- It never deletes anything. `OFAPI_DISABLE_DEFAULT_USERS=true` skips it entirely.
- The `unique` constraint is on `username`, so a pre-existing `admin` row is reused as-is
  whatever this file says.

---

## 2. The password of a seeded account

Seeded passwords are **not** shipped in the repository. They come from
`src/lib/db/seedPassword.js`:

- `OFAPI_ADMIN_PASSWORD` **set** → that value is used for every seeded account. It is the
  mode for development, CI and automated provisioning: whoever sets the variable is the one
  who knows the password.
- `OFAPI_ADMIN_PASSWORD` **unset** → a **random password per seeded account**, printed **once**
  at creation, in the boot output of the process that seeded it. That line is the only copy;
  later boots do not print it again.

The boot line looks like this:

```
[2026-12-11T09:00:00.000Z] [security] Seed: usuario 'admin' creado con contraseña aleatoria
(se muestra UNA sola vez): rp_2f7c1d84-... — cámbiala desde POST /user/changepassword.
Para fijar una propia usa OFAPI_ADMIN_PASSWORD.
```

Where that line lands depends on how you run the server: `npm start` → your terminal;
`npm start > server.log 2>&1`, pm2, systemd-journald or Docker logs → the process log.

### Enforced first password change

A seeded account is created with `change_password` set when the password is random (or when
`OFAPI_FORCE_PASSWORD_CHANGE=true`, see §4). While the flag is on, the session is **restricted
to the self-service endpoints**:

| Allowed while `change_password` is pending |
|---|
| `POST /user/changepassword` |
| `POST /system/logout/0.01` |
| `POST /user/forgotpassword`, `POST /user/resetpassword/confirm`, `GET /user/recovery/options` |

Everything else answers `401`. The decision is taken from the **database row**, re-read on
every request, so access is restored the moment the password is rotated — no need to wait for
the token to expire. `login` reports the situation in its response as
`must_change_password: true`.

`OFAPI_ENFORCE_CHANGE_PASSWORD=false` disables the restriction entirely (development and CI
where the extra step is in the way).

---

## 3. Variables of the seed

| Variable | Description | Default |
|---|---|---|
| `OFAPI_DISABLE_DEFAULT_USERS` | Do not create or repair any default account (users and `apiuser`). Existing rows are untouched. A fresh database then has **no account to log in with** | `false` |
| `OFAPI_ADMIN_PASSWORD` | Password used for every seeded account. Unset ⇒ random per account, printed once | — |
| `OFAPI_ADMIN_USER` | Username of the seeded admin account, instead of `admin` | `admin` |
| `OFAPI_ADMIN_EMAIL` | Email of the seeded admin account. It is what the OTP recovery and the startup notices need to work from minute one | `admin@example.com` |
| `OFAPI_SEED_ACCOUNTS` | `all` seeds the five accounts of §1; `admin` seeds **only** the admin account (and not the `apiuser` API client) | `all` |
| `OFAPI_FORCE_PASSWORD_CHANGE` | Force `change_password` even when the password came from `OFAPI_ADMIN_PASSWORD` | `false` |
| `OFAPI_ENFORCE_CHANGE_PASSWORD` | Apply the restriction of §2 while the flag is pending | `true` |
| `OFAPI_ALLOW_EMPTY_PASSWORD_RESTORE` | If a seeded row exists with an **empty** password column, restore the seed password. Off by default: without a password the account cannot log in, and the door in is the OTP flow | `false` |

---

## 4. Provisioning an instance for someone else

The case that matters when the server is sold as a service: the customer gets a URL and
credentials, and has **no access to the server** — so the printed random password is useless
to them, and a brand-new instance has no OTP data either. The provisioner is who must know
the password.

Recommended configuration per instance:

```bash
OFAPI_ADMIN_USER=acme-admin
OFAPI_ADMIN_EMAIL=admin@acme.com
OFAPI_ADMIN_PASSWORD=<generated by the provisioner>
OFAPI_SEED_ACCOUNTS=admin
OFAPI_FORCE_PASSWORD_CHANGE=true
BUILD_DB=true
```

Flow:

1. The provisioner generates the username (or uses the customer's), the password and reads
   the customer's email.
2. It starts the instance with the variables above. The database ends up with **one**
   account: `acme-admin`, email `admin@acme.com`, `change_password` pending. No
   `client_api`, no `demo`, no `apiuser`.
3. **Health check**: the provisioner logs in against
   `POST /api/system/system/login/prd` with Basic Auth using the password it generated. If
   the login fails, the provisioning fails — the customer never sees a broken server.
4. It hands the customer the URL, the username and the password through its own channel
   (portal/email), and **not** through the server's terminal.
5. The customer logs in; the platform forces the rotation at
   `POST /user/changepassword/prd` (the session is restricted to that until they do).

The credentials live in the provisioner's vault, so "forgot password" is a support operation
there, or the OTP flow once the customer configures email/Telegram on their own instance.

---

## 5. The three modes, side by side

| | `all` + random (default) | `all` + `OFAPI_ADMIN_PASSWORD` | `admin` + the four variables |
|---|---|---|---|
| Accounts seeded | 5 | 5 | 1 (`OFAPI_ADMIN_USER`) |
| Who knows the password | whoever reads the boot output | whoever sets the variable | the provisioner |
| Password at first login | random, printed once | yours | generated by the provisioner |
| Forced rotation | yes | no | yes (`OFAPI_FORCE_PASSWORD_CHANGE`) |
| Use it for | local install | dev / CI | selling instances |

---

## 6. If the password is lost

1. **OTP recovery** (works from minute one if the admin has a real email or a linked
   Telegram chat): `POST /user/forgotpassword` → code → `POST /user/resetpassword/confirm`.
   See [USER_RECOVERY.md](./USER_RECOVERY.md).
2. **No OTP configured**: empty the `password` column of the row and boot with
   `OFAPI_ALLOW_EMPTY_PASSWORD_RESTORE=true`; the seed repairs the account with the current
   seed password (random and printed again, or the one in `OFAPI_ADMIN_PASSWORD`).
3. Note that `OFAPI_ADMIN_PASSWORD` **does not** change the password of an account that
   already exists: it only applies when the row is created (or when it is empty and the
   restore flag is on).

---

## 7. How passwords are stored

- Format: `pbkdf2_sha512$<iterations>$<salt>$<hash>` — PBKDF2-HMAC-SHA512, 210 000
  iterations, 16-byte random salt per password. No shared secret, so leaking `JWT_KEY` does
  not expose the passwords.
- Rows from older versions are HMAC-SHA256 **without salt** keyed by `JWT_KEY`. They are
  accepted as a fallback and **re-hashed on the first successful login**; for a rolling
  migration from a server with a different `JWT_KEY`, list the old keys in `AUTH_LEGACY_KEYS`.
- Rows that store the password in **cleartext** do not authenticate: that fallback was
  removed. Those accounts must go through recovery.

---

## 8. Session revocation (token_version)

A JWT is a bearer token: while its signature is valid and it has not expired, the
server accepts it. Before this there was no way to revoke one — `logout` only
deleted the cookie, and changing the password left the open sessions alive.

The design constraint was **no new table and no extra query per request**. So the
revocation state lives in a field the authorization path already reads:

| Field | Who carries it | Who reads it |
|---|---|---|
| `ofapi_user.token_version` | user tokens (`login`) | the **system** app path, which already re-reads the user row |
| `ofapi_api_client.token_version` | API key tokens (`POST /apikey`) | the API-key path, which already reads the client row since the API key validation |

The token carries `token_version` inside its payload, and **the row wins**: if the
row's version is greater than the claim, the token was issued before a revocation
and is rejected (`src/lib/server/runtime/tokenVersionPolicy.js`).

Triggers that bump the version:

| Event | Effect |
|---|---|
| `POST /system/logout/0.01` | all sessions of that user issued before are out |
| `POST /user/changepassword` | the same, so a stolen token does not survive a password rotation |
| `POST /user/resetpassword` (admin reset) | the same |
| `enabled: false` on a user | the same (beyond the `enabled` check the system app already did) |
| API client password change | all API key tokens of that client are out, including the ones issued before the fix |
| API client suspended / inactive | the same |

Two deliberate details:

- **A token without the claim counts as version 0.** Nothing is ever rejected for
  having a "strange" claim, only for being older than the row. A format bug
  cannot lock everyone out; an explicit bump does expel.
- **`logout` returns `sessions_revoked`** so the client knows the revocation
  actually happened.

### What it does not cover

The version is only checked where the row is already read. For endpoints of apps
other than `system`, a user token is still verified as a pure JWT: those sessions
live until their `exp`. That is why the default session lifetime is short
(`OFAPI_TOKEN_TTL_SECONDS`, 900 s) and why rotating `JWT_KEY` is the kill switch:
it invalidates **every human session at once** (API keys are unaffected, they use
the per-app signing key that is random per installation since the security audit).

To shorten sessions that already exist, lower `exp_time` per user or rotate
`JWT_KEY`.

---

## 9. See also

- [USER_RECOVERY.md](./USER_RECOVERY.md): user CRUD, self-service change, admin reset, OTP
  recovery and its AppVars.
- [../flows/AUTH.md](../flows/AUTH.md): diagrams of the login and recovery pipelines.
- [../security/SECURITY_CERTIFICATE.md](../security/SECURITY_CERTIFICATE.md): the rate
  limiter and the rest of the security baseline.
- [env.example](../../../env.example): every variable with its default.