# Auth & Users

Documentation for the internal authentication and user-management flows of OpenFusionAPI.

- [User Management & Password Recovery](./USER_RECOVERY.md): user CRUD, self-service password
  change, admin password reset, and the OTP password-recovery flow delivered by email and/or
  Telegram, including configuration AppVars and the Telegram Recovery bot.
- [Seeded Accounts & Instance Provisioning](./SEED_AND_PROVISIONING.md): which accounts the
  boot creates, how their password is decided (`OFAPI_ADMIN_PASSWORD`, random printed once),
  how the mandatory first password change is enforced, and the full recipe to provision an
  instance for someone else without giving them access to the server.
- Flow diagrams of the authentication and recovery pipelines (human reference):
  [../flows/AUTH.md](../flows/AUTH.md).
- Security certificate including the brute-force authentication rate limiter:
  [../security/SECURITY_CERTIFICATE.md](../security/SECURITY_CERTIFICATE.md).