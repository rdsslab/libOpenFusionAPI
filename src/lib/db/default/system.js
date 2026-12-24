import { readFileSync } from "node:fs";

// Síntoma del seed: el código del bot se lee desde su archivo fuente, nunca se
// duplica inline, así que la versión versionada y la desplegada no divergen.
const systemBotSource = readFileSync(
  new URL(
    "../../server/functions/system/prd/user/systemBot.telegram.js",
    import.meta.url,
  ),
  "utf8",
);

export const system_app = {
  "vars": {},
  "params": {
    "users": []
  },
  "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
  "app": "system",
  "rowkey": 387,
  "iduser": null,
  "enabled": true,
  "description": "App System",
  // Sin jwt_key: es un secreto por instalación que genera restoreAppFromBackup
  // (src/lib/db/appJwtKey.js). Nunca volver a hardcodearla aquí. La clave antigua
  // se detecta y se rota en el primer arranque (ver appJwtKey.js).
  "createdAt": "2025-11-21T22:04:52.650Z",
  "updatedAt": "2025-11-22T00:11:41.979Z",
  "vrs": [
    {
      "value": "ok",
      "idvar": "d384f7ac-2dc1-4fa2-9b11-325e65d671c3",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_ZZ_TEST_PROBE",
      "type": "string",
      "environment": "prd",
      "createdAt": "2026-03-28T23:51:38.957Z",
      "updatedAt": "2026-03-28T23:51:38.957Z"
    },
    {
      "value": "ok",
      "idvar": "1862a5f1-c691-4296-9e68-def58fbe2dbb",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_ZZ_TEST_PROBE_CLEANUP",
      "type": "string",
      "environment": "qa",
      "createdAt": "2026-03-28T23:51:44.917Z",
      "updatedAt": "2026-03-28T23:51:44.917Z"
    },
    {
      "value": "before_create_app",
      "idvar": "4ba8bd0a-24b3-4301-93c6-d366fd8e7e14",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_ZZ_FLOW_MARKER",
      "type": "string",
      "environment": "dev",
      "createdAt": "2026-03-28T23:51:55.035Z",
      "updatedAt": "2026-03-28T23:51:55.035Z"
    },
    {
      // Booleano JSON de verdad, no el string "true". Antes se sembraba como texto:
      // la columna quedaba en `json_typeof = string` y el runtime entregaba la cadena,
      // que en JavaScript es truthy aunque valga "false". Un flag de recuperacion
      // de contrasena apagado se leia como encendido. Ver src/lib/db/appvarType.js.
      "value": true,
      "idvar": "c1d2e3f4-a5b6-4c7d-8e9f-0a1b2c3d4e5f",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_RESET_EMAIL_ENABLED",
      "type": "boolean",
      "environment": "prd",
      "createdAt": "2026-09-06T00:00:00.000Z",
      "updatedAt": "2026-09-06T00:00:00.000Z"
    },
    {
      // Booleano JSON de verdad, igual que $_VAR_RESET_EMAIL_ENABLED.
      "value": true,
      "idvar": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_RESET_TELEGRAM_ENABLED",
      "type": "boolean",
      "environment": "prd",
      "createdAt": "2026-09-06T00:00:00.000Z",
      "updatedAt": "2026-09-06T00:00:00.000Z"
    },
    {
      "value": "{\"host\":\"smtp.example.com\",\"port\":587,\"secure\":false,\"auth\":{\"user\":\"demo@example.com\",\"pass\":\"demo-pass\"}}",
      "idvar": "255365e2-e4a3-4615-b86d-d655f14a604b",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_EMAIL_TRANSPORT",
      "type": "json",
      "environment": "prd",
      "createdAt": "2026-09-06T00:00:00.000Z",
      "updatedAt": "2026-09-06T00:00:00.000Z"
    },
    {
      "value": "no-reply@openfusionapi.local",
      "idvar": "c891381d-eb3a-45ef-9661-49000c43d1cd",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_EMAIL_FROM",
      "type": "string",
      "environment": "prd",
      "createdAt": "2026-09-06T00:00:00.000Z",
      "updatedAt": "2026-09-06T00:00:00.000Z"
    },
    {
      "value": "PLACEHOLDER_REEMPLAZAR_CON_TOKEN_REAL",
      "idvar": "64b65f1e-55c1-487f-959c-573717458984",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_TELEGRAM_TOKEN",
      "type": "string",
      "environment": "prd",
      "createdAt": "2026-09-06T00:00:00.000Z",
      "updatedAt": "2026-09-06T00:00:00.000Z"
    },
    {
      "value": "",
      "idvar": "3a4b5c6d-7e8f-4a9b-b0c1-d2e3f4a5b6c7",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_ADMIN_GROUP_CHAT_ID",
      "type": "string",
      "environment": "prd",
      "createdAt": "2026-09-08T00:00:00.000Z",
      "updatedAt": "2026-09-08T00:00:00.000Z"
    },
    {
      "value": "",
      "idvar": "4b5c6d7e-8f9a-4b0c-b1d2-e3f4a5b6c7d8",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_ADMIN_ALERT_CURSOR",
      "type": "string",
      "environment": "prd",
      "createdAt": "2026-09-08T00:00:00.000Z",
      "updatedAt": "2026-09-08T00:00:00.000Z"
    },
    {
      "value": "20",
      "idvar": "5c6d7e8f-9a0b-4c1d-b2e3-f4a5b6c7d8e9",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_ALERT_4XX_THRESHOLD",
      "type": "string",
      "environment": "prd",
      "createdAt": "2026-09-08T00:00:00.000Z",
      "updatedAt": "2026-09-08T00:00:00.000Z"
    },
    {
      "value": "{}",
      "idvar": "7e8f9a0b-1c2d-4f3a-b4c5-d6e7f8a9b0c1",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_GROUP_APP_CURSORS",
      "type": "string",
      "environment": "prd",
      "createdAt": "2026-09-13T00:00:00.000Z",
      "updatedAt": "2026-09-13T00:00:00.000Z"
    },
    {
      "value": "365",
      "idvar": "8f9a0b1c-2d3e-4f5a-b6c7-d8e9f0a1b2c3",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_AUDIT_LOG_RETENTION_DAYS",
      "type": "string",
      "environment": "prd",
      "createdAt": "2026-09-20T00:00:00.000Z",
      "updatedAt": "2026-09-20T00:00:00.000Z"
    },
    {
      "value": "on",
      "idvar": "6d5c4b3a-2f1e-4a0b-9c8d-7e6f5a4b3c2d",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "name": "$_VAR_SERVER_STARTUP_NOTIFY",
      "type": "string",
      "environment": "prd",
      "createdAt": "2026-09-24T00:00:00.000Z",
      "updatedAt": "2026-09-24T00:00:00.000Z"
    }
  ],
  "bots": [
    {
      "idbot": "c8d9e0f1-2a3b-4c5d-a6e7-b8c9d0e1f2a3",
      "name": "OpenFusionAPI Bot",
      "provider": "telegram",
      "environment": "prd",
      "description": "Bot de Telegram unificado de OpenFusionAPI. En chat privado gestiona la recuperacion de contrasena (/start, /help, /link, /forgot, /reset, /changepassword, /health y /cancel) para usuarios internos. En grupos con permisos de admin, solo usuarios validados pueden vincular el grupo a una aplicacion con /linkapp <idapp> para recibir sus novedades y consultar estatus (/status, /activity, /errors, /appinfo, /unlinkapp, /subscribe, /unsubscribe).",
      "token": "$_VAR_TELEGRAM_TOKEN",
      "params": {},
      "enabled": true,
      "code": systemBotSource
    }
  ],
  "tasks": [
    {
      "idtask": "5eed0001-0000-4000-8000-000000000002",
      "idendpoint": "6a0e8a10-c0a1-4d2f-b3c4-9e0d8a7b6f05",
      "schedule_mode": "cron",
      "cron": "0 3 * * *",
      "timezone": "America/Guayaquil",
      "note": "Cleanup Password Recovery Tokens",
      "enabled": true,
      "interval": 300,
      "params": {},
      "exec_time_limit": 30,
      "history_limit": 50,
      "max_failed_attempts": 0,
      "allow_concurrent": 0,
      "iduser": null,
      "idkey": null
    },
    {
      "idtask": "5eed0002-0000-4000-8000-000000000003",
      "idendpoint": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
      "schedule_mode": "interval",
      "interval": 60,
      "note": "Admin Alerts - events scan",
      "enabled": true,
      "params": {
        "data": {
          "mode": "events"
        }
      },
      "exec_time_limit": 60,
      "history_limit": 50,
      "max_failed_attempts": 0,
      "allow_concurrent": 0,
      "iduser": null,
      "idkey": null
    },
    {
      "idtask": "5eed0003-0000-4000-8000-000000000004",
      "idendpoint": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
      "schedule_mode": "interval",
      "interval": 86400,
      "note": "Admin Alerts - system digest",
      "enabled": true,
      "params": {
        "data": {
          "mode": "digest",
          "window_hours": 24
        }
      },
      "exec_time_limit": 60,
      "history_limit": 50,
      "max_failed_attempts": 0,
      "allow_concurrent": 0,
      "iduser": null,
      "idkey": null
    },
    {
      "idtask": "5eed0004-0000-4000-8000-000000000005",
      "idendpoint": "b8c9d0e1-f2a3-4b5c-a6d7-e8f9a0b1c2d3",
      "schedule_mode": "interval",
      "interval": 300,
      "note": "App Groups - activity scan",
      "enabled": true,
      "params": {
        "data": {
          "mode": "events"
        }
      },
      "exec_time_limit": 60,
      "history_limit": 50,
      "max_failed_attempts": 0,
      "allow_concurrent": 0,
      "iduser": null,
      "idkey": null
    },
    {
      "idtask": "5eed0005-0000-4000-8000-000000000006",
      "idendpoint": "c3d4e5f6-7a8b-4c9d-ab0e-f1a2b3c4d5e6",
      "schedule_mode": "cron",
      "cron": "30 3 * * *",
      "timezone": "America/Guayaquil",
      "note": "Prune Audit Log Retention",
      "enabled": true,
      "interval": 86400,
      "params": {},
      "exec_time_limit": 60,
      "history_limit": 50,
      "max_failed_attempts": 0,
      "allow_concurrent": 0,
      "iduser": null,
      "idkey": null
    }
  ],
  "endpoints": [
    {
      "ctrl": {},
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "delete_interval_task",
        "title": "Delete Interval Task",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nPermanently deletes one or more scheduled interval tasks. Send `idtask` with a single task id or with an array of ids. Deleting a task removes the schedule only: the endpoint it was running is not touched and stays callable by hand.\nThis is rarely the right tool. To stop a task while keeping its configuration, call 'upsert_interval_task' with `{idtask, enabled: false}` instead; deletion loses the interval or cron expression, the payload and the note, and they cannot be recovered from here.\nResponse: a boolean, true when at least one row was removed and false when no task matched the given ids.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "destructive": true,
        "side_effects": "Permanently removes the schedule rows: the affected tasks stop running and their configuration (interval, cron, params, note) is lost. The endpoints themselves are not deleted, and the execution history rows survive but become unreachable.",
        "safe_alternative": "Call 'list_interval_tasks' to confirm the exact `idtask` values, or disable the task with 'upsert_interval_task' (`enabled: false`) to stop it reversibly."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "IntervalTaskDeleteRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "idtask"
            ],
            "properties": {
              "idtask": {
                "description": "Task id to delete, or an array of task ids for a batch deletion. Obtain the values from 'list_interval_tasks'.",
                "anyOf": [
                  {
                    "type": "string",
                    "format": "uuid"
                  },
                  {
                    "type": "array",
                    "items": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "minItems": 1
                  }
                ]
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "e753e2db-ca20-4607-82b7-34b70e435a0c",
      "rowkey": 179,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/interval_tasks/delete",
      "method": "DELETE",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Delete interval task",
      "description": "Delete an interval task in system/prd.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "interval_tasks,delete,system,prd",
      "code": "fndeleteIntervalTask",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2026-07-13T17:28:59.533Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "list_users",
        "title": "List System Users",
        "description": "READ ONLY: This tool does not modify persistent data.\nReturns all system users registered in the platform. Each row includes iduser, enabled, username, name (last_name + first_name), and email. Use this to discover user IDs before calling user_update or user_delete.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": false
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "2c6d77b7-d8e2-49e2-9c63-a98a873b389c",
      "rowkey": 504,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/users/list",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "List Users",
      "description": "Returns all system users.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "user,list",
      "code": "fnGetUsersList",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.113Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "apiclient_create",
        "title": "Create API Client",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution.\nCreates a new external API client. A random password is generated and returned in the response (shown only once). Required field: email. Optional: username, first_name, last_name, status, document_id, document_type, phone, startAt, endAt, exp_time.\nA welcome email carrying that password is also sent to the `email` you pass, and only to that address. That send is an ACCESSORY: it happens after the row is already committed, so if it fails the client still exists and the call still returns 200, with a `warning` field explaining that the email never went out. Do not retry on seeing that warning \u2014 the client exists, and a retry creates a second one with a different password.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Creates a new ApiClient row. The plaintext password is returned only in this response and cannot be recovered. Sends one welcome email, to the client\u0027s own `email` and nowhere else, containing that same plaintext password; on failure the row stands and the response carries a `warning` instead of failing.",
        "safe_alternative": "Call 'list_api_clients' first to check whether the client already exists."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "ApiClientCreateRequest",
            "type": "object",
            "required": ["email"],
            "additionalProperties": false,
            "properties": {
              "email": { "type": "string", "description": "Client email address (required)." },
              "username": { "type": "string", "description": "Username. If omitted it becomes the client\'s email address IN FULL (the beforeValidate hook assigns username = email, it does not truncate at the @), so leaving it out on \"ana@acme.com\" yields \"ana@acme.com\", not \"ana\"." },
              "first_name": { "type": "string", "description": "First name." },
              "last_name": { "type": "string", "description": "Last name." },
              "status": { "type": "string", "enum": ["initial", "active", "suspended", "inactive"], "description": "Client status." },
              "document_id": { "type": "string", "description": "Document ID number." },
              "document_type": { "type": "string", "enum": ["passport", "unknown", "id_card", "driver_license", "tax_id", "social_security", "other"], "description": "Document type." },
              "phone": { "type": "string", "description": "Phone number." },
              "startAt": { "type": "string", "format": "date-time", "description": "Validity start date." },
              "endAt": { "type": ["string", "null"], "format": "date-time", "description": "Validity end date. Null means no expiration." },
              "exp_time": { "type": "integer", "minimum": 1, "description": "Token expiration time in seconds." },
              "custom_data": { "type": "object", "description": "Custom data (JSON)." }
            }
          }
        },
        "out": { "enabled": false }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "a71cd2ed-8456-4e5e-8ab5-b7724a908194",
      "rowkey": 735,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/apiclient",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Create API Client",
      "description": "Create a new external API client.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnCreateApiClient",
      "cache_time": 0,
      "createdAt": "2025-12-02T00:16:24.771Z",
      "updatedAt": "2025-12-03T16:27:48.432Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "00034cf9-4c94-43ba-bc7a-3d762f62d7ff",
      "rowkey": 171,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/app/backup",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "Get App data to backup by idapp. This backup includes endpoints, application variables, interval tasks, bots, and the external users (api clients) holding api keys for the app together with those api keys. SENSITIVE: the payload carries client password hashes and api key tokens; treat it as a credential export.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetAppBackupById",
      "cache_time": 30,
      "createdAt": "2025-11-21T22:04:52.723Z",
      "updatedAt": "2025-11-22T00:11:42.105Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "user_create",
        "title": "Create System User",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution.\nCreates a new system user (internal platform user). The password is stored hashed. Required field: username. Optional: password, first_name, last_name, email, enabled, ctrl, exp_time.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Creates a new user row in the database. The user can then log in to the platform.",
        "safe_alternative": "Call 'list_users' first to verify the username is not already taken."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "UserCreateRequest",
            "type": "object",
            "required": ["username"],
            "additionalProperties": false,
            "properties": {
              "username": { "type": "string", "description": "Login username (required, unique)." },
              "password": { "type": "string", "minLength": 8, "description": "Password. Stored hashed. If omitted, a random temporary password is generated, stored hashed, and returned once in the response as \u0022temporaryPassword\u0022 \u2014 the account CAN log in with it, and is expected to rotate it at the next login. Omitting this field does NOT create a disabled account." },
              "first_name": { "type": "string", "description": "First name." },
              "last_name": { "type": "string", "description": "Last name." },
              "email": { "type": "string", "description": "Email address." },
              "enabled": { "type": ["boolean", "integer"], "enum": [true, false, 0, 1], "description": "Enable or disable the user. Defaults to true." },
              "ctrl": { "type": "object", "description": "Access control attributes (JSON)." },
              "exp_time": { "type": "integer", "minimum": 1, "description": "Token expiration time in seconds. Defaults to 3600." },
              "start_date": { "type": "string", "format": "date", "description": "Validity start date. Defaults to 2000-01-01." },
              "end_date": { "type": "string", "format": "date", "description": "Validity end date. Defaults to 9999-12-31." },
              "custom_data": { "type": "object", "description": "Custom data (JSON)." }
            }
          }
        },
        "out": { "enabled": false }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "a71cd2ed-8456-4e5e-8ab5-b7724a908193",
      "rowkey": 492,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/user/create",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Create System User",
      "description": "Create a new system user (internal platform user).",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnCreateUser",
      "cache_time": 0,
      "createdAt": "2025-12-02T00:16:24.771Z",
      "updatedAt": "2025-12-03T16:27:48.432Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "upsert_js_endpoint_handler",
        "title": "UPSERT JS Endpoint",
        "description": "Thin wrapper over 'endpoint_upsert' that only renames fields (`js_code` → `code`) and forces handler=JS. It is intentionally NOT exposed as an MCP tool: it adds no capability over 'endpoint_upsert', it hides where the data really lands in the endpoint model, and it costs an extra internal request. Agents must call 'endpoint_upsert' with handler=JS directly. The HTTP endpoint stays enabled for existing clients.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "May create, update, delete, restore, migrate, or invalidate application resources.",
        "safe_alternative": "Use a read-only catalog/search/status tool first to verify target ids and scope.",
        "notes": [
          "Retired from MCP on 2026-08-08: redundant with 'endpoint_upsert'.",
          "Field mapping this wrapper applied, for reference: `js_code` → `code`.",
          "See the per-handler mapping table in the 'endpoint_upsert' description, or call 'handler_documentation' with handler=JS."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "Endpoint identifier. Omit for INSERT; provide for UPDATE."
              },
              "enabled": {
                "type": "boolean",
                "description": "Whether the endpoint should be enabled."
              },
              "idapp": {
                "type": "string",
                "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                "description": "Application identifier. Accepts RFC UUID and legacy IDs already present in existing datasets."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Target environment."
              },
              "timeout": {
                "type": "integer",
                "minimum": 0,
                "description": "Execution timeout in seconds."
              },
              "resource": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300,
                "description": "HTTP resource path."
              },
              "method": {
                "type": "string",
                "enum": [
                  "GET",
                  "POST",
                  "PUT",
                  "PATCH",
                  "DELETE",
                  "OPTIONS",
                  "HEAD",
                  "QUERY"
                ],
                "description": "HTTP method for the endpoint."
              },
              "access": {
                "type": "integer",
                "enum": [
                  0,
                  1,
                  2,
                  3,
                  4
                ],
                "description": "Access level."
              },
              "title": {
                "type": "string",
                "maxLength": 200,
                "description": "Human-readable endpoint title."
              },
              "description": {
                "type": "string",
                "description": "Endpoint purpose description."
              },
              "price_by_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request in millicents."
              },
              "price_kb_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request KB in millicents."
              },
              "price_kb_response": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per response KB in millicents."
              },
              "keywords": {
                "type": "string",
                "description": "Search keywords."
              },
              "ctrl": {
                "$ref": "#/$defs/jsonValue"
              },
              "js_code": {
                "type": "string",
                "description": "JavaScript source code stored in endpoint_upsert.code. Use $_RETURN_DATA_ for responses instead of return. Optionally assign an integer 200-399 to $_RETURN_STATUS_ to answer with a status other than 200 (201 created, 202 accepted, 204 no content, 302 redirect); leave it unset for 200."
              },
              "custom_data": {
                "$ref": "#/$defs/jsonValue",
                "description": "Optional custom_data object forwarded to endpoint_upsert. Handler-specific: this handler uses it for JS endpoint options. For SQL handlers the same object carries the connection settings instead; use the matching `upsert_sql_endpoint_handler`, `upsert_sql_bulk_i_endpoint_handler` or `upsert_hana_endpoint_handler` tool to document or set those keys."
              },
              "cors": {
                "$ref": "#/$defs/jsonValue"
              },
              "cache_time": {
                "type": "integer",
                "minimum": 0,
                "description": "Cache time in seconds."
              },
              "mcp": {
                "$ref": "#/$defs/jsonValue"
              },
              "json_schema": {
                "$ref": "#/$defs/jsonValue"
              },
              "headers_test": {
                "$ref": "#/$defs/jsonValue"
              },
              "data_test": {
                "$ref": "#/$defs/jsonValue"
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp",
              "environment",
              "timeout",
              "resource",
              "method",
              "access",
              "title",
              "description",
              "price_by_request",
              "price_kb_request",
              "price_kb_response",
              "keywords",
              "js_code",
              "cache_time"
            ],
            "$defs": {
              "jsonValue": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "string"
                  },
                  {
                    "type": "number"
                  },
                  {
                    "type": "integer"
                  },
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "jswrapperquery01",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "<idapp-uuid>",
              "environment": "prd",
              "resource": "/scripts/ping",
              "method": "GET",
              "access": 0,
              "title": "Ping JS",
              "description": "Simple JS endpoint",
              "timeout": 30,
              "cache_time": 0,
              "price_by_request": 1,
              "price_kb_request": 1,
              "price_kb_response": 1,
              "keywords": "js,endpoint",
              "js_code": "$_RETURN_DATA_ = { ok: true };"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "9d1027b2-3e8d-4c94-88b6-8b0d5b1f3e6a",
      "rowkey": 210,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/js",
      "method": "POST",
      "handler": "JS",
      "access": 3,
      "title": "UPSERT JS Handler Endpoint",
      "description": "Create or modify in OpenFusion API an endpoint that runs JavaScript (JS handler). [Not exposed via MCP: redundant with endpoint_upsert. Agents must use endpoint_upsert directly.]",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "js,endpoint",
      "code": "const uF = uFetchAutoEnv.auto('/api/system/api/endpoint/auto', true);\nconst body = request.body || {};\nconst auth = request?.headers?.authorization || request?.headers?.Authorization || '';\nconst data = {\n  ...body,\n  handler: 'JS',\n  code: body.js_code ?? body.code ?? '',\n};\n\ndelete data.js_code;\n\nconst req1 = await uF.post({ data, headers: auth ? { authorization: auth } : undefined });\nconst resp = await req1.json();\n$_RETURN_DATA_ = resp;",
      "cache_time": 0,
      "createdAt": "2026-05-19T12:00:00.000Z",
      "updatedAt": "2026-05-19T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "3eb8b6c8-e001-43e6-9ace-517a05d33e6b",
      "rowkey": 507,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/websocket/hooks",
      "method": "WS",
      "handler": "NA",
      "access": 0,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.723Z",
      "updatedAt": "2025-11-22T00:11:42.103Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "d7737d40-5cd8-45f2-a60a-1014272a2faf",
      "rowkey": 157,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/environment/0.01",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetEnvironment",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.722Z",
      "updatedAt": "2025-11-22T00:11:42.102Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "3ead2170-283d-4c6a-abc1-eddd217b6d01",
      "rowkey": 856,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/cache/clear",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnClearCache",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.723Z",
      "updatedAt": "2025-11-22T00:11:42.105Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "0144753a-61a6-4ee1-8ae5-1d871dd21d24",
      "rowkey": 774,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/method/0.01",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetMethod",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.725Z",
      "updatedAt": "2025-11-22T00:11:42.109Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "047845ac-5367-48ed-9465-8e36ba6c7bae",
      "rowkey": 733,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/cache/response/size",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetCacheSize",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.723Z",
      "updatedAt": "2025-11-22T00:11:42.104Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "restore": {
                "type": "boolean",
                "description": "Whether to force restore system endpoints from seed backups."
              }
            },
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "12fb738c-7d1f-4eba-afb4-508a9fa9d06a",
      "rowkey": 392,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/restore",
      "method": "PUT",
      "handler": "FUNCTION",
      "access": 0,
      "title": "",
      "description": "Check and restore default endpoints",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "restore",
      "code": "fnCheckSystemApp",
      "cache_time": 0,
      "createdAt": "2025-12-04T19:48:28.390Z",
      "updatedAt": "2025-12-05T04:40:40.564Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "user_change_password",
        "title": "Change User Password",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution.\nChanges the password of a system user. Requires username, oldPassword, and newPassword. The new password must meet security requirements and differ from the old one.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Updates the password hash in the database. The user must use the new password on next login.",
        "safe_alternative": "Call 'list_users' first to confirm the user exists and is active."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "UserChangePasswordRequest",
            "type": "object",
            "required": ["username", "oldPassword", "newPassword"],
            "additionalProperties": false,
            "properties": {
              "username": { "type": "string", "description": "Username of the system user whose password will change (required)." },
              "oldPassword": { "type": "string", "description": "Current password (required)." },
              "newPassword": { "type": "string", "minLength": 8, "description": "New password (required). Must meet security requirements and differ from the old one." }
            }
          }
        },
        "out": { "enabled": false }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "a71cd2ed-8456-4e5e-8ab5-b7724a908191",
      "rowkey": 842,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/user/changepassword",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Change User Password",
      "description": "Update user password with validation of the old password.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnUpdateUserPassword",
      "cache_time": 0,
      "createdAt": "2025-11-30T04:19:03.270Z",
      "updatedAt": "2025-12-03T16:27:48.432Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "user_reset_password",
        "title": "Reset User Password",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution.\nResets the password of a system user without requiring the current password. Requires iduser and newPassword. The new password must meet security requirements. Marks the user so they must change the password on their next login.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Sets a temporary password hash in the database and flags the user to force a password change on next login.",
        "safe_alternative": "Call 'list_users' first to confirm the user exists and is active."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "UserResetPasswordRequest",
            "type": "object",
            "required": ["iduser", "newPassword"],
            "additionalProperties": false,
            "properties": {
              "iduser": { "type": "number", "description": "ID of the system user whose password will be reset (required)." },
              "newPassword": { "type": "string", "minLength": 8, "description": "Temporary new password (required). Must meet security requirements. The user will be forced to change it on next login." }
            }
          }
        },
        "out": { "enabled": false }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "f0c9dd41-2b4a-4e8e-9c1e-5d2b7a3f6e01",
      "rowkey": 843,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/user/resetpassword",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Reset User Password",
      "description": "Reset user password without the current password. Sets change_password flag so the user must change it on next login.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnResetUserPassword",
      "cache_time": 0,
      "createdAt": "2026-09-05T00:00:00.000Z",
      "updatedAt": "2026-09-05T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {}
      },
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "adbumcb7z",
            "type": 1
          }
        ],
        "body": {
          "selection": 0
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "caa8b54a-eb5e-4134-8ae2-a3946a428ec7",
      "rowkey": 77,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/app/var",
      "method": "DELETE",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "Delete app var",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnDeleteAppVar",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.724Z",
      "updatedAt": "2025-11-22T00:11:42.106Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": false
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "89b6d2c3-5d9e-4c18-9221-5f2673c17bb3",
      "rowkey": 459,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/apiclient/login",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "title": "Login API Client",
      "description": "Authenticates an API client and returns a JWT token.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "apiclient,login,auth,token",
      "code": "fnLoginApiClient",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.727Z",
      "updatedAt": "2025-11-22T00:11:42.114Z",
      "mcp": {
        "enabled": true,
        "name": "apiclient_login",
        "title": "Login API Client",
        "description": "READ ONLY: This tool does not modify persistent data (except updating last_login timestamp).\nAuthenticates an external API client using Basic Auth (username:password) and returns a JWT token. The client must have status 'active' or 'initial' and be within its validity period (startAt/endAt).",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "Updates the last_login timestamp of the client.",
        "safe_alternative": "Call 'list_api_clients' first to verify the client exists and is active."
      }
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "01034cf9-4c94-43ba-bc7a-3d762f62d7ff",
      "rowkey": 322,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/app/backup",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "Restore App data from backup by idapp. This backup includes endpoints, application variables, interval tasks, bots, and the external users (api clients) holding api keys for the app together with those api keys. Records present in the database but absent from the payload are NOT deleted.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnRestoreAppFromBackup",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.724Z",
      "updatedAt": "2025-11-22T00:11:42.105Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "02034cf9-4c94-43ba-bc7a-3d762f62d7ff",
      "rowkey": 9001,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 120,
      "resource": "/apps/backup",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "Get a full backup of ALL applications registered on the server in a single call. Each entry in apps follows the same format as /app/backup by idapp (endpoints, application variables, interval tasks, bots, and the external users holding api keys together with those api keys). SENSITIVE: the payload carries client password hashes and api key tokens; treat it as a credential export.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetAllAppsBackup",
      "cache_time": 0,
      "createdAt": "2026-08-20T00:00:00.000Z",
      "updatedAt": "2026-08-20T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "03034cf9-4c94-43ba-bc7a-3d762f62d7ff",
      "rowkey": 9002,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 120,
      "resource": "/apps/backup",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "Restore ALL applications from a full server backup produced by GET /apps/backup. Accepts the object with the apps array or a plain array of per-app backups; each app is restored with the same semantics as POST /app/backup (upsert by natural keys, ids remapped, runtime telemetry discarded). Records present in the database but absent from the payload are NOT deleted.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnRestoreAllAppsFromBackup",
      "cache_time": 0,
      "createdAt": "2026-08-20T00:00:00.000Z",
      "updatedAt": "2026-08-20T00:00:00.000Z"
    },
    {
      "ctrl": {
        "users": [],
        "log": {}
      },
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "body": {
          "js": {
            "code": "{}"
          },
          "xml": {
            "code": ""
          },
          "text": {},
          "selection": 0
        },
        "auth": {
          "basic": {},
          "bearer": {},
          "selection": 0
        },
        "headers": [
          {
            "enabled": true,
            "key": "",
            "value": "",
            "internal_hash_row": "b9427bedda283d6b3c25ad634983b8bfbfc32d5a3006a5a9d6c541a332f1d983"
          }
        ],
        "query": [
          {
            "enabled": true,
            "key": "",
            "value": "",
            "internal_hash_row": "b9427bedda283d6b3c25ad634983b8bfbfc32d5a3006a5a9d6c541a332f1d983"
          }
        ]
      },
      "idendpoint": "18731c87-9d59-44b6-8871-ecaa493008e5",
      "rowkey": 51,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/log",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnInsertLog",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.723Z",
      "updatedAt": "2025-11-22T00:11:42.104Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {}
      },
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "x3dpikcda",
            "type": 1
          }
        ],
        "body": {
          "selection": 0
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "[\n  {\n    \"handler\": \"FETCH\",\n    \"label\": \"Fetch\",\n    \"description\": \"It makes HTTP requests to external services using the Fetch API. It functions as an HTTP proxy.\",\n    \"css_class\": \"primary\",\n    \"css_icon\": \"fa-solid fa-globe\"\n  },\n  {\n    \"handler\": \"FUNCTION\",\n    \"label\": \"Function\",\n    \"description\": \"Call a custom function created on the server.\",\n    \"css_class\": \"fa-solid fa-robot\",\n    \"css_icon\": \"danger\"\n  },\n  {\n    \"handler\": \"HANA\",\n    \"label\": \"HANA\",\n    \"description\": \"Easily execute SQL queries on SAP HANA databases. The endpoint can receive parameters that will be sent to the query and returns the query result.\",\n    \"css_class\": \"\",\n    \"css_icon\": \"fa-solid fa-database\"\n  },\n  {\n    \"handler\": \"JS\",\n    \"label\": \"JavaScript\",\n    \"description\": \"It allows you to write JavaScript code that can be executed on the server. Several predefined modules are available for use.\",\n    \"css_class\": \"success\",\n    \"css_icon\": \"fa-brands fa-js\",\n    \"modules\": {\n      \"O",
          "sizeKBResponse": "52.86"
        }
      },
      "idendpoint": "17c211d6-8c81-4274-b5c4-604126454ab0",
      "rowkey": 440,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/handler/0.01",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetHandler",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.727Z",
      "updatedAt": "2025-11-22T00:11:42.114Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "",
        "title": "",
        "description": ""
      },
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "evgcn9zdx",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "15034cf9-4c94-43ba-bc7a-3d762f62d7de",
      "rowkey": 701,
      "enabled": false,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/app/0.01",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetAppById",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.724Z",
      "updatedAt": "2025-11-22T00:11:42.106Z"
    },
    {
      "ctrl": {
        "users": [],
        "log": {}
      },
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string",
                "description": "Application ID to filter logs by. Required."
              },
              "last_days": {
                "type": "integer",
                "minimum": 1,
                "description": "Number of days to look back from now. Defaults to 7 if not provided."
              },
              "environment": {
                "type": "string",
                "enum": ["dev", "qa", "prd"],
                "description": "Environment to filter logs by (dev, qa, prd). Optional; if omitted, all environments are included."
              }
            },
            "required": ["idapp"],
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "idendpoint": {
                  "type": "string",
                  "description": "Endpoint ID the log records belong to."
                },
                "status_code": {
                  "type": "integer",
                  "description": "HTTP status code of the log records."
                },
                "recordCount": {
                  "type": "integer",
                  "description": "Number of log records matching this endpoint/status_code combination."
                }
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": ""
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "34870b00-beb1-45d3-ada6-c164fc22cd7a",
      "rowkey": 515,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/log/app/summary",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "Returns a summary of log records for an application (idapp), grouped by endpoint and status code, with the count of records per group. Only includes logs from the last N days (last_days), which defaults to 7 if not provided. Optionally filtered by environment (dev, qa, prd).",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetLogSummaryByAppStatusCode",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.112Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "agent_onboarding",
        "title": "Agent Onboarding Guide",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns best practices, recommended workflows, and key tips for MCP agents (AI or human) to use the OpenFusionAPI toolset efficiently and safely, including guidance on recurring interval task tooling, on messaging bots, on per-endpoint CORS configuration, on authentication rate limiting, and on copying/promoting endpoints and application variables between environments (dev, qa, prd) with 'endpoint_migrate' and 'appvar_migrate'. Agents must not modify endpoints, interval tasks or bots unless the user explicitly requests it or explicitly authorizes it, with stricter caution for endpoints in the system application. Note that bots are NOT endpoints: they are managed with the dedicated bot tools and must be preceded by `get_bot_skill`. All content is provided in English.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {}
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "summary": {
                "type": "string",
                "description": "Best practices and onboarding summary for agents."
              },
              "links": {
                "type": "object",
                "description": "Key tool references.",
                "properties": {
                  "handler_documentation": {
                    "type": "string"
                  },
                  "handler_skill": {
                    "type": "string"
                  },
                  "endpoint_upsert": {
                    "type": "string"
                  },
                  "endpoint_migrate": {
                    "type": "string"
                  },
                  "appvar_migrate": {
                    "type": "string"
                  },
                  "get_system_logs": {
                    "type": "string"
                  },
                  "audit_log_search": {
                    "type": "string"
                  },
                  "apps_list": {
                    "type": "string"
                  },
                  "bot_skill": {
                    "type": "string"
                  },
                  "interval_tasks_byidapp": {
                    "type": "string"
                  },
                  "interval_tasks_upsert": {
                    "type": "string"
                  },
                  "interval_tasks_delete": {
                    "type": "string"
                  },
                  "interval_tasks_runs": {
                    "type": "string"
                  },
                  "interval_tasks_run_now": {
                    "type": "string"
                  },
                  "interval_tasks_reset_attempts": {
                    "type": "string"
                  },
                  "interval_tasks_stop": {
                    "type": "string"
                  },
                  "interval_task_skill": {
                    "type": "string"
                  },
                },
                "additionalProperties": false
              },
              "trace_id": {
                "type": "string",
                "description": "Request trace identifier when available in header ofapi-trace-id."
              }
            },
            "required": [
              "summary"
            ],
            "additionalProperties": false
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "summary": "Welcome to OpenFusionAPI. Use /api/handler/documentation for handler details and /api/handler/skill for handler-specific guidance. OpenFusionAPI also supports recurring interval tasks for endpoint automation, long-lived messaging bots (see /bots/skill), per-endpoint CORS allowlists ('cors' field in /api/endpoint), throttles repeated failed authentication attempts with 429 + Retry-After, and cross-environment copies with 'endpoint_migrate' (endpoints) and 'appvar_migrate' (application variables).",
              "links": {
                "handler_documentation": "/api/handler/documentation",
                "handler_skill": "/api/handler/skill",
                "endpoint_upsert": "/api/endpoint",
                "endpoint_migrate": "/endpoints/migrate",
                "appvar_migrate": "/appvars/migrate",
                "get_system_logs": "/api/system/logs",
                "audit_log_search": "/system/audit/log",
                "apps_list": "/api/system/api/apps-list",
                "bot_skill": "/bots/skill",
                "interval_task_skill": "/interval_tasks/skill",
                "interval_tasks_byidapp": "/interval_tasks/byidapp",
                "interval_tasks_runs": "/interval_tasks/runs",
                "interval_tasks_upsert": "/interval_tasks/upsert",
                "interval_tasks_run_now": "/interval_tasks/run_now",
                "interval_tasks_reset_attempts": "/interval_tasks/reset_attempts",
                "interval_tasks_stop": "/interval_tasks/stop",
                "interval_tasks_delete": "/interval_tasks/delete"
              }
            }
          }
        }
      },
      "idendpoint": "caab6e15-dc01-4590-bcc5-f5ff66c4177a",
      "rowkey": 526,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 10,
      "resource": "/api/agent_onboarding",
      "method": "GET",
      "handler": "JS",
      "access": 0,
      "title": "Agent Onboarding Guide",
      "description": "Returns best practices, recommended workflows, and key tips for MCP agents (AI or human) to use the OpenFusionAPI toolset efficiently and safely, including recurring interval task tools, per-endpoint CORS guidance and authentication rate limiting. All content is provided in English.",
      "price_by_request": 0,
      "price_kb_request": 0,
      "price_kb_response": 0,
      "keywords": "onboarding,guide,agent,AI,best practices",
      "code": "const trace_id = request?.headers?.['ofapi-trace-id'] || '';\n$_RETURN_DATA_ = {\n  summary: \`1. Always inspect each tool description and input schema first; treat the system catalog as source of truth. 2. Every resource belongs to an application: start with apps_list to resolve the target idapp before creating endpoints, application variables or bots. 3. For endpoint creation/updates, choose handler first and match payload shape to that handler. 4. Read current endpoint data before updates and patch incrementally. 5. Validate JSON Schema with validate_json_schema_for_mcp before publishing. 6. Use trace_id in logs to follow one execution path end to end. 6b. Admin and security workflows: use audit_log_search (and audit_log_stats) to see who did what — every user action through these tools is recorded in the audit trail (ofapi_audit_log); correlate rows with get_system_logs via trace_id. 7. OpenFusionAPI supports recurring interval tasks: a task schedules an EXISTING endpoint to run unattended and holds no code of its own, so it is never created with endpoint_upsert. If the user asks to schedule an endpoint or to diagnose a task that is not running, call get_interval_task_skill FIRST; then inspect with list_interval_tasks and get_interval_task_runs (read-only) and, only with explicit user authorization, write with upsert_interval_task, run_interval_task_now, reset_interval_task_attempts, stop_interval_task_run or delete_interval_task. 8. OpenFusionAPI also runs long-lived messaging bots (Telegram today). Bots are NOT endpoints: they live in their own ofapi_bot table and are managed with list_bots, upsert_bot, enable_disable_bot and delete_bot. If the user asks for a bot, call get_bot_skill FIRST and then get_bot_provider_skill; never try to build a bot with endpoint_upsert. 9. CORS is enforced per endpoint: a browser request only reads an endpoint's response if its Origin matches the endpoint's 'cors' allowlist. To let a known frontend call an endpoint cross-origin, set cors: [\"https://app.example.com\"] or an object {\"origin\": [...], \"credentials\": true} when creating it with endpoint_upsert; omitting cors keeps the deployment-wide default policy. Origins outside the allowlist are denied and no Access-Control-Allow-Origin header is emitted. 10. OpenFusionAPI throttles repeated failed authentication attempts: after several 401 responses from the same source, the IP (and IP+username pair) enters a lockout with exponential backoff and the API answers 429 with Retry-After until it cools down, logging {type:'possible_attack'} entries at log level 3 in ofapi_log. A 429 means the caller (or the IP behind it) hit that limit: wait for Retry-After instead of retrying or changing credentials blindly, and check ofapi_log for 'possible_attack' entries to distinguish a brute-force attack from a misconfigured client.\`,\n  links: {\n    handler_documentation: '/api/handler/documentation',\n    handler_skill: '/api/handler/skill',\n    endpoint_upsert: '/api/endpoint',\n    endpoint_migrate: '/api/endpoints/migrate',\n    appvar_migrate: '/api/appvars/migrate',\n    audit_log_search: '/api/system/audit/log',\n    get_system_logs: '/api/system/logs',\n    apps_list: '/api/system/api/apps-list',\n    bot_skill: '/bots/skill',\n    interval_task_skill: '/interval_tasks/skill',\n    interval_tasks_byidapp: '/interval_tasks/byidapp',\n    interval_tasks_runs: '/interval_tasks/runs',\n    interval_tasks_upsert: '/interval_tasks/upsert',\n    interval_tasks_run_now: '/interval_tasks/run_now',\n    interval_tasks_reset_attempts: '/interval_tasks/reset_attempts',\n    interval_tasks_stop: '/interval_tasks/stop',\n    interval_tasks_delete: '/interval_tasks/delete'\n  },\n  trace_id\n};",
      "cache_time": 3600,
      "createdAt": "2026-05-19T00:00:00.000Z",
      "updatedAt": "2026-05-19T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "131cca3e-f835-4414-89ca-5ddbbec5ab89",
      "rowkey": 814,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/logout/0.01",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnLogout",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.724Z",
      "updatedAt": "2025-11-22T00:11:42.107Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "upsert_soap_endpoint_handler",
        "title": "UPSERT SOAP Endpoint",
        "description": "Thin wrapper over 'endpoint_upsert' that only renames fields (`soap_config` → `code` or `custom_data`) and forces handler=SOAP. It is intentionally NOT exposed as an MCP tool: it adds no capability over 'endpoint_upsert', it hides where the data really lands in the endpoint model, and it costs an extra internal request. Agents must call 'endpoint_upsert' with handler=SOAP directly. The HTTP endpoint stays enabled for existing clients.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "May create, update, delete, restore, migrate, or invalidate application resources.",
        "safe_alternative": "Use a read-only catalog/search/status tool first to verify target ids and scope.",
        "notes": [
          "Retired from MCP on 2026-08-08: redundant with 'endpoint_upsert'.",
          "Field mapping this wrapper applied, for reference: `soap_config` → `code` or `custom_data`.",
          "See the per-handler mapping table in the 'endpoint_upsert' description, or call 'handler_documentation' with handler=SOAP."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "Endpoint identifier. Omit for INSERT; provide for UPDATE."
              },
              "enabled": {
                "type": "boolean",
                "description": "Whether the endpoint should be enabled."
              },
              "idapp": {
                "type": "string",
                "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                "description": "Application identifier. Accepts RFC UUID and legacy IDs already present in existing datasets."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Target environment."
              },
              "timeout": {
                "type": "integer",
                "minimum": 0,
                "description": "Execution timeout in seconds."
              },
              "resource": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300,
                "description": "HTTP resource path."
              },
              "method": {
                "type": "string",
                "enum": [
                  "GET",
                  "POST",
                  "PUT",
                  "PATCH",
                  "DELETE",
                  "OPTIONS",
                  "HEAD",
                  "QUERY"
                ],
                "description": "HTTP method for the endpoint."
              },
              "access": {
                "type": "integer",
                "enum": [
                  0,
                  1,
                  2,
                  3,
                  4
                ],
                "description": "Access level."
              },
              "title": {
                "type": "string",
                "maxLength": 200,
                "description": "Human-readable endpoint title."
              },
              "description": {
                "type": "string",
                "description": "Endpoint purpose description."
              },
              "price_by_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request in millicents."
              },
              "price_kb_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request KB in millicents."
              },
              "price_kb_response": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per response KB in millicents."
              },
              "keywords": {
                "type": "string",
                "description": "Search keywords."
              },
              "ctrl": {
                "$ref": "#/$defs/jsonValue"
              },
              "soap_config": {
                "$ref": "#/$defs/jsonValue",
                "description": "SOAP configuration object stored in custom_data (for example wsdl, functionName, security options)."
              },
              "code": {
                "type": "string",
                "description": "Optional fallback code/AppVar reference. When `soap_config` has wsdl this wrapper can keep code empty."
              },
              "custom_data": {
                "$ref": "#/$defs/jsonValue",
                "description": "Optional extra custom_data merged with soap_config."
              },
              "cors": {
                "$ref": "#/$defs/jsonValue"
              },
              "cache_time": {
                "type": "integer",
                "minimum": 0,
                "description": "Cache time in seconds."
              },
              "mcp": {
                "$ref": "#/$defs/jsonValue"
              },
              "json_schema": {
                "$ref": "#/$defs/jsonValue"
              },
              "headers_test": {
                "$ref": "#/$defs/jsonValue"
              },
              "data_test": {
                "$ref": "#/$defs/jsonValue"
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp",
              "environment",
              "timeout",
              "resource",
              "method",
              "access",
              "title",
              "description",
              "price_by_request",
              "price_kb_request",
              "price_kb_response",
              "keywords",
              "soap_config",
              "cache_time"
            ],
            "$defs": {
              "jsonValue": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "string"
                  },
                  {
                    "type": "number"
                  },
                  {
                    "type": "integer"
                  },
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "soapwrapperquery01",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "<idapp-uuid>",
              "environment": "prd",
              "resource": "/ofapi/soap/number_to_words",
              "method": "GET",
              "access": 0,
              "title": "SOAP Number To Words",
              "description": "SOAP proxy endpoint",
              "timeout": 30,
              "cache_time": 0,
              "price_by_request": 1,
              "price_kb_request": 1,
              "price_kb_response": 1,
              "keywords": "soap,endpoint",
              "soap_config": {
                "wsdl": "https://www.dataaccess.com/webservicesserver/numberconversion.wso?WSDL",
                "functionName": "NumberToWords"
              }
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "b5721f7f-0f21-4d4f-b9b9-2a66bb68dbe0",
      "rowkey": 960,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/soap",
      "method": "POST",
      "handler": "JS",
      "access": 3,
      "title": "UPSERT SOAP Handler Endpoint",
      "description": "Create or modify in OpenFusion API a SOAP handler endpoint. [Not exposed via MCP: redundant with endpoint_upsert. Agents must use endpoint_upsert directly.]",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "soap,endpoint",
      "code": "const uF = uFetchAutoEnv.auto('/api/system/api/endpoint/auto', true);\nconst body = request.body || {};\nconst auth = request?.headers?.authorization || request?.headers?.Authorization || '';\nconst custom_data = (body.custom_data && typeof body.custom_data === 'object' && !Array.isArray(body.custom_data)) ? { ...body.custom_data } : {};\nlet codeValue = body.code;\n\nif (typeof body.soap_config === 'string' && body.soap_config.trim().length > 0) {\n  codeValue = body.soap_config.trim();\n} else if (body.soap_config && typeof body.soap_config === 'object' && !Array.isArray(body.soap_config)) {\n  Object.assign(custom_data, body.soap_config);\n}\n\nconst data = {\n  ...body,\n  handler: 'SOAP',\n  custom_data,\n};\n\nif (codeValue !== undefined && codeValue !== null && codeValue !== '') {\n  data.code = codeValue;\n} else {\n  delete data.code;\n}\n\ndelete data.soap_config;\n\nconst req1 = await uF.post({ data, headers: auth ? { authorization: auth } : undefined });\nconst resp = await req1.json();\n$_RETURN_DATA_ = resp;",
      "cache_time": 0,
      "createdAt": "2026-05-19T12:00:00.000Z",
      "updatedAt": "2026-05-19T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "d7737d40-5cd8-45f2-a60a-1014272a2fa0",
      "rowkey": 326,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/environment",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetEnvironment",
      "cache_time": 90,
      "createdAt": "2025-11-21T22:04:52.722Z",
      "updatedAt": "2025-11-22T00:11:42.102Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "0b48cd44-09fe-40e7-b0a7-59fe01e054cc",
      "rowkey": 138,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/information/static",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetSystemInfoStatic",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.723Z",
      "updatedAt": "2025-11-22T00:11:42.103Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "list_api_keys",
        "title": "List API Keys",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns API key records with optional filters: idapp, idclient, token, enabled, startAt, and endAt. If no filters are provided, all API keys are returned.\nSENSITIVE: every record comes back with its `token` in full, and the filter `token` matches it exactly. API keys are bearer credentials — an agent that echoes one into a log, a ticket, a transcript or an outbound request has leaked it, and rotation is the only remedy. Use `idapp`, `idclient` or `enabled` to narrow instead of `token` whenever you can.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected. The read discloses every API key token it matches, so treat the response as a secret rather than as inventory data.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "ListApiKeysRequest",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "idapp": {
                "type": "string",
                "format": "uuid",
                "description": "Optional application UUID filter."
              },
              "idclient": {
                "type": "string",
                "format": "uuid",
                "description": "Optional API client UUID filter."
              },
              "endAt": {
                "type": "string",
                "description": "Optional exact filter for key expiration date/time."
              },
              "startAt": {
                "type": "string",
                "description": "Optional exact filter for key start date/time."
              },
              "enabled": {
                "type": "boolean",
                "description": "Optional enabled status filter."
              },
              "token": {
                "type": "string",
                "minLength": 1,
                "description": "Optional exact token filter."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "array",
            "items": {
              "type": "object",
              "additionalProperties": true
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "tknoj6ef6",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "3d2fff88-66a6-43b5-9cab-11b5aec1a706",
      "rowkey": 160,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/apikey",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 3,
      "title": "List API Keys",
      "description": "Returns API key records filtered by optional parameters (idapp, idclient, startAt, endAt, enabled, token).",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "apikey,list,filters,idapp,idclient,token,enabled",
      "code": "fnGetApiKeyByFilters",
      "cache_time": 30,
      "createdAt": "2026-02-21T07:45:25.852Z",
      "updatedAt": "2026-02-21T07:45:25.852Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "",
        "title": "",
        "description": ""
      },
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {
              "from": {
                "type": "string",
                "format": "email",
                "description": "Email del remitente (ej: onboarding@resend.dev). Debe ser verificado/authenticado.",
                "examples": [
                  "onboarding@resend.dev"
                ]
              },
              "to": {
                "type": "string",
                "format": "email",
                "description": "Email del destinatario (string simple; extender a array si necesario).",
                "examples": [
                  "delivered@resend.dev"
                ]
              },
              "subject": {
                "type": "string",
                "minLength": 1,
                "maxLength": 998,
                "description": "Asunto del email.",
                "examples": [
                  "Hello World"
                ]
              },
              "html": {
                "type": "string",
                "description": "Cuerpo del email en HTML.",
                "examples": [
                  "<strong>it works!</strong>"
                ]
              }
            },
            "additionalProperties": false,
            "title": "Email Request Schema (Resend-like)",
            "description": "Esquema para enviar un email con from, to, subject y html body.",
            "required": [
              "from",
              "to",
              "subject",
              "html"
            ]
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "from": "onboarding@resend.dev",
              "to": "delivered@resend.dev",
              "subject": "Hello World",
              "html": "<strong>it works!</strong>"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1,
          "MimeType": ""
        }
      },
      "idendpoint": "cff35b3a-7ca0-4ef8-882d-d39815d55616",
      "rowkey": 479,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/email/smtp",
      "method": "POST",
      "handler": "JS",
      "access": 2,
      "title": "",
      "description": "Send emails using SMTP.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "const transporter = nodemailer.createTransport($_VAR_EMAIL_TRANSPORT);\n// Seed: $_VAR_EMAIL_TRANSPORT se define por defecto en AppVars (usada tambien por la recuperacion de clave).\n\n/*\nOn Body\n{\n  from: \"onboarding@resend.dev\",\n  to: \"delivered@resend.dev\",\n  subject: \"Hello World\",\n  html: \"<strong>it works!</strong>\",\n}\n*/\nconst info = await transporter.sendMail(request.body);\n\n$_RETURN_DATA_ = info;",
      "cache_time": 0,
      "createdAt": "2025-12-03T16:55:58.599Z",
      "updatedAt": "2025-12-03T16:55:58.599Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "38d64e6e-e3a2-4664-abb9-cc9b1abeaf31",
      "rowkey": 648,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/app/internal/metrics",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "Return internal metrics",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetInternalAppMetrics",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.725Z",
      "updatedAt": "2025-11-22T00:11:42.109Z"
    },
    {
      "ctrl": {
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "handler_library_documentation",
        "title": "JS Handler Library Documentation",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns the detailed documentation for a specific library or helper function available in the JS handler sandbox (e.g., createPDFFromHTML, uFetch, luxon, ldap, archiver).",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "handler": {
                "type": "string",
                "enum": [
                  "JS"
                ],
                "description": "Only supported handler value for this tool: JS."
              },
              "library": {
                "type": "string",
                "minLength": 1,
                "maxLength": 100,
                "pattern": "^[a-zA-Z0-9$_-]+$",
                "description": "Optional name of the library or variable to get the detailed markdown documentation. If omitted, returns the list of available libraries."
              }
            },
            "additionalProperties": false,
            "title": "HandlerLibraryDocumentation",
            "required": [
              "handler"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "handler",
            "value": "JS",
            "_id": "t1h2l3d4"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "{\"handler\":\"JS\",\"libraries\":[]}",
          "sizeKBResponse": "0.1"
        }
      },
      "idendpoint": "24da7819-8823-4835-87c5-04b792bc594e",
      "rowkey": 672,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/handler/js/libraries",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "title": "JavaScript Handler Libraries",
      "description": "Lists the libraries available in the JS sandbox, or returns the details of one specific library.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "mcp,js,libraries,docs",
      "code": "fnGetHandlerLibraryDocs",
      "cache_time": 0,
      "createdAt": "2026-06-28T04:20:00.000Z",
      "updatedAt": "2026-06-28T04:20:00.000Z"
    },
    {
      "ctrl": {
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "get_handler_skill",
        "title": "Get Handler Skill",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns the AI agent skill instructions, role definition, templates, and constraints for a specific endpoint handler.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "handler": {
                "type": "string",
                "minLength": 1,
                "maxLength": 25,
                "pattern": "^[A-Z_]+$",
                "description": "Handler identifier in uppercase (e.g. JS, SQL, FETCH, TEXT, etc.)."
              }
            },
            "additionalProperties": false,
            "title": "GetHandlerSkill",
            "required": [
              "handler"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {}
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "handler",
            "value": "JS",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "gethandlerskillquery01",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "{}",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "7a3721cf-71d5-45d2-97b7-6cb5b7d9b3d1",
      "rowkey": 861,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/handler/skill",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "title": "Get Handler Skill",
      "description": "Returns AI agent skill guidelines for a supported handler.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "skill,mcp,ai,agent",
      "code": "fnGetHandlerSkill",
      "cache_time": 3600,
      "createdAt": "2026-06-27T12:00:00.000Z",
      "updatedAt": "2026-06-27T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "vbe7fffrs",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "787a8ec2-b0d7-44ae-9214-2254f9d9d086",
      "rowkey": 639,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/mcp/server",
      "method": "POST",
      "handler": "MCP",
      "access": 0,
      "title": "OpenFusionAPI MCP",
      "description": "OpenFusionAPI MCP Server.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "mcp,server,OpenFusionAPI",
      "code": "",
      "cache_time": 0,
      "createdAt": "2026-02-17T14:03:38.449Z",
      "updatedAt": "2026-02-17T14:03:38.449Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "body": {
          "json": {
            "code": ""
          },
          "xml": {
            "code": ""
          },
          "text": {},
          "selection": 0
        },
        "auth": {
          "basic": {},
          "bearer": {},
          "selection": 0
        },
        "headers": [
          {
            "enabled": true,
            "key": "",
            "value": "",
            "internal_hash_row": "b9427bedda283d6b3c25ad634983b8bfbfc32d5a3006a5a9d6c541a332f1d983"
          }
        ],
        "query": [
          {
            "enabled": true,
            "key": "",
            "value": "",
            "internal_hash_row": "b9427bedda283d6b3c25ad634983b8bfbfc32d5a3006a5a9d6c541a332f1d983"
          }
        ]
      },
      "idendpoint": "4c2516ec-d7c4-4783-8ee5-f7dac5b68a91",
      "rowkey": 648,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/responses/status_code/count",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetResponseCountStatus",
      "cache_time": 2,
      "createdAt": "2025-11-21T22:04:52.727Z",
      "updatedAt": "2025-11-22T00:11:42.114Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "15034cf9-4c94-43ba-bc7a-3d762f62d7ee",
      "rowkey": 474,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/app/documentation",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "Get documentation to endpoints by app id",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetAppDocById",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.724Z",
      "updatedAt": "2025-11-22T00:11:42.106Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "upsert_fetch_endpoint_handler",
        "title": "UPSERT FETCH Endpoint",
        "description": "Thin wrapper over 'endpoint_upsert' that only renames fields (`target_url` → `code`) and forces handler=FETCH. It is intentionally NOT exposed as an MCP tool: it adds no capability over 'endpoint_upsert', it hides where the data really lands in the endpoint model, and it costs an extra internal request. Agents must call 'endpoint_upsert' with handler=FETCH directly. The HTTP endpoint stays enabled for existing clients.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "May create, update, delete, restore, migrate, or invalidate application resources.",
        "safe_alternative": "Use a read-only catalog/search/status tool first to verify target ids and scope.",
        "notes": [
          "Retired from MCP on 2026-08-08: redundant with 'endpoint_upsert'.",
          "Field mapping this wrapper applied, for reference: `target_url` → `code`.",
          "See the per-handler mapping table in the 'endpoint_upsert' description, or call 'handler_documentation' with handler=FETCH."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "Endpoint identifier. Omit for INSERT; provide for UPDATE."
              },
              "enabled": {
                "type": "boolean",
                "description": "Whether the endpoint should be enabled."
              },
              "idapp": {
                "type": "string",
                "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                "description": "Application identifier. Accepts RFC UUID and legacy IDs already present in existing datasets."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Target environment."
              },
              "timeout": {
                "type": "integer",
                "minimum": 0,
                "description": "Execution timeout in seconds."
              },
              "resource": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300,
                "description": "HTTP resource path."
              },
              "method": {
                "type": "string",
                "enum": [
                  "GET",
                  "POST",
                  "PUT",
                  "PATCH",
                  "DELETE",
                  "OPTIONS",
                  "HEAD",
                  "QUERY"
                ],
                "description": "HTTP method for the endpoint."
              },
              "access": {
                "type": "integer",
                "enum": [
                  0,
                  1,
                  2,
                  3,
                  4
                ],
                "description": "Access level."
              },
              "title": {
                "type": "string",
                "maxLength": 200,
                "description": "Human-readable endpoint title."
              },
              "description": {
                "type": "string",
                "description": "Endpoint purpose description."
              },
              "price_by_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request in millicents."
              },
              "price_kb_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request KB in millicents."
              },
              "price_kb_response": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per response KB in millicents."
              },
              "keywords": {
                "type": "string",
                "description": "Search keywords."
              },
              "ctrl": {
                "$ref": "#/$defs/jsonValue"
              },
              "target_url": {
                "type": "string",
                "minLength": 1,
                "description": "Target URL stored in endpoint_upsert.code for FETCH handler."
              },
              "custom_data": {
                "$ref": "#/$defs/jsonValue",
                "description": "Optional custom_data object forwarded to endpoint_upsert."
              },
              "cors": {
                "$ref": "#/$defs/jsonValue"
              },
              "cache_time": {
                "type": "integer",
                "minimum": 0,
                "description": "Cache time in seconds."
              },
              "mcp": {
                "$ref": "#/$defs/jsonValue"
              },
              "json_schema": {
                "$ref": "#/$defs/jsonValue"
              },
              "headers_test": {
                "$ref": "#/$defs/jsonValue"
              },
              "data_test": {
                "$ref": "#/$defs/jsonValue"
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp",
              "environment",
              "timeout",
              "resource",
              "method",
              "access",
              "title",
              "description",
              "price_by_request",
              "price_kb_request",
              "price_kb_response",
              "keywords",
              "target_url",
              "cache_time"
            ],
            "$defs": {
              "jsonValue": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "string"
                  },
                  {
                    "type": "number"
                  },
                  {
                    "type": "integer"
                  },
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "fetchwrapperquery01",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "<idapp-uuid>",
              "environment": "prd",
              "resource": "/external/weather",
              "method": "GET",
              "access": 0,
              "title": "Weather proxy",
              "description": "Proxy to external weather API",
              "timeout": 30,
              "cache_time": 0,
              "price_by_request": 1,
              "price_kb_request": 1,
              "price_kb_response": 1,
              "keywords": "fetch,proxy",
              "target_url": "https://api.example.com/weather"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "a2ea8b7a-9c6d-4d4a-bf6e-0c3fe38f6bf1",
      "rowkey": 494,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/fetch",
      "method": "POST",
      "handler": "JS",
      "access": 3,
      "title": "UPSERT FETCH Handler Endpoint",
      "description": "Create or modify in OpenFusion API an endpoint that proxies to an external URL (FETCH handler). [Not exposed via MCP: redundant with endpoint_upsert. Agents must use endpoint_upsert directly.]",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "fetch,endpoint",
      "code": "const uF = uFetchAutoEnv.auto('/api/system/api/endpoint/auto', true);\nconst body = request.body || {};\nconst auth = request?.headers?.authorization || request?.headers?.Authorization || '';\nconst data = {\n  ...body,\n  handler: 'FETCH',\n  code: body.target_url ?? body.url ?? body.code ?? '',\n};\n\ndelete data.target_url;\ndelete data.url;\n\nconst req1 = await uF.post({ data, headers: auth ? { authorization: auth } : undefined });\nconst resp = await req1.json();\n$_RETURN_DATA_ = resp;",
      "cache_time": 0,
      "createdAt": "2026-05-19T12:00:00.000Z",
      "updatedAt": "2026-05-19T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "cache_status",
        "title": "Get Endpoint Cache Status",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns a catalog of currently cached endpoints for one app and optional environment. Use it to inspect cache state before/after invalidation.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string",
                "description": "Application identifier used to filter cached endpoints."
              },
              "environment": {
                "type": "string",
                "description": "Optional environment filter (`dev`, `qa`, `prd`)."
              }
            },
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "idapp",
            "value": "00000000-0000-0000-0000-000000000001",
            "type": 1
          },
          {
            "enabled": true,
            "key": "environment",
            "value": "prd",
            "type": 1
          }
        ],
        "body": {
          "selection": 0
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "d37f889f-f649-4935-ab8f-ccdde3faeb84",
      "rowkey": 152,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/cache/status",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get endpoint cache status",
      "description": "Returns a list of cached endpoints filtered by `idapp` and optional `environment`.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "cache,status,idapp",
      "code": "fnEndpointCacheStatus",
      "cache_time": 0,
      "createdAt": "2026-05-11T00:00:00.000Z",
      "updatedAt": "2026-05-11T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "",
        "title": "",
        "description": ""
      },
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "9l4922vfy",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "f57b01dc-a51c-4c23-ab4b-c890ca733e80",
      "rowkey": 779,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/apikey",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "API Key UPSERT",
      "description": "Create or Update API Key Token",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "apikey",
      "code": "fnUpsertApiKey",
      "cache_time": 0,
      "createdAt": "2026-02-21T04:34:49.323Z",
      "updatedAt": "2026-02-21T04:34:49.323Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_client_error": 2,
          "status_info": 1,
          "status_redirect": 1,
          "status_server_error": 3,
          "status_success": 1
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "",
        "title": "",
        "description": ""
      },
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": []
      },
      "idendpoint": "5c8e6b13-4d2a-4b6f-9d1c-1d4c9a61e9d1",
      "rowkey": 0,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/security/password-migration/status",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Password Migration Status",
      "description": "Admin diagnostic: classifies stored passwords of users and api_clients (plain/clear, HMAC hash, empty) and reports whether AUTH_LEGACY_KEYS is configured. Read only.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "security,password,migration,status,jwt,authentication",
      "code": "fnPasswordMigrationStatus",
      "cache_time": 0,
      "createdAt": "2026-09-07T10:00:00.000Z",
      "updatedAt": "2026-09-07T10:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_client_error": 2,
          "status_info": 1,
          "status_redirect": 1,
          "status_server_error": 3,
          "status_success": 1
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "",
        "title": "",
        "description": ""
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "dry_run": {
                "type": "boolean",
                "description": "Cuando es true solo calcula el plan (que se migraria a la JWT_KEY actual) sin escribir nada en BD."
              },
              "scope": {
                "type": "string",
                "enum": [
                  "all",
                  "users",
                  "clients"
                ],
                "description": "Limita la conversion. Por defecto: all.",
                "examples": [
                  "all"
                ]
              }
            },
            "additionalProperties": false,
            "title": "Password Migration Run",
            "description": "Re-hashea con la JWT_KEY actual todas las filas de users/api_clients cuyo password se almaceno en claro (alta/reset previo al fix de hashing). Los hashes HMAC-SHA256 validos no se tocan: esos migran solos en el primer login mediante AUTH_LEGACY_KEYS.",
            "required": []
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "dry_run": true
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": []
      },
      "idendpoint": "1d0e3a1b-2f8d-4c5b-9a6e-7a2c4d8a9b0c",
      "rowkey": 0,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/security/password-migration/run",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Password Migration Run",
      "description": "Admin operation: converts stored-in-clear passwords to the current JWT_KEY hash (transactional, dry_run supported). Reporta cuantas filas quedan pendientes de login para migrar por fallback AUTH_LEGACY_KEYS.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "security,password,migration,run,jwt,authentication",
      "code": "fnPasswordMigrationRun",
      "cache_time": 0,
      "createdAt": "2026-09-07T10:00:00.000Z",
      "updatedAt": "2026-09-07T10:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_client_error": 2,
          "status_info": 1,
          "status_redirect": 1,
          "status_server_error": 3,
          "status_success": 1
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "",
        "title": "",
        "description": ""
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "type": {
                "type": "string",
                "enum": [
                  "user",
                  "client"
                ],
                "description": "Tipo de cuenta a validar. Por defecto: user.",
                "examples": [
                  "user"
                ]
              },
              "username": {
                "type": "string",
                "minLength": 1,
                "description": "Username de la cuenta de prueba.",
                "examples": [
                  "superopenfusionapi"
                ]
              },
              "password": {
                "type": "string",
                "minLength": 1,
                "description": "Password en claro de la cuenta de prueba (se comprueba contra el hash almacenado; no se persiste).",
                "examples": [
                  "Caracol@1980"
                ]
              }
            },
            "additionalProperties": false,
            "title": "Password Migration Validate",
            "description": "Canary / dry-run de login: verifica que una credencial concreta pasara tras la rotacion de JWT_KEY (clave actual o fallback legacy/en claro) SIN modificar nada. El password enviado no se persiste ni se loguea.",
            "required": [
              "username",
              "password"
            ]
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "type": "user",
              "username": "superopenfusionapi",
              "password": "Caracol@1980"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": []
      },
      "idendpoint": "c39f1b2d-5a6e-4f7c-9b8a-2d4f6a8e0b1c",
      "rowkey": 0,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/security/password-migration/validate",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Password Migration Validate",
      "description": "Admin canary: comprueba que una credencial concreta seguira funcionando tras rotar JWT_KEY (valida con clave actual o fallback claro/legacy). Solo lectura, no persiste el password.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "security,password,migration,validate,jwt,authentication",
      "code": "fnPasswordMigrationValidate",
      "cache_time": 0,
      "createdAt": "2026-09-07T10:00:00.000Z",
      "updatedAt": "2026-09-07T10:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_client_error": 2,
          "status_info": 1,
          "status_redirect": 1,
          "status_server_error": 3,
          "status_success": 1
        }
      },
      "cors": {},
      "mcp": {
        "description": "READ ONLY: This tool does not modify persistent data.\n`connection` is the only required field, but that is not the whole shape: with `dialect: 'sqlite'` the object needs just `database` and `dialect`, and with any other dialect it also needs `username`, `password` and `host`. Omit those and the call fails validation instead of connecting, even though the schema said the field was optional.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nConnects to a database using explicit Sequelize connection parameters, lists all tables (optional schema filter), and returns each table column structure.",
        "enabled": true,
        "name": "describe_all_tables",
        "title": "Describe All Database Tables",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "connection": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "database",
                  "dialect"
                ],
                "properties": {
                  "database": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Database name. For dialect `sqlite` this is the SQLite file path, used as `storage` when `storage` is not provided explicitly."
                  },
                  "username": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Database username. Not used by the `sqlite` dialect."
                  },
                  "password": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Database password. Not used by the `sqlite` dialect."
                  },
                  "dialect": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Sequelize dialect, for example `mssql`, `postgres`, `mysql` or `sqlite`."
                  },
                  "host": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Database server host or IP address. Not used by the `sqlite` dialect."
                  },
                  "port": {
                    "type": "integer",
                    "description": "Database server port. Optional."
                  },
                  "storage": {
                    "type": "string",
                    "minLength": 1,
                    "description": "SQLite storage file path. Required ONLY for dialect `sqlite`: Sequelize locates the database file by `storage`, not by `database`. When omitted for sqlite, the value of `database` is used as the storage path (so you can put the path in either field)."
                  },
                  "appName": {
                    "type": "string",
                    "description": "Optional client/application name for the database connection."
                  },
                  "dialectOptions": {
                    "type": "object",
                    "description": "Optional Sequelize dialectOptions object.",
                    "additionalProperties": true
                  },
                  "logging": {
                    "description": "Optional Sequelize logging flag or function.",
                    "oneOf": [
                      {
                        "type": "boolean"
                      },
                      {
                        "type": "string"
                      },
                      {
                        "type": "null"
                      },
                      {
                        "type": "object"
                      }
                    ]
                  }
                },
                "description": "Explicit Sequelize connection object. Do not nest `host` or `dialect` under `options`. For dialect `sqlite`, `database` is used as the file path; pass `storage` explicitly when the file path differs from `database`."
              },
              "schema": {
                "type": "string",
                "minLength": 1,
                "description": "Optional schema name to restrict table enumeration."
              }
            },
            "additionalProperties": false,
            "required": [
              "connection"
            ]
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "dialect": {
                "type": "string"
              },
              "ok": {
                "type": "boolean"
              },
              "schema": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "table_count": {
                "type": "integer"
              },
              "tables": {
                "type": "object",
                "additionalProperties": true,
                "description": "Map of table name to schema and column definitions."
              }
            },
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "form": [],
          "json": {
            "code": {
              "connection": {
                "database": "<database_name>",
                "username": "<db_user>",
                "password": "<db_password>",
                "dialect": "mssql",
                "host": "<db_host_or_ip>",
                "dialectOptions": {
                  "options": {
                    "requestTimeout": 600000
                  }
                }
              }
            }
          },
          "text": {
            "value": ""
          },
          "urlencoded": [],
          "xml": {
            "code": ""
          }
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "password": "",
            "username": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "{\n  \"ok\": true,\n  \"dialect\": \"mssql\",\n  \"schema\": null,\n  \"table_count\": 22,\n  \"tables\": {\n    \"sysdiagrams\": {\n      \"schema\": \"dbo\",\n      \"columns\": {\n        \"name\": {\n          \"type\": \"NVARCHAR(128)\",\n          \"allowNull\": false,\n          \"defaultValue\": null,\n          \"primaryKey\": false,\n          \"autoIncrement\": false,\n          \"comment\": null\n        },\n        \"principal_id\": {\n          \"type\": \"INT\",\n          \"allowNull\": false,\n          \"defaultValue\": null,\n          \"primaryKey\": false,\n          \"autoIncrement\": false,\n          \"comment\": null\n        },\n        \"diagram_id\": {\n          \"type\": \"INT\",\n          \"allowNull\": false,\n          \"defaultValue\": null,\n          \"primaryKey\": true,\n          \"autoIncrement\": true,\n          \"comment\": null\n        },\n        \"version\": {\n          \"type\": \"INT\",\n          \"allowNull\": true,\n          \"defaultValue\": null,\n          \"primaryKey\": false,\n          \"autoIncrement\": false,\n          \"comment\": null\n     ",
          "sizeKBResponse": "62.56"
        }
      },
      "idendpoint": "18c23475-a6d1-4070-955b-685f3947fb62",
      "rowkey": 133,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 60,
      "resource": "/api/db/schema",
      "method": "POST",
      "handler": "JS",
      "access": 2,
      "title": "Describe All Database Tables",
      "description": "Receives explicit Sequelize connection parameters in the request body and returns the column structure of every table in the database.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "sequelize,schema,tables,structure,metadata,all",
      "code": "const rawPayload = request.body && request.body.json ? request.body.json : (request.body || {});\nconst payload = rawPayload && typeof rawPayload === \"object\" && rawPayload.code && typeof rawPayload.code === \"object\"\n  ? rawPayload.code\n  : rawPayload;\n\nconst connection = payload.connection;\nconst schema = payload.schema;\n\nconst isSqlite = typeof connection?.dialect === \"string\" && connection.dialect.trim().toLowerCase() === \"sqlite\";\n// SQLite: Sequelize localiza el archivo por `options.storage` y no necesita usuario, password ni host.\nconst requiredConnectionFields = isSqlite\n  ? [\"database\", \"dialect\"]\n  : [\"database\", \"username\", \"password\", \"dialect\", \"host\"];\n\nif (!payload || typeof payload !== \"object\" || Array.isArray(payload)) {\n  $_EXCEPTION_(\"Invalid request body for describe_all_tables.\", {\n    expected_body: {\n      connection: {\n        database: \"string\",\n        username: \"string\",\n        password: \"string\",\n        dialect: \"string\",\n        host: \"string\",\n        port: \"number (optional)\",\n        appName: \"string (optional)\",\n        dialectOptions: \"object (optional)\",\n        logging: \"boolean|function (optional)\"\n      },\n      schema: \"string (optional)\"\n    }\n  }, 400);\n}\n\nif (!connection || typeof connection !== \"object\" || Array.isArray(connection)) {\n  $_EXCEPTION_(\"Missing required 'connection' object in request body.\", {\n    expected_body: {\n      connection: {\n        database: \"string\",\n        username: \"string\",\n        password: \"string\",\n        dialect: \"string\",\n        host: \"string\",\n        port: \"number (optional)\"\n      },\n      schema: \"string (optional)\"\n    }\n  }, 400);\n}\n\nconst missingFields = requiredConnectionFields.filter((field) => {\n  const value = connection[field];\n  return typeof value !== \"string\" || value.trim().length === 0;\n});\n\nif (missingFields.length > 0) {\n  $_EXCEPTION_(\"Missing required connection fields for describe_all_tables.\", {\n    missing: missingFields.map((field) => `connection.${field}`),\n    expected_body: {\n      connection: {\n        database: \"string\",\n        username: \"string\",\n        password: \"string\",\n        dialect: \"string\",\n        host: \"string\",\n        port: \"number (optional)\",\n        appName: \"string (optional)\",\n        dialectOptions: \"object (optional)\",\n        logging: \"boolean|function (optional)\"\n      },\n      schema: \"string (optional)\"\n    }\n  }, 400);\n}\n\nif (schema !== undefined && (typeof schema !== \"string\" || schema.trim().length === 0)) {\n  $_EXCEPTION_(\"Invalid 'schema' value. When provided, it must be a non-empty string.\", {\n    received_type: typeof schema\n  }, 400);\n}\n\nconst sequelizeConfig = {\n  ...connection,\n  database: connection.database.trim(),\n  username: typeof connection.username === \"string\" ? connection.username.trim() : \"\",\n  password: typeof connection.password === \"string\" ? connection.password.trim() : \"\",\n  dialect: connection.dialect.trim(),\n  host: typeof connection.host === \"string\" ? connection.host.trim() : \"\"\n};\n\n// SQLite no usa `database` como nombre de BBDD: el archivo se localiza con `options.storage`.\n// Si no se pasó `storage` explícito, se usa `database` como ruta del archivo.\nif (sequelizeConfig.dialect === \"sqlite\" && !sequelizeConfig.storage) {\n  sequelizeConfig.storage = sequelizeConfig.database;\n}\n\nconst db = new sequelize.Sequelize(\n  sequelizeConfig.database,\n  sequelizeConfig.username,\n  sequelizeConfig.password,\n  sequelizeConfig\n);\n\ntry {\n  await db.authenticate();\n  const queryInterface = db.getQueryInterface();\n  const normalizedSchema = typeof schema === \"string\" ? schema.trim() : null;\n\n  let tables;\n  if (typeof queryInterface.listTables === \"function\") {\n    tables = await queryInterface.listTables(normalizedSchema ? { schema: normalizedSchema } : {});\n  } else {\n    tables = await queryInterface.showAllTables();\n  }\n\n  const result = {};\n  for (const tableEntry of tables) {\n    const tableName = typeof tableEntry === \"string\"\n      ? tableEntry\n      : (tableEntry.tableName || tableEntry.table_name || String(tableEntry));\n    const tableSchema = typeof tableEntry === \"object\"\n      ? (tableEntry.schema || tableEntry.table_schema || normalizedSchema || null)\n      : (normalizedSchema || null);\n\n    try {\n      const tableRef = tableSchema ? { tableName, schema: tableSchema } : tableName;\n      const columns = await queryInterface.describeTable(tableRef);\n      result[tableName] = { schema: tableSchema, columns };\n    } catch (tableError) {\n      result[tableName] = {\n        schema: tableSchema,\n        error: tableError && tableError.message ? tableError.message : \"Failed to describe table\"\n      };\n    }\n  }\n\n  $_RETURN_DATA_ = {\n    ok: true,\n    dialect: db.getDialect(),\n    schema: normalizedSchema,\n    table_count: tables.length,\n    tables: result\n  };\n} catch (error) {\n  $_EXCEPTION_(\"Unable to retrieve database schema.\", {\n    message: error && error.message ? error.message : \"Unknown error\"\n  }, 500);\n} finally {\n  await db.close();\n}",
      "cache_time": 30,
      "createdAt": "2026-03-31T04:02:30.671Z",
      "updatedAt": "2026-03-31T04:35:04.846Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "app_endpoints_catalog",
        "title": "List endpoint catalog of an app",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns a lightweight catalog of endpoints for one application. Endpoint source code is excluded by default (set 'include_code: true' to include it). MCP metadata is excluded by default (set 'include_mcp: true' to include it). Supports filters: environment, method, handler, enabled. Use this for initial discovery or to list endpoints before calling 'read_endpoint_data' or 'endpoint_get_code'. Prefer this over 'app_endpoints' when you do not need the full endpoint payload.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idapp": "00000000-0000-0000-0000-000000000001",
          "environment": "prd",
          "include_code": false,
          "include_mcp": false
        },
        "notes": [
          "Prefer this over `app_endpoints` for discovery workflows because it avoids large `code` payloads unless explicitly requested.",
          "Escalate to `app_endpoints` or `read_endpoint_data` only after you already know which endpoint needs detailed inspection.",
          "The `mcp` metadata field (description, exampleRequest, exampleResponse, notes) is excluded by default to avoid large responses. Set `include_mcp: true` only when you need MCP-specific metadata for a specific set of endpoints."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string",
                "description": "UUID of the application whose endpoints you want to list. Obtain it from 'apps_catalog'."
              },
              "environment": {
                "type": "string",
                "description": "Target environment: dev, qa or prd."
              },
              "method": {
                "type": "string",
                "description": "HTTP method filter, for example GET or POST."
              },
              "handler": {
                "type": "string",
                "description": "Handler filter, for example JS, SQL, FETCH or TEXT."
              },
              "enabled": {
                "type": "boolean",
                "description": "When true, only enabled endpoints are returned."
              },
              "include_code": {
                "type": "boolean",
                "description": "When true, includes the endpoint source code in the response. Defaults to false."
              },
              "include_mcp": {
                "type": "boolean",
                "description": "When true, includes the full MCP metadata object (description, exampleRequest, exampleResponse, notes) in the response. Omit or set to false for lightweight discovery to avoid large responses."
              },
              "limit": {
                "type": "integer",
                "minimum": 1,
                "description": "Maximum number of endpoints to return. Omit to return them all; when you send it, the response is truncated silently, so page with `offset` before concluding an endpoint does not exist."
              },
              "offset": {
                "type": "integer",
                "minimum": 0,
                "description": "Number of endpoints to skip before returning results. Use it together with `limit` to page through the catalog."
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "kfdmaw1hj",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "00000000-0000-0000-0000-000000000001",
              "include_code": false
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "c0c4f621-02ea-4ea6-a79a-a9b5d7c4a101",
      "rowkey": 797,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/app/endpoints/catalog",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get Endpoint Catalog by App",
      "description": "Returns a lightweight catalog of endpoints for one application. Endpoint source code is excluded unless explicitly requested.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "endpoint,catalog,lightweight",
      "code": "fnEndpointCatalogByIdApp",
      "cache_time": 0,
      "createdAt": "2026-04-06T01:10:00.000Z",
      "updatedAt": "2026-04-06T01:10:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {}
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "get_app_list_filters",
        "title": "List Apps with Nested Endpoints and Variables by Filters",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns a LIST of applications — filtering by `idapp` or `app` narrows it to one, but the response is always an array — each one with its AppVars expanded (values included) and with the endpoints that match the endpoint-level filters (environment, method, handler, resource, enabled). All filters combine as AND conditions.\nThis is the HEAVIEST tool of the discovery family: it expands variables and endpoints for every matching application. Use it only when you genuinely need application data AND endpoint data in a single call. Otherwise prefer 'apps_catalog' (applications only), 'app_endpoints_catalog' (endpoints of one application) or 'search_endpoints' (keyword search).\nSENSITIVE: each AppVar value is expanded, and AppVars routinely hold connection strings and other secrets, so keep the response in memory and do not log it. The application signing key (`jwt_key`) is NOT returned by any application tool.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected. The read discloses AppVar values, which routinely hold connection strings and other secrets.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "app": "my_app",
          "endpoint": {
            "environment": "prd",
            "enabled": true
          }
        },
        "exampleResponse": [
          {
            "idapp": "00000000-0000-0000-0000-000000000001",
            "app": "my_app",
            "enabled": true,
            "description": "Example application",
            "vrs": [
              {
                "name": "MY_CONFIG",
                "type": "string",
                "environment": "prd",
                "value": "example-value"
              }
            ],
            "endpoints": [
              {
                "idendpoint": "00000000-0000-0000-0000-000000000002",
                "resource": "/api/data",
                "method": "GET",
                "handler": "JS",
                "environment": "prd",
                "enabled": true
              }
            ]
          }
        ],
        "notes": [
          "When multiple filters are sent, backends commonly evaluate them as AND conditions.",
          "The response is usually app-centric: each matched application may include nested variables and matched endpoints.",
          "A practical workflow is: start with `apps_catalog` for broad discovery, then use this tool when you already know the filter dimensions you want to constrain."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string",
                "description": "Application identifier to match."
              },
              "app": {
                "type": "string",
                "description": "Application name filter. Values are normalized to lowercase."
              },
              "enabled": {
                "type": "boolean",
                "description": "Filter by application enabled state."
              },
              "endpoint": {
                "type": "object",
                "description": "Filters that can be applied to the endpoint list.",
                "properties": {
                  "idendpoint": {
                    "type": "string",
                    "description": "Endpoint identifier filter."
                  },
                  "method": {
                    "type": "string",
                    "enum": [
                      "GET",
                      "POST",
                      "PUT",
                      "DELETE",
                      "PATCH",
                      "QUERY"
                    ],
                    "description": "Endpoint HTTP method filter. Values are normalized to uppercase."
                  },
                  "handler": {
                    "type": "string",
                    "description": "Endpoint handler filter. Values are normalized to uppercase."
                  },
                  "environment": {
                    "type": "string",
                    "description": "Endpoint environment filter such as `dev`, `qa`, or `prd`."
                  },
                  "resource": {
                    "type": "string",
                    "description": "Endpoint resource path filter."
                  },
                  "enabled": {
                    "type": "boolean",
                    "description": "Filter by endpoint enabled state."
                  }
                },
                "additionalProperties": false
              }
            },
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "tm8hswwdc",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "app": "my_app",
              "endpoint": {
                "environment": "prd",
                "enabled": true
              }
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "dpjmrz7sb",
            "type": 1
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "[{\"idapp\":\"00000000-0000-0000-0000-000000000001\",\"app\":\"my_app\",\"enabled\":true,\"description\":\"Example application\",\"vrs\":[{\"name\":\"MY_CONFIG\",\"type\":\"string\",\"environment\":\"prd\",\"value\":\"example-value\"}],\"endpoints\":[{\"idendpoint\":\"00000000-0000-0000-0000-000000000002\",\"resource\":\"/api/data\",\"method\":\"GET\",\"handler\":\"JS\",\"environment\":\"prd\",\"enabled\":true}]}]",
          "sizeKBResponse": "0.5"
        }
      },
      "idendpoint": "305b4de6-c6c4-42d5-b148-c5fc6ded51bb",
      "rowkey": 436,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/app/tree/by/filters",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 3,
      "title": "Get Full App Data with Endpoints",
      "description": "Returns applications and nested endpoint data using the provided filters.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetApplicationsTreeByFilters",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.112Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "upsert_sql_bulk_i_endpoint_handler",
        "title": "UPSERT SQL_BULK_I Endpoint",
        "description": "Thin wrapper over 'endpoint_upsert' that only renames fields (`table_name` → `code`, `bulk_config` → `custom_data`) and forces handler=SQL_BULK_I. It is intentionally NOT exposed as an MCP tool: it adds no capability over 'endpoint_upsert', it hides where the data really lands in the endpoint model, and it costs an extra internal request. Agents must call 'endpoint_upsert' with handler=SQL_BULK_I directly. The HTTP endpoint stays enabled for existing clients.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "May create, update, delete, restore, migrate, or invalidate application resources.",
        "safe_alternative": "Use a read-only catalog/search/status tool first to verify target ids and scope.",
        "notes": [
          "Retired from MCP on 2026-08-08: redundant with 'endpoint_upsert'.",
          "Field mapping this wrapper applied, for reference: `table_name` → `code`, `bulk_config` → `custom_data`.",
          "See the per-handler mapping table in the 'endpoint_upsert' description, or call 'handler_documentation' with handler=SQL_BULK_I."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "Endpoint identifier. Omit for INSERT; provide for UPDATE."
              },
              "enabled": {
                "type": "boolean",
                "description": "Whether the endpoint should be enabled."
              },
              "idapp": {
                "type": "string",
                "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                "description": "Application identifier. Accepts RFC UUID and legacy IDs already present in existing datasets."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Target environment."
              },
              "timeout": {
                "type": "integer",
                "minimum": 0,
                "description": "Execution timeout in seconds."
              },
              "resource": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300,
                "description": "HTTP resource path."
              },
              "method": {
                "type": "string",
                "enum": [
                  "GET",
                  "POST",
                  "PUT",
                  "PATCH",
                  "DELETE",
                  "OPTIONS",
                  "HEAD",
                  "QUERY"
                ],
                "description": "HTTP method for the endpoint."
              },
              "access": {
                "type": "integer",
                "enum": [
                  0,
                  1,
                  2,
                  3,
                  4
                ],
                "description": "Access level."
              },
              "title": {
                "type": "string",
                "maxLength": 200,
                "description": "Human-readable endpoint title."
              },
              "description": {
                "type": "string",
                "description": "Endpoint purpose description."
              },
              "price_by_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request in millicents."
              },
              "price_kb_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request KB in millicents."
              },
              "price_kb_response": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per response KB in millicents."
              },
              "keywords": {
                "type": "string",
                "description": "Search keywords."
              },
              "ctrl": {
                "$ref": "#/$defs/jsonValue"
              },
              "table_name": {
                "type": "string",
                "minLength": 1,
                "description": "Target table name stored in endpoint_upsert.code for SQL_BULK_I."
              },
              "bulk_config": {
                "$ref": "#/$defs/jsonValue",
                "description": "SQL_BULK_I config object (connection and options) merged into custom_data."
              },
              "custom_data": {
                "$ref": "#/$defs/jsonValue",
                "description": "Not read by any agent: this tool is retired from MCP (mcp.enabled is false), so the description below is kept for maintainers only. Agents reach bulk-insert endpoints through 'endpoint_upsert' with handler=SQL_BULK_I. The SQL connection settings live directly in `custom_data` (not nested under a `config` key), merged with `bulk_config`; `query_type` and `connection_override_allow` are also read from there. See the SQL_BULK_I AI_SKILL.md, which is what 'get_handler_skill' serves."
              },
              "cors": {
                "$ref": "#/$defs/jsonValue"
              },
              "cache_time": {
                "type": "integer",
                "minimum": 0,
                "description": "Cache time in seconds."
              },
              "mcp": {
                "$ref": "#/$defs/jsonValue"
              },
              "json_schema": {
                "$ref": "#/$defs/jsonValue"
              },
              "headers_test": {
                "$ref": "#/$defs/jsonValue"
              },
              "data_test": {
                "$ref": "#/$defs/jsonValue"
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp",
              "environment",
              "timeout",
              "resource",
              "method",
              "access",
              "title",
              "description",
              "price_by_request",
              "price_kb_request",
              "price_kb_response",
              "keywords",
              "table_name",
              "cache_time"
            ],
            "$defs": {
              "jsonValue": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "string"
                  },
                  {
                    "type": "number"
                  },
                  {
                    "type": "integer"
                  },
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "sqlbulkwrapperquery01",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "<idapp-uuid>",
              "environment": "prd",
              "resource": "/db/bulk/users",
              "method": "POST",
              "access": 0,
              "title": "Bulk insert users",
              "description": "SQL_BULK_I endpoint example",
              "timeout": 30,
              "cache_time": 0,
              "price_by_request": 1,
              "price_kb_request": 1,
              "price_kb_response": 1,
              "keywords": "sql,bulk,endpoint",
              "table_name": "users"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "3eaee5de-a17b-4be6-bfd9-f4fcd38fca10",
      "rowkey": 411,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/sql_bulk_i",
      "method": "POST",
      "handler": "JS",
      "access": 3,
      "title": "UPSERT SQL_BULK_I Handler Endpoint",
      "description": "Create or modify in OpenFusion API a SQL_BULK_I handler endpoint. [Not exposed via MCP: redundant with endpoint_upsert. Agents must use endpoint_upsert directly.]",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "sql,bulk,endpoint",
      "code": "const uF = uFetchAutoEnv.auto('/api/system/api/endpoint/auto', true);\nconst body = request.body || {};\nconst auth = request?.headers?.authorization || request?.headers?.Authorization || '';\nlet custom_data;\nif (typeof body.bulk_config === 'string' && body.bulk_config.trim().length > 0) {\n  custom_data = body.bulk_config.trim();\n} else {\n  custom_data = (body.custom_data && typeof body.custom_data === 'object' && !Array.isArray(body.custom_data)) ? { ...body.custom_data } : {};\n  if (body.bulk_config && typeof body.bulk_config === 'object' && !Array.isArray(body.bulk_config)) {\n    Object.assign(custom_data, body.bulk_config);\n  }\n}\n\nconst data = {\n  ...body,\n  handler: 'SQL_BULK_I',\n  code: body.table_name ?? body.code ?? '',\n  custom_data,\n};\n\ndelete data.table_name;\ndelete data.bulk_config;\n\nconst req1 = await uF.post({ data, headers: auth ? { authorization: auth } : undefined });\nconst resp = await req1.json();\n$_RETURN_DATA_ = resp;",
      "cache_time": 0,
      "createdAt": "2026-05-19T12:00:00.000Z",
      "updatedAt": "2026-05-19T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3,
          "level": 0
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "trace_summary",
        "title": "Trace Summary",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns a compact diagnostic summary for one trace_id: request totals, status distribution, first problematic request, and slowest request. Ideal as the first tool call before deeper analysis.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "trace_id": {
                "type": "string",
                "minLength": 1,
                "description": "Trace identifier to summarize."
              },
              "slow_threshold_ms": {
                "type": "number",
                "minimum": 0,
                "default": 500,
                "description": "Optional threshold used to count slow requests in the summary."
              }
            },
            "required": [
              "trace_id"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {
              "trace_id": {
                "type": "string"
              },
              "total_requests": {
                "type": "integer"
              },
              "errors_total": {
                "type": "integer"
              },
              "slow_requests_total": {
                "type": "integer"
              },
              "unique_endpoints": {
                "type": "integer"
              }
            },
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "trace_id",
            "value": "trace-id-example",
            "internal_hash_row": "",
            "type": 1,
            "_id": "trce004"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "f6a1a9d1-3d74-4c7e-95f7-5b7f0f4d5103",
      "rowkey": 787,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/log/trace/summary",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Trace Summary",
      "description": "Returns a compact trace_id diagnostic summary with counts, first problematic hop and slowest hop.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "trace_id,summary,diagnostics,errors,slow",
      "code": "fnGetTraceSummary",
      "cache_time": 0,
      "createdAt": "2026-07-02T00:00:00.000Z",
      "updatedAt": "2026-07-02T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3,
          "level": 0
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "app_endpoint_usage_summary",
        "title": "App Endpoint Usage Summary",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns a usage summary for an application's endpoints over a time window: general totals, the top N most-used endpoints, and up to N endpoints not used at all in that window. Use 'status' to restrict analysis to only enabled or only disabled endpoints; omit it to consider all endpoints. Use 'environment' to restrict analysis to a single environment (dev, qa, prd); omit it to consider all environments.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
          "environment": "prd",
          "last_days": 7,
          "top": 5
        }
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string",
                "description": "Application ID to analyze. Required."
              },
              "last_days": {
                "type": "integer",
                "minimum": 1,
                "description": "Number of days to look back from now. Defaults to 7 if not provided."
              },
              "top": {
                "type": "integer",
                "minimum": 1,
                "description": "Max number of endpoints returned in both the most-used and unused lists. Defaults to 5 if not provided."
              },
              "status": {
                "type": "string",
                "enum": ["enabled", "disabled"],
                "description": "Restrict analysis to only enabled or only disabled endpoints. If omitted, all endpoints are considered."
              },
              "environment": {
                "type": "string",
                "enum": ["dev", "qa", "prd"],
                "description": "Restrict analysis to a single environment (dev, qa, prd). If omitted, all environments are considered."
              }
            },
            "required": ["idapp"],
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string"
              },
              "window": {
                "type": "object",
                "properties": {
                  "last_days": {
                    "type": "integer"
                  },
                  "from": {
                    "type": "string",
                    "description": "ISO timestamp marking the start of the analyzed window."
                  },
                  "to": {
                    "type": "string",
                    "description": "ISO timestamp marking the end of the analyzed window (now)."
                  }
                }
              },
              "totals": {
                "type": "object",
                "properties": {
                  "total_endpoints": {
                    "type": "integer",
                    "description": "Total endpoints in the app, regardless of the 'status' filter."
                  },
                  "enabled_endpoints": {
                    "type": "integer",
                    "description": "Enabled endpoints in the app, regardless of the 'status' filter."
                  },
                  "total_requests_in_window": {
                    "type": "integer",
                    "description": "Total log records for the app in the window, regardless of the 'status' filter."
                  }
                }
              },
              "most_used": {
                "type": "array",
                "description": "Top endpoints by request count in the window, descending.",
                "items": {
                  "type": "object",
                  "properties": {
                    "idendpoint": {
                      "type": "string"
                    },
                    "resource": {
                      "type": "string"
                    },
                    "method": {
                      "type": "string"
                    },
                    "title": {
                      "type": "string"
                    },
                    "enabled": {
                      "type": "boolean"
                    },
                    "requestCount": {
                      "type": "integer"
                    }
                  }
                }
              },
              "unused": {
                "type": "array",
                "description": "Endpoints with zero requests in the window (up to 'top'), sorted alphabetically by resource.",
                "items": {
                  "type": "object",
                  "properties": {
                    "idendpoint": {
                      "type": "string"
                    },
                    "resource": {
                      "type": "string"
                    },
                    "method": {
                      "type": "string"
                    },
                    "title": {
                      "type": "string"
                    },
                    "enabled": {
                      "type": "boolean"
                    },
                    "requestCount": {
                      "type": "integer"
                    }
                  }
                }
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "idapp",
            "value": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
            "internal_hash_row": "",
            "type": 1,
            "_id": "aeus001"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "e6cc85b6-d639-4d26-9e94-b5aff5996ac4",
      "rowkey": 991,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/log/app/endpoints/usage",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "App Endpoint Usage Summary",
      "description": "Returns a usage summary for an application's endpoints: general totals (endpoint count, enabled count, total requests in the window), the top N most-used endpoints in the last N days, and up to N endpoints not used at all in that window. An optional 'status' filter ('enabled' or 'disabled') restricts which endpoints are considered for the most-used/unused lists; when omitted, all endpoints are considered.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "endpoints,usage,summary,most used,unused,idapp",
      "code": "fnGetAppEndpointUsageSummary",
      "cache_time": 0,
      "createdAt": "2026-07-22T00:00:00.000Z",
      "updatedAt": "2026-07-22T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3,
          "level": 0
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "top_error_endpoints",
        "title": "Top Error Endpoints",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns the top N endpoints ranked by error count (status_code >= 400) within a recent time window. Use 'idapp' to restrict to a single application; omit it to rank across all applications. Use 'environment' to restrict to a single environment (dev, qa, prd); omit it to consider all environments.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "last_hours": 24,
          "top": 10
        }
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "last_hours": {
                "type": "integer",
                "minimum": 1,
                "description": "Number of hours to look back from now. Defaults to 24 if not provided."
              },
              "top": {
                "type": "integer",
                "minimum": 1,
                "description": "Max number of endpoints returned in the ranking. Defaults to 10 if not provided."
              },
              "idapp": {
                "type": "string",
                "description": "Restrict the ranking to a single application. If omitted, the ranking is global across all applications."
              },
              "environment": {
                "type": "string",
                "enum": ["dev", "qa", "prd"],
                "description": "Restrict the ranking to a single environment (dev, qa, prd). If omitted, all environments are considered."
              }
            },
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "window": {
                "type": "object",
                "properties": {
                  "last_hours": {
                    "type": "integer"
                  },
                  "from": {
                    "type": "string",
                    "description": "ISO timestamp marking the start of the analyzed window."
                  },
                  "to": {
                    "type": "string",
                    "description": "ISO timestamp marking the end of the analyzed window (now)."
                  }
                }
              },
              "filters": {
                "type": "object",
                "properties": {
                  "idapp": {
                    "type": ["string", "null"]
                  },
                  "environment": {
                    "type": ["string", "null"]
                  }
                }
              },
              "top_error_endpoints": {
                "type": "array",
                "description": "Endpoints ranked by error count in the window, descending.",
                "items": {
                  "type": "object",
                  "properties": {
                    "idendpoint": {
                      "type": "string"
                    },
                    "errorCount": {
                      "type": "integer"
                    },
                    "resource": {
                      "type": "string"
                    },
                    "method": {
                      "type": "string"
                    },
                    "title": {
                      "type": "string"
                    },
                    "idapp": {
                      "type": "string"
                    },
                    "app": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "last_hours",
            "value": "24",
            "internal_hash_row": "",
            "type": 1,
            "_id": "teep001"
          },
          {
            "enabled": true,
            "key": "top",
            "value": "10",
            "internal_hash_row": "",
            "type": 1,
            "_id": "teep002"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "f856c127-0b6f-41d0-85d7-674639eb9def",
      "rowkey": 612,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/log/errors/top",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Top Error Endpoints",
      "description": "Returns the top N endpoints ranked by error count (status_code >= 400) within a recent time window (default: last 24 hours). Optional 'idapp' and 'environment' filters restrict the ranking; when omitted, the ranking is global across all applications and environments.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "endpoints,errors,top,ranking,status_code,last_hours",
      "code": "fnGetTopErrorEndpoints",
      "cache_time": 0,
      "createdAt": "2026-08-01T00:00:00.000Z",
      "updatedAt": "2026-08-01T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3,
          "level": 0
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "top_error_endpoints_by_time",
        "title": "Top Error Endpoints By Time",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns the top N endpoints ranked by error count (status_code >= 400) within a recent time window, same ranking as 'top_error_endpoints', plus a per-endpoint time series ('series') bucketed by hour or minute so callers can see when the errors happened. Use 'idapp' to restrict to a single application; omit it to rank across all applications. Use 'environment' to restrict to a single environment (dev, qa, prd); omit it to consider all environments. Use 'granularity' to choose the bucket size ('hour', the default, or 'minute').",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "last_hours": 24,
          "top": 10,
          "granularity": "hour"
        }
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "last_hours": {
                "type": "integer",
                "minimum": 1,
                "description": "Number of hours to look back from now. Defaults to 24 if not provided."
              },
              "top": {
                "type": "integer",
                "minimum": 1,
                "description": "Max number of endpoints returned in the ranking. Defaults to 10 if not provided."
              },
              "idapp": {
                "type": "string",
                "description": "Restrict the ranking to a single application. If omitted, the ranking is global across all applications."
              },
              "environment": {
                "type": "string",
                "enum": ["dev", "qa", "prd"],
                "description": "Restrict the ranking to a single environment (dev, qa, prd). If omitted, all environments are considered."
              },
              "granularity": {
                "type": "string",
                "enum": ["hour", "minute"],
                "description": "Time bucket size for the 'series' breakdown of each ranked endpoint. Defaults to 'hour' if not provided."
              }
            },
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "window": {
                "type": "object",
                "properties": {
                  "last_hours": {
                    "type": "integer"
                  },
                  "from": {
                    "type": "string",
                    "description": "ISO timestamp marking the start of the analyzed window."
                  },
                  "to": {
                    "type": "string",
                    "description": "ISO timestamp marking the end of the analyzed window (now)."
                  }
                }
              },
              "filters": {
                "type": "object",
                "properties": {
                  "idapp": {
                    "type": ["string", "null"]
                  },
                  "environment": {
                    "type": ["string", "null"]
                  }
                }
              },
              "granularity": {
                "type": "string",
                "enum": ["hour", "minute"],
                "description": "Bucket size used for each endpoint's 'series'."
              },
              "top_error_endpoints": {
                "type": "array",
                "description": "Endpoints ranked by error count in the window, descending, each with its time-bucketed error series.",
                "items": {
                  "type": "object",
                  "properties": {
                    "idendpoint": {
                      "type": "string"
                    },
                    "errorCount": {
                      "type": "integer"
                    },
                    "resource": {
                      "type": "string"
                    },
                    "method": {
                      "type": "string"
                    },
                    "title": {
                      "type": "string"
                    },
                    "idapp": {
                      "type": "string"
                    },
                    "app": {
                      "type": "string"
                    },
                    "series": {
                      "type": "array",
                      "description": "Error counts bucketed by time (hour or minute, per 'granularity'), ascending.",
                      "items": {
                        "type": "object",
                        "properties": {
                          "bucket": {
                            "type": "string",
                            "description": "Start timestamp of the bucket."
                          },
                          "count": {
                            "type": "integer"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "last_hours",
            "value": "24",
            "internal_hash_row": "",
            "type": 1,
            "_id": "teept001"
          },
          {
            "enabled": true,
            "key": "top",
            "value": "10",
            "internal_hash_row": "",
            "type": 1,
            "_id": "teept002"
          },
          {
            "enabled": true,
            "key": "granularity",
            "value": "hour",
            "internal_hash_row": "",
            "type": 1,
            "_id": "teept003"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "a1f4e8b2-9c3d-4b7e-8f2a-6d5c9e3b7a10",
      "rowkey": 613,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/log/errors/top/bytime",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Top Error Endpoints By Time",
      "description": "Returns the top N endpoints ranked by error count (status_code >= 400) within a recent time window (default: last 24 hours), same ranking as '/system/log/errors/top', plus a per-endpoint time series bucketed by hour or minute (default: hour) so callers can see when the errors happened. Optional 'idapp' and 'environment' filters restrict the ranking; when omitted, the ranking is global across all applications and environments.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "endpoints,errors,top,ranking,status_code,last_hours,timeseries,hourly,minute",
      "code": "fnGetTopErrorEndpointsByTime",
      "cache_time": 0,
      "createdAt": "2026-08-01T00:00:00.000Z",
      "updatedAt": "2026-08-01T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "read_endpoint_data",
        "title": "Read Endpoint Details",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns detailed data for a specific endpoint by `idendpoint`. Use the optional 'attributes' array to request only specific fields (e.g. ['idendpoint', 'json_schema', 'code']) and reduce payload size. If 'attributes' is omitted, all fields are returned.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idendpoint": "00000000-0000-0000-0000-000000000002"
        },
        "notes": [
          "Send the endpoint identifier in `idendpoint` exactly as defined in the input schema.",
          "Use this response as a read-before-write step prior to endpoint_upsert changes.",
          "The persisted `ctrl` object may include a per-status logging configuration under `ctrl.log` (`status_info`, `status_success`, `status_redirect`, `status_client_error`, `status_server_error`, each 0-3: 0=Disabled, 1=Basic, 2=Normal, 3=Full). If present it is what EndpointLogger applies for that endpoint at runtime, and if absent the defaults are applied (info/success/redirect=1, client_error=2, server_error=3). To change it, send `ctrl.log` with only the keys you want to modify via 'endpoint_upsert'; to read the effective contract refer to the logging documentation (see `handler_documentation` for JS, or the `src/docs/logging` skill)."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "description": "The unique identifier of the endpoint."
              },
              "attributes": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "description": "Optional: array of fields to return (e.g. ['resource', 'method', 'handler', 'code', 'json_schema'])."
              }
            },
            "additionalProperties": false,
            "required": [
              "idendpoint"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "fi2s5e1bn",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idendpoint": "00000000-0000-0000-0000-000000000002"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "g8d18g0mz",
            "type": 1
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "410321a2-3930-4545-963d-b47f90fdbf02",
      "rowkey": 168,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "GET Endpoint Data",
      "description": "Returns detailed data for a specific endpoint by `idendpoint`, including configuration and runtime-relevant metadata.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "endpoint",
      "code": "fnEndpointGetById",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.112Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "endpoint_upsert",
        "title": "Endpoint UPSERT",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nCreates or updates an endpoint. This is the single tool for creating endpoints of any handler type; there are no handler-specific alternatives.\nOperation mode: omit `idendpoint` for INSERT (the UUID is generated); send a valid `idendpoint` for UPDATE. Before an UPDATE, read the current state with 'read_endpoint_data' and modify it instead of rebuilding it from memory.\nOnly four fields are required: `idapp`, `resource`, `method` and `handler`. Every other field is optional and falls back to a stored default: `enabled`=true, `environment`=\"dev\", `timeout`=30, `exclusive`=false, `access`=2, `title`=\"\", `description`=\"\", `price_by_request`/`price_kb_request`/`price_kb_response`=1, `keywords`=\"\", `code`=\"\", `cache_time`=0. On an INSERT you should still send `code` and `title` explicitly: an endpoint with an empty `code` does nothing.\nWhere the handler payload goes: `handler` decides the meaning of `code` and `custom_data`. JS -> `code` holds the JavaScript source. FUNCTION -> `code` holds the internal function name. SQL and HANA -> `code` holds the statement. MONGODB -> `code` holds the query script and `custom_data` the connection config. FETCH -> `code` holds the target URL. TEXT -> `code` holds the text body and `custom_data` carries `mimeType` and `fileName`. SQL_BULK_I -> `code` holds the destination table name and `custom_data` the bulk config. SOAP -> `code` or `custom_data` hold the SOAP config depending on its shape. Call 'handler_documentation' with the chosen handler before composing payloads for SQL_BULK_I, SOAP, HANA, MONGODB or MCP.\nTwo `custom_data` keys exist only for the SQL family, so ignore them for other handlers. `query_type`: SQL and SQL_BULK_I only; overrides the query type otherwise inferred from the leading verb. `connection_override_allow`: SQL, SQL_BULK_I and HANA; an opt-in list of dotted paths a request body may change through the runtime connection override, and it can only narrow, never widen. The override itself is unrestricted by default, which is intended for multi-tenant endpoints, and the key that carries it is `connection` on SQL but `config` on SQL_BULK_I and HANA. For the full shape of each handler's connection config, call 'handler_documentation' with that handler.\nAfter writing, verify the persisted structure with 'read_endpoint_data' and test the endpoint with 'execute_endpoint_test'.\nRecommendation: when creating or updating an endpoint, also define a `json_schema` (so MCP publishes a usable input schema and agents can send parameters) and a `data_test`, the saved request the endpoint editor's Tester replays. A `data_test` is NOT the raw request body: the example JSON body goes in `data_test.body.json.code` with `data_test.body.selection` = 0, query params go in `data_test.query` and headers in `data_test.headers` as rows of {enabled, key, value}. Minimal example: `{\"body\":{\"selection\":0,\"json\":{\"code\":{\"campo\":\"valor\"}}}}`. Sending only the raw body at the `data_test` root stores it where the Tester cannot read it, and it is normalized on save with a warning in the response. Call 'validate_json_schema_for_mcp' before publishing any JSON Schema.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Creates or overwrites an endpoint definition and publishes it at its resource path. An UPDATE replaces the live behavior of an endpoint that other systems may already be calling; the previous version is recoverable through 'endpoint_change_history' and 'endpoint_restore_version'.",
        "safe_alternative": "Call 'read_endpoint_data' first on an UPDATE to modify the current structure, and 'app_endpoints_catalog' to confirm the resource path is not already taken.",
        "outputSchema": {
          "type": "object",
          "additionalProperties": true
        }
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "Endpoint identifier. Omit for INSERT; provide a valid UUID for UPDATE."
              },
              "enabled": {
                "type": "boolean",
                "default": true,
                "description": "Whether the endpoint is enabled."
              },
              "idapp": {
                "type": "string",
                "format": "uuid",
                "description": "UUID of the application that owns the endpoint."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "default": "dev",
                "description": "Target environment where the endpoint will be available."
              },
              "timeout": {
                "type": "integer",
                "minimum": 0,
                "default": 30,
                "description": "Maximum execution time in seconds."
              },
              "exclusive": {
                "type": "boolean",
                "default": false,
                "description": "When true, the endpoint accepts one execution at a time from ANY origin: a scheduled interval task, 'run_interval_task_now', the GUI Tester, 'execute_endpoint_test' or a direct HTTP client. A concurrent call is rejected with 409 and reason `ENDPOINT_LOCKED` while the first execution holds the lease (endpoint `timeout` + 30 s). Leave it false (default) unless overlapping executions would corrupt state; false costs nothing because the lock module is never reached."
              },
              "resource": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300,
                "description": "HTTP resource path, for example `/users/search`."
              },
              "method": {
                "type": "string",
                "enum": [
                  "GET",
                  "POST",
                  "PUT",
                  "PATCH",
                  "DELETE",
                  "OPTIONS",
                  "HEAD",
                  "QUERY"
                ],
                "description": "HTTP method exposed by the endpoint."
              },
              "handler": {
                "type": "string",
                "enum": [
                  "FUNCTION",
                  "JS",
                  "SQL",
                  "SQL_BULK_I",
                  "FETCH",
                  "SOAP",
                  "HANA",
                  "MONGODB",
                  "TEXT",
                  "MCP",
                  "NA"
                ],
                "minLength": 1,
                "maxLength": 15,
                "description": "Endpoint handler type. The selected handler defines the required shape of `code` and related fields."
              },
              "access": {
                "type": "integer",
                "enum": [
                  0,
                  1,
                  2,
                  3,
                  4
                ],
                "default": 2,
                "description": "Access level: 0=Public (no auth), 1=Basic Auth, 2=Bearer Token (recommended default), 3=Basic+Token, 4=Local only."
              },
              "title": {
                "type": "string",
                "maxLength": 200,
                "default": "",
                "description": "Short human-readable title for the endpoint."
              },
              "description": {
                "type": "string",
                "default": "",
                "description": "Detailed purpose or behavior description."
              },
              "price_by_request": {
                "type": "integer",
                "minimum": 0,
                "default": 1,
                "description": "Cost per request in millicents."
              },
              "price_kb_request": {
                "type": "integer",
                "minimum": 0,
                "default": 1,
                "description": "Cost per request KB in millicents."
              },
              "price_kb_response": {
                "type": "integer",
                "minimum": 0,
                "default": 1,
                "description": "Cost per response KB in millicents."
              },
              "keywords": {
                "type": "string",
                "default": "",
                "description": "Keywords used for search or classification."
              },
              "ctrl": {
                "$ref": "#/$defs/jsonValue",
                "description": "Additional endpoint controls.\nSupported `ctrl` keys:\n- `users`: per-endpoint allowlist of internal users (array of `iduser`; usernames are also accepted for legacy data). An empty array or an omitted key means no per-user restriction. When the array is non-empty, a request from an internal user whose `iduser`/`username` is not listed is denied even if their `ctrl.env` grants the resource; `as_admin` bypasses the allowlist.\n- `authenticated`: when true, any valid authenticated session may call the endpoint without a granular `ctrl.env` resource permission. Used by documentation, discovery, GUI bootstrap and self-service endpoints.\n- `admin`: documentation/UI marker only (shows the \"Admin only\" badge). It does NOT enforce access at runtime.\n- `log`: per-status logging levels, stored as `endpoint.ctrl.log.status_*`. This is where the per-status log verbosity of the endpoint is configured and persisted.\n  - `log` shape: `{\"status_info\": 1, \"status_success\": 1, \"status_redirect\": 1, \"status_client_error\": 2, \"status_server_error\": 3}`.\n  - Level values (each key): 0=Disabled, 1=Basic, 2=Normal, 3=Full. Semantics match the `log_level` values used by `execute_endpoint_test` and by `logs_list` / `get_log_level_for_status`.\n  - Defaults when the key (or the whole `log`) is omitted: info/success/redirect=1, client_error=2, server_error=3. You only need to send the keys you want to change; the rest keep their stored value (or the runtime default on a fresh INSERT).\n  - At runtime the EndpointLogger reads `endpoint.ctrl.log` (via the persisted `ctrl` column) to decide how much data to capture for each response status class. See the logging skill documentation (docs/logging) for the full contract and how `status_info`/`status_success`/`status_redirect`/`status_client_error`/`status_server_error` map to response status codes."
              },
              "code": {
                "type": "string",
                "default": "",
                "description": "Handler payload. Convention depends on `handler`: JS => server-side JavaScript source and it must assign `$_RETURN_DATA_` instead of using `return`. The success status can be changed by assigning an integer between 200 and 399 to `$_RETURN_STATUS_` (defaults to 200; 4xx/5xx must go through `$_EXCEPTION_`; 204 and 304 send no body); FUNCTION => internal function name such as `fnMyFunction`; FETCH => target URL string; TEXT => raw text content while MIME metadata lives in `custom_data.mimeType`. This handler can be used to expose text with a mimetype, but also for other types of files like a PDF converted to base64 or other files up to 1Mega. Optionally, add `custom_data.fileName` if it requires to be downloadable; SQL => SQL query string while connection settings live in `custom_data`; SQL_BULK_I/SOAP/HANA/MONGODB/MCP => handler-specific configuration payload. Messaging bots are not endpoints: to create or modify a bot call `get_bot_skill` and use `upsert_bot`. You can also pass an AppVar placeholder string such as `\"$_MY_VAR\"`; it will be resolved at runtime to the effective application variable value."
              },
              "cors": {
                "$ref": "#/$defs/jsonValue",
                "description": "CORS configuration for this endpoint. Omit it (or send {}) to use the deployment-wide default policy. To restrict cross-origin access, send an array of allowed origins (e.g. [\"https://app.example.com\"]) or an object like {\"origin\": [\"https://app.example.com\"], \"credentials\": true, \"allowedHeaders\": [\"Content-Type\", \"Authorization\"], \"methods\": [\"GET\", \"POST\"], \"maxAge\": 600}. Origins listed are the only ones allowed to call this endpoint from a browser; requests from any other Origin are denied (no Access-Control-Allow-Origin header). Set \"origin\": \"*\" to allow any origin without credentials.",
                "title": "CORS"
              },
              "cache_time": {
                "type": "integer",
                "minimum": 0,
                "default": 0,
                "description": "Cache lifetime in seconds. Zero disables caching."
              },
              "mcp": {
                "$ref": "#/$defs/jsonValue",
                "description": "MCP exposure configuration."
              },
              "json_schema": {
                "$ref": "#/$defs/jsonValue",
                "description": "JSON Schema associated with the endpoint request/response."
              },
              "custom_data": {
                "$ref": "#/$defs/jsonValue",
                "description": "Handler-specific auxiliary data. Common examples: SQL connection settings, or TEXT `mimeType` and optional `fileName`. For handlers with runtime-specific payloads, confirm the expected `custom_data` shape with `handler_documentation` before saving. You can pass AppVar placeholder strings such as `\"$_MY_VAR\"` in fields that accept string values; placeholders are resolved at runtime."
              },
              "headers_test": {
                "$ref": "#/$defs/jsonValue",
                "description": "Flat object of saved test headers, shaped {\"Header-Name\": \"value\"}. `execute_endpoint_test` sends them as request headers, merged with the enabled rows of `data_test.headers`."
              },
              "data_test": {
                "description": "Saved request for the editor Tester. NOT the raw body: the example JSON body goes in `body.json.code` with `body.selection` = 0.",
                "anyOf": [
                  {
                    "type": "object",
                    "additionalProperties": true,
                    "description": "Canonical shape read and written by the editor Tester. Every key is optional. Minimal example: {\"body\":{\"selection\":0,\"json\":{\"code\":{\"campo\":\"valor\"}}}}",
                    "properties": {
                      "query": {
                        "type": "array",
                        "description": "Query params as {enabled, key, value, type?} rows. Only rows with enabled = true and a non-empty key are sent.",
                        "items": {
                          "type": "object",
                          "additionalProperties": true,
                          "properties": {
                            "enabled": { "type": "boolean", "description": "Only rows with enabled = true are sent." },
                            "key": { "type": "string", "description": "Parameter or header name." },
                            "value": { "description": "Value sent for that name." },
                            "type": { "type": "integer", "description": "1=Text (default). In form rows, 3=File." }
                          }
                        }
                      },
                      "headers": {
                        "type": "array",
                        "description": "Request headers as {enabled, key, value, type?} rows. Only rows with enabled = true and a non-empty key are sent.",
                        "items": {
                          "type": "object",
                          "additionalProperties": true,
                          "properties": {
                            "enabled": { "type": "boolean", "description": "Only rows with enabled = true are sent." },
                            "key": { "type": "string", "description": "Header name." },
                            "value": { "description": "Header value." },
                            "type": { "type": "integer", "description": "1=Text (default)." }
                          }
                        }
                      },
                      "auth": {
                        "type": "object",
                        "additionalProperties": true,
                        "description": "Saved auth for the Tester. selection: 0=None, 1=Basic, 2=Bearer.",
                        "properties": {
                          "selection": { "type": "integer", "enum": [0, 1, 2], "description": "0=None, 1=Basic, 2=Bearer." },
                          "basic": { "type": "object", "additionalProperties": true, "description": "Basic credentials, used when selection = 1." },
                          "bearer": { "type": "object", "additionalProperties": true, "description": "Bearer token, used when selection = 2." }
                        }
                      },
                      "body": {
                        "type": "object",
                        "additionalProperties": true,
                        "description": "Body configuration. selection: 0=JSON, 1=XML, 2=Text, 3=Form-Data, 4=Form-UrlEncoded.",
                        "properties": {
                          "selection": { "type": "integer", "enum": [0, 1, 2, 3, 4], "description": "0=JSON, 1=XML, 2=Text, 3=Form-Data, 4=Form-UrlEncoded." },
                          "json": {
                            "type": "object",
                            "additionalProperties": true,
                            "description": "JSON body.",
                            "properties": {
                              "code": { "description": "The example request body: a JSON object/array, or a string containing JSON. The payload goes here, never at the data_test root." }
                            }
                          },
                          "xml": {
                            "type": "object",
                            "additionalProperties": true,
                            "description": "XML body.",
                            "properties": { "code": { "type": "string", "description": "The XML example body." } }
                          },
                          "text": {
                            "type": "object",
                            "additionalProperties": true,
                            "description": "Plain text body.",
                            "properties": { "value": { "type": "string", "description": "The text example body." } }
                          },
                          "form": {
                            "type": "array",
                            "description": "Form-Data rows, same shape as query. type 3 = File.",
                            "items": {
                              "type": "object",
                              "additionalProperties": true,
                              "properties": {
                                "enabled": { "type": "boolean", "description": "Only rows with enabled = true are sent." },
                                "key": { "type": "string", "description": "Form field name." },
                                "value": { "description": "Field value." },
                                "type": { "type": "integer", "description": "1=Text, 3=File." }
                              }
                            }
                          },
                          "urlencoded": {
                            "type": "array",
                            "description": "Form-UrlEncoded rows, same shape as query.",
                            "items": {
                              "type": "object",
                              "additionalProperties": true,
                              "properties": {
                                "enabled": { "type": "boolean", "description": "Only rows with enabled = true are sent." },
                                "key": { "type": "string", "description": "Field name." },
                                "value": { "description": "Field value." },
                                "type": { "type": "integer", "description": "1=Text." }
                              }
                            }
                          }
                        }
                      },
                      "last_response": {
                        "type": "object",
                        "additionalProperties": true,
                        "description": "Optional. Last response the editor captured after running the test (truncated to 1000 chars); doc_generator reuses it as the response example."
                      }
                    }
                  },
                  { "type": "array" },
                  { "type": "string" },
                  { "type": "null" }
                ]
              }
            },
            "additionalProperties": false,
            "title": "Endpoint",
            "required": [
              "idapp",
              "resource",
              "method",
              "handler"
            ],
            "allOf": [
              {
                "if": {
                  "properties": {
                    "handler": {
                      "const": "FUNCTION"
                    }
                  },
                  "required": [
                    "handler"
                  ]
                },
                "then": {
                  "properties": {
                    "code": {
                      "type": "string",
                      "minLength": 1
                    }
                  },
                  "required": [
                    "code"
                  ]
                }
              }
            ],
            "$defs": {
              "jsonValue": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "string"
                  },
                  {
                    "type": "number"
                  },
                  {
                    "type": "integer"
                  },
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "d8xh0y1o4",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "<idapp-uuid>",
              "environment": "prd",
              "resource": "/my-endpoint",
              "method": "GET",
              "handler": "JS",
              "access": 0,
              "title": "My Endpoint",
              "description": "What this endpoint does",
              "timeout": 30,
              "cache_time": 0,
              "code": "$_RETURN_DATA_ = { result: 'ok', ts: new Date().toISOString() };"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "x3xaw5ltr",
            "type": 1
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "410321a2-3930-4545-963d-b47f90fdbf01",
      "rowkey": 106,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Endpoint UPSERT",
      "description": "Creates or updates the parameters of an endpoint according to the selected handler.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnEndpointUpsert",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.112Z"
    },
    {
      "ctrl": {
        "users": [],
        "log": {}
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "list_function_names",
        "title": "List Function Names",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns function names available for one application and environment. Required query fields: `environment` and `appName`.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "FunctionNamesRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "environment",
              "appName"
            ],
            "properties": {
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Environment where functions will be resolved."
              },
              "appName": {
                "type": "string",
                "minLength": 1,
                "maxLength": 100,
                "description": "Application name whose registered functions should be listed."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "array",
            "items": {
              "type": "string"
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "environment",
            "value": "prd",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          },
          {
            "enabled": true,
            "key": "appName",
            "value": "system",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "13f94d7d-6612-4c30-8202-286cbbe3da3e",
      "rowkey": 534,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/function_names",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "Returns function names available for one application and environment.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnFunctionNames",
      "cache_time": 999,
      "createdAt": "2025-11-21T22:04:52.725Z",
      "updatedAt": "2025-11-22T00:11:42.108Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "app_vars_catalog",
        "title": "List Application Variable Catalog (Lightweight)",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns a lightweight list of AppVar names, types, environments and notes for one app — variable values are excluded unless 'include_values: true' is set. Use this to discover which variables exist before reading or updating them. For the full variable data including values use 'app_vars'. To resolve the effective runtime value of a specific variable use 'appvars_effective_resolve'.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idapp": "00000000-0000-0000-0000-000000000001",
          "environment": "prd",
          "include_values": false
        },
        "notes": [
          "Prefer this over `app_vars` for discovery workflows because it avoids returning variable values unless explicitly requested."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string",
                "description": "UUID of the application whose variables you want to list. Obtain it from 'apps_catalog'."
              },
              "environment": {
                "type": "string",
                "description": "Target environment: dev, qa or prd."
              },
              "include_values": {
                "type": "boolean",
                "description": "When true, the stored values are included in the response."
              },
              "limit": {
                "type": "integer",
                "minimum": 1,
                "description": "Maximum number of variables to return. Omit to return them all; when you send it, the response is truncated silently, so page with `offset` before concluding a variable does not exist."
              },
              "offset": {
                "type": "integer",
                "minimum": 0,
                "description": "Number of variables to skip before returning results. Use it together with `limit` to page through the catalog."
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "c7z1y4l0n",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "00000000-0000-0000-0000-000000000001",
              "include_values": false
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "2f8d3d77-d6fa-4de7-8623-4e1cf5e5a103",
      "rowkey": 735,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/app/vars/catalog",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get Application Variable Catalog",
      "description": "Returns a lightweight catalog of application variables for one app. Values are excluded unless explicitly requested.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "app,var,catalog,lightweight",
      "code": "fnGetAppVarsCatalogByIdApp",
      "cache_time": 0,
      "createdAt": "2026-04-06T01:25:00.000Z",
      "updatedAt": "2026-04-06T01:25:00.000Z"
    },
    {
      "ctrl": {
        "admin": true
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "apiclient_change_password",
        "title": "Change API Client Password",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution.\nChanges the password of an external API client. Requires username, oldPassword, and newPassword. The new password must meet security requirements and differ from the old one.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Updates the password hash in the database. The client must use the new password on next login.",
        "safe_alternative": "Call 'list_api_clients' first to confirm the client exists and is active."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "ApiClientChangePasswordRequest",
            "type": "object",
            "required": [
              "username",
              "oldPassword",
              "newPassword"
            ],
            "additionalProperties": false,
            "properties": {
              "username": { "type": "string", "description": "Username of the external API client whose password will change (required)." },
              "oldPassword": { "type": "string", "description": "Current password (required)." },
              "newPassword": { "type": "string", "minLength": 8, "description": "New password (required). Must meet security requirements and differ from the old one." }
            }
          }
        },
        "out": { "enabled": false }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "ed1c2a5c-69dd-44bb-bbef-fd90b66d6f5f",
      "rowkey": 341,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/apiclient/changepassword",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Change API Client Password",
      "description": "Change API client password with validation of the old password.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnUpdateAPIClientPassword",
      "cache_time": 0,
      "createdAt": "2025-11-30T04:19:03.270Z",
      "updatedAt": "2025-12-03T16:27:48.432Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "endpoint_change_history",
        "title": "Endpoint Change History",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns the ordered change history (backup list) of an endpoint. Use 'lightweight: true' (recommended for agents) to get only idbackup, hash, and createdAt without the heavy full-snapshot 'data' field. Use 'lightweight: false' to retrieve the full snapshot data inline. To rollback to a specific version, copy the 'idbackup' value and call 'endpoint_restore_version'.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idendpoint": "00000000-0000-0000-0000-000000000002"
        },
        "notes": [
          "Entries are typically ordered by newest-first unless the backend configuration defines otherwise.",
          "History rows are snapshots for inspection; restoring a version still requires an explicit write operation."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "minLength": 1,
                "description": "Endpoint identifier whose backup history should be returned.",
                "example": "cfdf4ac3-bd98-463e-ae57-d331193ed416"
              },
              "lightweight": {
                "type": "boolean",
                "default": true,
                "description": "If true (recommended), returns only idbackup, hash and createdAt without the heavy full-snapshot data field."
              }
            },
            "required": [
              "idendpoint"
            ],
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "idendpoint",
            "value": "cfdf4ac3-bd98-463e-ae57-d331193ed416",
            "internal_hash_row": "",
            "type": 1,
            "_id": "revv5ds96"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idendpoint": "00000000-0000-0000-0000-000000000002"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "",
            "type": 1,
            "_id": "0pq1ds56t"
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "cfdf4ac3-bd98-463e-ae57-d331193ed416",
      "rowkey": 689,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/backup",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Endpoint Change History",
      "description": "Returns the ordered change history of an endpoint, useful for audits and rollback analysis.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetEndpointBackupByIdEndpoint",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.112Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "a0130d77-b779-4dea-a87f-6841520ffade",
      "rowkey": 939,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/websocket/server",
      "method": "WS",
      "handler": "NA",
      "access": 0,
      "title": "",
      "description": "Send events from server",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.111Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "available_functions_modules",
        "title": "List Available JS Functions and Modules",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns the list of built-in functions and helper modules available in scope for endpoints using the JS handler. Call this before creating or editing a JS endpoint to discover what functions (e.g. uFetch, uFetchAutoEnv) are available without importing them.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {},
        "exampleResponse": {
          "$_RETURN_DATA_": {
            "description": "Assign endpoint output payload in JS handlers."
          },
          "$_EXCEPTION_": {
            "description": "Raise controlled errors with status and details from JS handlers."
          }
        },
        "notes": [
          "Useful to validate allowed imports/helpers before publishing JS endpoints.",
          "Expect metadata and examples rather than a rigid contract: helper globals, module names, and short usage notes may all appear in the response.",
          "For deeper JS runtime rules and examples, also consult the JS handler documentation via `handler_documentation` with `handler=JS`."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "6ufqp2ww4",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "{\n  \"$_CUSTOM_HEADERS_\": {\n    \"fn\": {},\n    \"description\": \"Custom headers to send in the reply.\",\n    \"web\": \"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map\",\n    \"return\": \"Map object with custom headers\",\n    \"example\": \"\\n$_CUSTOM_HEADERS_.set(\\\"Content-Type\\\", \\\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\\\");\\n$_CUSTOM_HEADERS_.set(\\n  \\\"Content-Disposition\\\",\\n  'attachment; filename=\\\"file.xlsx\\\"',\\n);\\n      \"\n  },\n  \"$_EXCEPTION_\": {\n    \"description\": \"Interrupts the program flow and throws an exception with a specific message and status code.\",\n    \"web\": \"https://github.com/rdsslab/libOpenFusionAPI\",\n    \"params\": [\n      {\n        \"name\": \"message\",\n        \"description\": \"The error message to display.\",\n        \"required\": true,\n        \"type\": \"string\",\n        \"default\": \"\"\n      },\n      {\n        \"name\": \"data\",\n        \"description\": \"Additional context data for the error.\",\n        \"required\": false,\n  ",
          "sizeKBResponse": "16.79"
        }
      },
      "idendpoint": "3d3de358-681d-4b61-98dc-c1663db0c02c",
      "rowkey": 293,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/handler/js/functions",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "List JS Functions",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "js,functions,handler",
      "code": "fnListFnVarsHandlerJS",
      "cache_time": 60,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.113Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "upsert_sql_endpoint_handler",
        "title": "UPSERT SQL Endpoint",
        "description": "Thin wrapper over 'endpoint_upsert' that only renames fields (`code` verbatim, `method` upper-cased) and forces handler=SQL. It is intentionally NOT exposed as an MCP tool: it adds no capability over 'endpoint_upsert', it hides where the data really lands in the endpoint model, and it costs an extra internal request. Agents must call 'endpoint_upsert' with handler=SQL directly. The HTTP endpoint stays enabled for existing clients.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "May create, update, delete, restore, migrate, or invalidate application resources.",
        "safe_alternative": "Use a read-only catalog/search/status tool first to verify target ids and scope.",
        "notes": [
          "Retired from MCP on 2026-08-08: redundant with 'endpoint_upsert'.",
          "Field mapping this wrapper applied, for reference: `code` verbatim, `method` upper-cased.",
          "See the per-handler mapping table in the 'endpoint_upsert' description, or call 'handler_documentation' with handler=SQL."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid"
              },
              "enabled": {
                "type": "boolean"
              },
              "idapp": {
                "type": "string",
                "format": "uuid"
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ]
              },
              "timeout": {
                "type": "integer",
                "minimum": 0
              },
              "resource": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300
              },
              "method": {
                "type": "string",
                "enum": [
                  "GET",
                  "POST",
                  "PUT",
                  "PATCH",
                  "DELETE",
                  "OPTIONS",
                  "HEAD",
                  "QUERY"
                ],
                "default": "POST"
              },
              "access": {
                "type": "integer",
                "enum": [
                  0,
                  1,
                  2,
                  3,
                  4
                ]
              },
              "title": {
                "type": "string",
                "maxLength": 200
              },
              "description": {
                "type": "string"
              },
              "price_by_request": {
                "type": "integer",
                "minimum": 0
              },
              "price_kb_request": {
                "type": "integer",
                "minimum": 0
              },
              "price_kb_response": {
                "type": "integer",
                "minimum": 0
              },
              "keywords": {
                "type": "string"
              },
              "ctrl": {
                "$ref": "#/$defs/jsonValue"
              },
              "code": {
                "type": "string"
              },
              "cors": {
                "$ref": "#/$defs/jsonValue"
              },
              "cache_time": {
                "type": "integer",
                "minimum": 0
              },
              "mcp": {
                "$ref": "#/$defs/jsonValue"
              },
              "json_schema": {
                "$ref": "#/$defs/jsonValue"
              },
              "custom_data": {
                "$ref": "#/$defs/jsonValue",
                "description": "Not read by any agent: this tool is retired from MCP (mcp.enabled is false), so the description below is kept for maintainers only. Agents reach SQL endpoints through 'endpoint_upsert' with handler=SQL, where `custom_data` is the SQL connection settings object: `database`, `username`, `password` and `options` (`host`, `port`, `dialect` one of 'mssql', 'postgres', 'mysql', 'mariadb' or 'sqlite', plus optional `dialectOptions` and `ssl`). Optional keys `query_type` and `connection_override_allow` are documented in the SQL AI_SKILL.md, which is what 'get_handler_skill' serves."
              },
              "headers_test": {
                "$ref": "#/$defs/jsonValue"
              },
              "data_test": {
                "$ref": "#/$defs/jsonValue"
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp",
              "environment",
              "timeout",
              "resource",
              "access",
              "title",
              "description",
              "price_by_request",
              "price_kb_request",
              "price_kb_response",
              "keywords",
              "code",
              "cache_time"
            ],
            "$defs": {
              "jsonValue": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "string"
                  },
                  {
                    "type": "number"
                  },
                  {
                    "type": "integer"
                  },
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "k6wkj9wea",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "8bb911ac-374c-41c9-b93f-21d037abf330",
      "rowkey": 870,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/sql",
      "method": "POST",
      "handler": "JS",
      "access": 3,
      "title": "UPSERT SQL Handler Endpoint",
      "description": "Create or modify in OpenFusion API an endpoint that executes SQL statements (CRUD) on SQL databases supported by Sequelize. Supports HTTP methods GET, POST, PUT, PATCH, DELETE, OPTIONS, and HEAD for the created endpoint. [Not exposed via MCP: redundant with endpoint_upsert. Agents must use endpoint_upsert directly.]",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "sql,endpoint",
      "code": "const uF = uFetchAutoEnv.auto('/api/system/api/endpoint/auto', true);\nconst auth = request?.headers?.authorization || request?.headers?.Authorization || '';\nconst body = request.body || {};\nconst method = String(body.method || 'POST').toUpperCase();\nconst data = { ...body, handler: 'SQL', method };\n\nconst req1  = await uF.post({ data, headers: auth ? { authorization: auth } : undefined });\nconst resp = await req1.json();\n$_RETURN_DATA_ = resp;",
      "cache_time": 0,
      "createdAt": "2026-03-17T16:03:50.532Z",
      "updatedAt": "2026-03-17T16:03:50.532Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "upsert_interval_task",
        "title": "Upsert Interval Task",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nSchedules an EXISTING endpoint to run unattended. The task holds no code of its own: the logic stays in the endpoint, which remains callable by hand. Call 'get_interval_task_skill' first if you have not scheduled a task before.\nScheduling: `schedule_mode` is `interval` (every `interval` seconds, the default) or `cron` (a 5 or 6 field expression in `cron`, interpreted in `timezone`). Either mode can be narrowed to an execution window with `window_start`, `window_end` and `window_days`, and bounded in time with `datestart` and `dateend`.\nOperation mode: omit `idtask` for INSERT (a UUID is generated and returned for the new task); send an existing `idtask` for UPDATE. An UPDATE is a PARTIAL merge over the stored row: fields you do not send keep their current value, an explicit null clears the field, and `params` is the one field replaced whole rather than merged key by key. An `idtask` that does not exist is rejected with 404 instead of creating a task with that id.Mutual exclusion: tasks that share an `exclusive_group` never run at the same time (even with different `idtask`); `exclusive_policy` decides whether the blocked cycle is skipped (`skip`, the default) or retried in 30 s (`wait`). Separately, an endpoint with `exclusive: true` rejects any concurrent call with 409 `ENDPOINT_LOCKED`, including the call made by this task. A forced run on a busy group answers 409 `TASK_GROUP_LOCKED`.\nIMPORTANT: `enabled` defaults to false, so a task created without `enabled: true` is stored but never runs. That is the recommended way to create one: send `enabled: true` together with a LONG `interval`, so the task is live but will not fire on its own while you verify it, force one execution with 'run_interval_task_now', check the outcome with 'get_interval_task_runs', and only then set the real `interval` or `cron`. Do NOT create it disabled and then try to force it: that combination cannot execute, because the scheduler only picks up tasks with `enabled: true`.\nWarnings: on success the response may carry a `warnings` array with non-blocking observations — currently an `exec_time_limit` that disagrees with the endpoint's own timeout, where the endpoint's timeout is the one that actually aborts the run. The write succeeded either way, so read `warnings` and surface it instead of treating it as an error.\nErrors: 400 with `code: \"MISSING_IDENDPOINT\"` when creating without `idendpoint`; 400 `cron is required when schedule_mode is 'cron'` when the expression is missing, and 400 `Invalid cron expression: <reason>` when it does not parse; 404 with `code: \"INTERVAL_TASK_NOT_FOUND\"` when the `idtask` does not exist. Response: `{result, created}`, where `created` is true only on INSERT.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "destructive": false,
        "side_effects": "Creates or reschedules a recurring execution: the target endpoint will start running unattended on the configured schedule until the task is disabled (`enabled: false`), suspended by the scheduler (`disabled_by = 'system'`) or deleted. Changing the schedule recomputes the next execution immediately.",
        "safe_alternative": "Call 'list_interval_tasks' first to see the tasks already scheduled for the application and avoid duplicating one.",
        "exampleRequest": {
          "idendpoint": "b1c2d3e4-f5a6-7890-abcd-ef1234567894",
          "schedule_mode": "cron",
          "cron": "0 7 * * 1-5",
          "timezone": "America/Guayaquil",
          "params": {
            "data": { "mode": "daily" },
            "headers": { "x-source": "scheduler" }
          },
          "exec_time_limit": 120,
          "note": "Daily sales summary, weekdays at 07:00",
          "enabled": false
        },
        "notes": [
          "Recommended workflow: resolve the endpoint with 'app_endpoints_catalog', review the existing schedules with 'list_interval_tasks', create the task enabled but with a long `interval` so it does not fire on its own, force one run with 'run_interval_task_now', verify it with 'get_interval_task_runs', and finally send the real `interval` (or `cron`).",
          "To stop a task without losing its configuration send `{idtask, enabled: false}`; reserve 'delete_interval_task' for schedules that are no longer needed at all.",
          "The scheduler SUSPENDS (does not disable) a task after `max_failed_attempts` consecutive failures: `enabled` stays as you left it and `disabled_by` becomes 'system'. Sending `enabled: true` clears the suspension and the counter and lets it run again; so does 'reset_interval_task_attempts'.",
          "Nothing about `idkey` is validated at save time: a wrong or disabled key surfaces only as a failed run recorded by 'get_interval_task_runs'."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "IntervalTaskUpsertRequest",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "idtask": {
                "type": "string",
                "format": "uuid",
                "description": "Task id. Omit for INSERT (a UUID is generated and returned); send it to UPDATE an existing task. Obtain it from 'list_interval_tasks'."
              },
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "UUID of the endpoint this task executes on every tick. Mandatory on INSERT (rejected with 400 when `idtask` is omitted and this is missing); optional on UPDATE, where omitting it keeps the current endpoint. Obtain it from 'app_endpoints_catalog' or 'search_endpoints'."
              },
              "iduser": {
                "type": "integer",
                "description": "Optional id of the user the execution is attributed to."
              },
              "enabled": {
                "type": "boolean",
                "default": false,
                "description": "Whether the scheduler runs this task. Defaults to false on INSERT, so send true explicitly if the task must start running. Send false to pause a task without losing its configuration."
              },
              "interval": {
                "type": "integer",
                "minimum": 1,
                "default": 300,
                "x-ui-visible-when": {
                  "schedule_mode": "interval"
                },
                "description": "Seconds between executions when schedule_mode is 'interval' (default: 300). In 'cron' mode the schedule comes from `cron` and this value is ignored except as the base of the retry backoff."
              },
              "datestart": {
                "type": "string",
                "format": "date-time",
                "description": "Moment the task becomes eligible to run. Defaults to the creation timestamp; send null for no start bound."
              },
              "dateend": {
                "type": "string",
                "format": "date-time",
                "description": "Optional moment after which the task stops running. Omit for no end date; send null on an UPDATE to clear an existing one."
              },
              "exec_time_limit": {
                "type": "integer",
                "minimum": 1,
                "default": 30,
                "description": "Maximum seconds one execution may take. The request is aborted when it is exceeded and the run is recorded with status 4 (timeout). Raise it for endpoints that process batches."
              },
              "params": {
                "type": "object",
                "additionalProperties": true,
                "description": "Payload passed to the endpoint on every execution. Preferred shape: {\"data\": {...}, \"headers\": {...}} — `data` travels as query string on GET/HEAD/DELETE and as JSON body on POST/PUT/PATCH, and `headers` adds extra request headers. Sending only {\"headers\": {...}} is valid: the headers are applied and no payload is sent. An object with neither a `data` nor a `headers` key is sent whole as `data`, which is the legacy shape kept for tasks already configured that way. On an UPDATE this field is replaced whole, not merged key by key."
              },
              "allow_concurrent": {
                "type": "boolean",
                "default": false,
                "description": "When false (default) the task is skipped while a previous execution is still running. Set true only if overlapping runs are safe."
              },
              "exclusive_group": {
                "type": "string",
                "maxLength": 128,
                "description": "Optional mutual-exclusion group. Tasks sharing this value never run at the same time, even though they have different `idtask`. Use it when two schedules must not overlap because they touch the same downstream system (for example a long sync and an immediate cleanup). Omit it or send null to remove the task from the group. Ignored when `allow_concurrent` is true. A forced run on a busy group answers 409 `TASK_GROUP_LOCKED`."
              },
              "exclusive_policy": {
                "type": "string",
                "enum": [
                  "skip",
                  "wait"
                ],
                "default": "skip",
                "description": "What to do when another task of the same `exclusive_group` is running: `skip` (default) does not start this cycle and waits for the next natural occurrence; `wait` reschedules `next_run` to now + 30 seconds and retries. Only meaningful with `exclusive_group` and `allow_concurrent: false`."
              },
              "idkey": {
                "type": "integer",
                "description": "Id of the ApiKey sent as Bearer token. Required for endpoints with access > 0 outside the `system` app, and the key must belong to the SAME application as the endpoint and be enabled and within its validity dates; system endpoints use the internal token automatically. Nothing is validated at save time: a wrong key surfaces as a failed run with 'Missing credentials' or a 401. Obtain the id from 'list_api_keys'."
              },
              "schedule_mode": {
                "type": "string",
                "enum": [
                  "interval",
                  "cron"
                ],
                "default": "interval",
                "description": "`interval` repeats every `interval` seconds; `cron` follows the `cron` expression."
              },
              "cron": {
                "type": "string",
                "x-ui-visible-when": {
                  "schedule_mode": "cron"
                },
                "description": "Cron expression (5 or 6 fields) used when schedule_mode is 'cron'. Rejected at save time if missing or invalid."
              },
              "timezone": {
                "type": "string",
                "description": "IANA timezone (e.g. 'America/Guayaquil') applied to the cron expression and the execution window. Defaults to the server timezone. An invalid IANA name is rejected at save time ONLY with `schedule_mode: 'cron'`, which is the only mode where the timezone is read at all; with `schedule_mode: 'interval'` the field is stored unchecked and ignored, so a typo there is silent."
              },
              "window_start": {
                "type": "string",
                "pattern": "^([01][0-9]|2[0-3]):[0-5][0-9]$",
                "description": "Start of the execution window as 'HH:MM' in 24-hour form. Outside the window the task is rescheduled to the next opening instead of run."
              },
              "window_end": {
                "type": "string",
                "pattern": "^([01][0-9]|2[0-3]):[0-5][0-9]$",
                "description": "End of the execution window as 'HH:MM' in 24-hour form. A start greater than the end spans midnight; a start equal to the end means no restriction."
              },
              "window_days": {
                "type": "string",
                "pattern": "^[1-7](,[1-7])*$",
                "description": "Allowed weekdays, comma separated, 1=Monday to 7=Sunday (e.g. '1,2,3,4,5'). Omit to allow every day."
              },
              "max_failed_attempts": {
                "type": "integer",
                "minimum": 0,
                "default": 0,
                "description": "Consecutive failures tolerated before the task is suspended automatically. Retries are spaced with exponential backoff up to 'max_backoff_seconds'. On reaching the limit the scheduler sets `disabled_by = 'system'` but leaves `enabled` (the user's intent) untouched. Use 0 to mean NEVER suspend the task automatically: it keeps running and keeps logging failures however many accumulate, which is what a monitoring task usually wants. Clear the counter and the suspension with 'reset_interval_task_attempts' after fixing the cause."
              },
              "backoff_enabled": {
                "type": "boolean",
                "default": true,
                "description": "Set to false to keep the task on its normal interval even when it keeps failing. A health check that must run every 2 minutes should not drift to every 32 minutes because the system it watches is down — that is exactly when it matters most. The task is still suspended after 'max_failed_attempts' consecutive failures unless that is 0."
              },
              "max_backoff_seconds": {
                "type": "integer",
                "minimum": 1,
                "maximum": 2592000,
                "description": "Ceiling for the exponential backoff of this task, in seconds (max 2592000 = 30 days). Omit to use the global ceiling of 3600 (one hour). Raise it for a task whose failures are slow to clear, lower it to retry more eagerly."
              },
              "history_limit": {
                "type": "integer",
                "minimum": 0,
                "default": 50,
                "description": "Executions kept in the history table for this task. 0 disables history, and then 'get_interval_task_runs' always returns an empty list."
              },
              "note": {
                "type": "string",
                "description": "Free-text label describing what this task is for. It is not part of any key: two tasks can share it and a task can have none. To identify a task use its `idtask` UUID, which is stable across backups and instances."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "34987a43-63e4-4926-824b-5254155b5c80",
      "rowkey": 925,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/interval_tasks/upsert",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Upsert interval task",
      "description": "Create or update an interval task in system/prd.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "interval_tasks,upsert,system,prd",
      "code": "fnUpsertIntervalTask",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.724Z",
      "updatedAt": "2026-07-13T17:26:20.224Z"
    },
    {
      "ctrl": {
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {}
        },
        "out": {}
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "b9bc8e9a-54ab-4496-bf65-bbe374d03d84",
      "rowkey": 516,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/server/version",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "title": "",
      "description": "Get version API server",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetServerVersion",
      "cache_time": 9999,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.112Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "",
        "title": "",
        "description": ""
      },
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": {},
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "51316993-907c-4fd0-859f-7d2a0bc90dd3",
      "rowkey": 320,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/bot/all",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "title": "Get all Bots",
      "description": "Returns all registered bots for the current environment.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "bot",
      "code": "fnGetAllBots",
      "cache_time": 0,
      "createdAt": "2026-02-01T08:21:49.670Z",
      "updatedAt": "2026-02-01T08:21:49.670Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "app_endpoints",
        "title": "List all endpoints of an app",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns every endpoint of the application identified by `idapp`, across all environments (dev, qa, prd) and regardless of enabled state, with NO filters available.\nThis is the heaviest endpoint-listing tool: each row carries every column, including `code`, `mcp` and `json_schema`. Do not use it for discovery — 'app_endpoints_catalog' returns the same endpoints without those large fields and supports filtering by environment, method, handler and enabled state, and 'search_endpoints' finds one by keyword. Reach for this tool only when you deliberately need the full payload of many endpoints at once, and even then narrow it with the optional `attributes` array.\nTo discover the `idapp`, use 'apps_catalog'.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idapp": "00000000-0000-0000-0000-000000000001"
        },
        "notes": [
          "Use this when you need more than discovery, for example when comparing endpoint settings across one app or reviewing multiple endpoint records together.",
          "Prefer `app_endpoints_catalog` for initial discovery because that catalog is lighter and excludes larger payload fields by default."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string",
                "description": "The unique identifier of the application."
              },
              "attributes": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "description": "Optional: array of fields to return for each endpoint (e.g. ['idendpoint', 'resource', 'method', 'handler', 'enabled'])."
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "3w5spzz6r",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "00000000-0000-0000-0000-000000000001"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": []
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "xxam93qr0",
            "type": 1
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "410321a2-3930-4545-963d-b47f90fdbff1",
      "rowkey": 948,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/app/endpoints",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get Endpoint by App",
      "description": "Returns all endpoints associated with one application identified by `idapp`.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "endpoint",
      "code": "fnEndpointGetByIdApp",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.112Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "cache_invalidate",
        "destructive": false,
        "title": "Invalidate Endpoint Cache",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nInvalidates endpoint cache entries by `idapp` (optionally narrowed with `environment`) or by a specific `idendpoint`. Provide AT LEAST ONE of `idapp` or `idendpoint`; `environment`, `reason` and the other field are optional refinements. Use this when endpoint definitions or app variables changed and you need fresh data on next request.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Drops cached endpoint entries so the next request rebuilds them from the database. No definition, variable or data is modified: the only visible effect is a slower first request after the invalidation.",
        "safe_alternative": "Call 'cache_status' first to see what is currently cached and scope the invalidation to a single `idendpoint` instead of a whole application."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string",
                "description": "Application identifier."
              },
              "environment": {
                "type": "string",
                "description": "Optional environment filter (`dev`, `qa`, `prd`)."
              },
              "idendpoint": {
                "type": "string",
                "description": "Optional endpoint identifier to remove one endpoint directly."
              },
              "reason": {
                "type": "string",
                "description": "Optional audit note describing why invalidation was requested."
              }
            },
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "00000000-0000-0000-0000-000000000001",
              "environment": "prd"
            }
          }
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "9e2d2571-6b39-4741-97df-75456903f7fb",
      "rowkey": 995,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/cache/invalidate",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Invalidate endpoint cache",
      "description": "Invalidates endpoint cache entries by `idapp` (optionally `environment`) or by a specific `idendpoint`.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "cache,invalidate,idapp,idendpoint",
      "code": "fnInvalidateEndpointCache",
      "cache_time": 0,
      "createdAt": "2026-05-11T00:00:00.000Z",
      "updatedAt": "2026-05-11T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "upsert_hana_endpoint_handler",
        "title": "UPSERT HANA Endpoint",
        "description": "Thin wrapper over 'endpoint_upsert' that only renames fields (`hana_code` → `code`, `hana_config` → `custom_data`) and forces handler=HANA. It is intentionally NOT exposed as an MCP tool: it adds no capability over 'endpoint_upsert', it hides where the data really lands in the endpoint model, and it costs an extra internal request. Agents must call 'endpoint_upsert' with handler=HANA directly. The HTTP endpoint stays enabled for existing clients.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "May create, update, delete, restore, migrate, or invalidate application resources.",
        "safe_alternative": "Use a read-only catalog/search/status tool first to verify target ids and scope.",
        "notes": [
          "Retired from MCP on 2026-08-08: redundant with 'endpoint_upsert'.",
          "Field mapping this wrapper applied, for reference: `hana_code` → `code`, `hana_config` → `custom_data`.",
          "See the per-handler mapping table in the 'endpoint_upsert' description, or call 'handler_documentation' with handler=HANA."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "Endpoint identifier. Omit for INSERT; provide for UPDATE."
              },
              "enabled": {
                "type": "boolean",
                "description": "Whether the endpoint should be enabled."
              },
              "idapp": {
                "type": "string",
                "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                "description": "Application identifier. Accepts RFC UUID and legacy IDs already present in existing datasets."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Target environment."
              },
              "timeout": {
                "type": "integer",
                "minimum": 0,
                "description": "Execution timeout in seconds."
              },
              "resource": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300,
                "description": "HTTP resource path."
              },
              "method": {
                "type": "string",
                "enum": [
                  "GET",
                  "POST",
                  "PUT",
                  "PATCH",
                  "DELETE",
                  "OPTIONS",
                  "HEAD",
                  "QUERY"
                ],
                "description": "HTTP method for the endpoint."
              },
              "access": {
                "type": "integer",
                "enum": [
                  0,
                  1,
                  2,
                  3,
                  4
                ],
                "description": "Access level."
              },
              "title": {
                "type": "string",
                "maxLength": 200,
                "description": "Human-readable endpoint title."
              },
              "description": {
                "type": "string",
                "description": "Endpoint purpose description."
              },
              "price_by_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request in millicents."
              },
              "price_kb_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request KB in millicents."
              },
              "price_kb_response": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per response KB in millicents."
              },
              "keywords": {
                "type": "string",
                "description": "Search keywords."
              },
              "ctrl": {
                "$ref": "#/$defs/jsonValue"
              },
              "hana_code": {
                "type": "string",
                "description": "SQL or handler-specific code stored in endpoint_upsert.code for HANA handler."
              },
              "hana_config": {
                "$ref": "#/$defs/jsonValue",
                "description": "Optional HANA connection/config object merged into custom_data."
              },
              "custom_data": {
                "$ref": "#/$defs/jsonValue",
                "description": "Not read by any agent: this tool is retired from MCP (mcp.enabled is false), so the description below is kept for maintainers only. Agents reach HANA endpoints through 'endpoint_upsert' with handler=HANA. The HANA connection options live directly in `custom_data` (not nested under a `config` key), merged with `hana_config`, and `connection_override_allow` is read from there. On this handler the override ceiling never includes credentials. See the HANA AI_SKILL.md, which is what 'get_handler_skill' serves."
              },
              "cors": {
                "$ref": "#/$defs/jsonValue"
              },
              "cache_time": {
                "type": "integer",
                "minimum": 0,
                "description": "Cache time in seconds."
              },
              "mcp": {
                "$ref": "#/$defs/jsonValue"
              },
              "json_schema": {
                "$ref": "#/$defs/jsonValue"
              },
              "headers_test": {
                "$ref": "#/$defs/jsonValue"
              },
              "data_test": {
                "$ref": "#/$defs/jsonValue"
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp",
              "environment",
              "timeout",
              "resource",
              "method",
              "access",
              "title",
              "description",
              "price_by_request",
              "price_kb_request",
              "price_kb_response",
              "keywords",
              "hana_code",
              "cache_time"
            ],
            "$defs": {
              "jsonValue": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "string"
                  },
                  {
                    "type": "number"
                  },
                  {
                    "type": "integer"
                  },
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "hanawrapperquery01",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "<idapp-uuid>",
              "environment": "prd",
              "resource": "/db/hana/query",
              "method": "POST",
              "access": 0,
              "title": "HANA query",
              "description": "HANA endpoint example",
              "timeout": 30,
              "cache_time": 0,
              "price_by_request": 1,
              "price_kb_request": 1,
              "price_kb_response": 1,
              "keywords": "hana,endpoint",
              "hana_code": "SELECT * FROM USERS WHERE USER_ID = :id"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "f27ef32e-3f6a-4dd4-b37b-5dca59a0b127",
      "rowkey": 915,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/hana",
      "method": "POST",
      "handler": "JS",
      "access": 3,
      "title": "UPSERT HANA Handler Endpoint",
      "description": "Create or modify in OpenFusion API a HANA handler endpoint. [Not exposed via MCP: redundant with endpoint_upsert. Agents must use endpoint_upsert directly.]",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "hana,endpoint",
      "code": "const uF = uFetchAutoEnv.auto('/api/system/api/endpoint/auto', true);\nconst body = request.body || {};\nconst auth = request?.headers?.authorization || request?.headers?.Authorization || '';\nlet custom_data;\nif (typeof body.hana_config === 'string' && body.hana_config.trim().length > 0) {\n  custom_data = body.hana_config.trim();\n} else {\n  custom_data = (body.custom_data && typeof body.custom_data === 'object' && !Array.isArray(body.custom_data)) ? { ...body.custom_data } : {};\n  if (body.hana_config && typeof body.hana_config === 'object' && !Array.isArray(body.hana_config)) {\n    Object.assign(custom_data, body.hana_config);\n  }\n}\n\nconst data = {\n  ...body,\n  handler: 'HANA',\n  code: body.hana_code ?? body.code ?? '',\n  custom_data,\n};\n\ndelete data.hana_code;\ndelete data.hana_config;\n\nconst req1 = await uF.post({ data, headers: auth ? { authorization: auth } : undefined });\nconst resp = await req1.json();\n$_RETURN_DATA_ = resp;",
      "cache_time": 0,
      "createdAt": "2026-05-19T12:00:00.000Z",
      "updatedAt": "2026-05-19T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "endpoint_migrate",
        "title": "Migrate Endpoint to Another Environment",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nCopies, promotes, or duplicates one or more endpoints from their current environment to a target environment (dev, qa, or prd), without needing to rebuild the endpoint with 'endpoint_upsert'. The original endpoint is NOT deleted — this is a copy/promote operation, not a move. Each item in the array requires 'idendpoint' (UUID of the source endpoint) and 'target_env' (destination environment). Send the items wrapped as an array under the 'value' key: {\"value\": [{\"idendpoint\": \"<source-uuid>\", \"target_env\": \"qa\"}]}. Possible per-item outcomes: 'success' (migrated and new_idendpoint is returned), 'ignored' (source is already in target_env), 'already exists' (an endpoint with same app+resource+method already exists in target_env — treated as success, no duplicate is created), or 'error'. To obtain idendpoint values use 'app_endpoints_catalog' (lightweight, filterable by environment) or 'search_endpoints' (by keyword). To verify the migration call 'app_endpoints_catalog' again filtering by the target environment.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Creates copies of the selected endpoints in the target environment. The source endpoints are left untouched, and an endpoint that already exists at the same app+resource+method in the target is reported as 'already exists' without creating a duplicate.",
        "safe_alternative": "Optional, not required: call 'endpoint_versions_matrix' first only when you need to pre-inspect which environments already differ before deciding what to promote.",
        "notes": [
          "When the user asks to copy, promote, duplicate, port, or move an endpoint between environments (dev, qa, prd), prefer 'endpoint_migrate' over rebuilding it with 'endpoint_upsert': the whole endpoint including handler, code, schema and configuration is cloned for you.",
          "For application variables use 'appvar_migrate' instead; they are managed by a separate tool."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "EndpointMigrateRequest",
            "type": "array",
            "minItems": 1,
            "description": "Array of migration items. Each item specifies one endpoint to copy to a target environment.",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "required": [
                "idendpoint",
                "target_env"
              ],
              "properties": {
                "idendpoint": {
                  "type": "string",
                  "format": "uuid",
                  "description": "UUID of the source endpoint to migrate. Obtain it from 'app_endpoints_catalog' (when you know the application) or 'search_endpoints' (when you only have a name, path or keyword)."
                },
                "target_env": {
                  "type": "string",
                  "enum": [
                    "dev",
                    "qa",
                    "prd"
                  ],
                  "description": "Destination environment. Must be different from the source endpoint's current environment."
                }
              }
            }
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "idendpoint": {
                  "type": "string",
                  "description": "UUID of the source endpoint."
                },
                "target_env": {
                  "type": "string",
                  "description": "Target environment requested."
                },
                "status": {
                  "type": "string",
                  "enum": [
                    "success",
                    "ignored",
                    "error"
                  ],
                  "description": "'success': migrated or already existed. 'ignored': source already in target_env. 'error': see message."
                },
                "new_idendpoint": {
                  "type": "string",
                  "description": "UUID of the newly created endpoint in the target environment. Present only when a new endpoint was created."
                },
                "message": {
                  "type": "string",
                  "description": "Human-readable result detail."
                }
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": [
              {
                "idendpoint": "00000000-0000-0000-0000-000000000001",
                "target_env": "qa"
              }
            ]
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "a6edc8f9-867c-4076-a984-fe0c850ae2c0",
      "rowkey": 949,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/endpoints/migrate",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 3,
      "title": "Migrate Endpoint to Another Environment",
      "description": "Copies one or more endpoints from their current environment to a target environment (dev, qa, or prd). The original endpoint is not deleted. If an endpoint with the same app+resource+method already exists in the target environment, the migration is skipped and reported as 'already exists'. Obtain idendpoint values from 'app_endpoints' or 'search_endpoints'.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "migrate,endpoint,environment,promote,copy",
      "code": "fnEndpointMigrate",
      "cache_time": 0,
      "createdAt": "2026-04-25T18:27:29.953Z",
      "updatedAt": "2026-04-25T18:27:29.953Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "appvar_migrate",
        "title": "Migrate AppVar to Another Environment",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nCopies, promotes, or duplicates one or more application variables (AppVars) from their current environment to a target environment (dev, qa, or prd), without needing to rebuild them with 'appvar_upsert'. The original AppVar is NOT deleted — this is a copy/promote operation, not a move. Each item in the array requires 'idappvar' (UUID of the source AppVar) and 'target_env' (destination environment). Send the items wrapped as an array under the 'value' key: {\"value\": [{\"idappvar\": \"<source-uuid>\", \"target_env\": \"qa\"}]}. Possible per-item outcomes: 'success' (migrated and new_idappvar is returned), 'ignored' (source is already in target_env), 'already exists' (an AppVar with same app+name already exists in target_env — treated as success, variable replaced), or 'error'. The variable NAME is propagated verbatim from the source row, so migrating a legacy AppVar whose name does not match `^\\$_VAR_[A-Z0-9_]+$` fails with `code: \"INVALID_APPVAR_NAME\"` and a `suggestion` for that item; rename the source variable first (and every endpoint referencing it) before migrating. To obtain idappvar values use 'app_vars_catalog' (lightweight, no values) or 'app_vars' (full payload with values). To verify the migration call 'app_vars_catalog' filtering by the target environment.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Creates copies of the selected variables in the target environment. The source variables are left untouched, but a variable that already exists with the same name in the target IS REPLACED with the source value, which changes what the endpoints of that environment resolve.",
        "safe_alternative": "Optional, not required: call 'app_vars_catalog' on the target environment first only when you need to pre-inspect which names already exist and would be overwritten.",
        "notes": [
          "When the user asks to copy, promote, duplicate, port, or move an application variable between environments (dev, qa, prd), prefer 'appvar_migrate' over rebuilding it with 'appvar_upsert'.",
          "For endpoints use 'endpoint_migrate' instead; they are managed by a separate tool."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "AppVarMigrateRequest",
            "type": "array",
            "minItems": 1,
            "description": "Array of migration items. Each item specifies one AppVar to copy to a target environment.",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "required": [
                "idappvar",
                "target_env"
              ],
              "properties": {
                "idappvar": {
                  "type": "string",
                  "format": "uuid",
                  "description": "UUID of the source AppVar to migrate. Obtain from 'app_vars'."
                },
                "target_env": {
                  "type": "string",
                  "enum": [
                    "dev",
                    "qa",
                    "prd"
                  ],
                  "description": "Destination environment. Must be different from the source AppVar's current environment."
                }
              }
            }
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "idappvar": {
                  "type": "string",
                  "description": "UUID of the source AppVar."
                },
                "target_env": {
                  "type": "string",
                  "description": "Target environment requested."
                },
                "status": {
                  "type": "string",
                  "enum": [
                    "success",
                    "ignored",
                    "error"
                  ],
                  "description": "'success': migrated or already existed. 'ignored': source already in target_env. 'error': see message."
                },
                "new_idappvar": {
                  "type": "string",
                  "description": "UUID of the newly created AppVar in the target environment or the existing one if replaced."
                },
                "message": {
                  "type": "string",
                  "description": "Human-readable result detail."
                }
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": [
              {
                "idappvar": "00000000-0000-0000-0000-000000000002",
                "target_env": "qa"
              }
            ]
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "c3d4e5f6-a7b8-9012-cdef-012345678912",
      "rowkey": 905,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/appvars/migrate",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 3,
      "title": "Migrate AppVar to Another Environment",
      "description": "Copies one or more application variables from their current environment to a target environment (dev, qa, or prd). The original AppVar is not deleted. If an AppVar with the same app and name already exists in the target environment, it is replaced. Obtain idappvar values from 'app_vars'.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "migrate,appvar,variable,environment,promote,copy",
      "code": "fnAppVarMigrate",
      "cache_time": 0,
      "createdAt": "2026-06-09T12:00:00.000Z",
      "updatedAt": "2026-06-09T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "search_endpoints",
        "title": "Search Endpoints",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\n`code` is the heaviest column on an endpoint row, so it is out of the response by default. Set `search_code: true` and you get two things at once: the search widens to the endpoint source as well, AND the matching `code` comes back on each row, so you can see what matched instead of fetching each `idendpoint` to find out.\nFull-text keyword search across endpoints. Matches `query` with a LIKE pattern against title, description, resource and keywords; add `search_code: true` to also match the source code. `query` is optional: omitting it and sending only filters (`idapp`, `environment`, `handler`, `enabled`) returns everything that matches those filters.\nUse this as the entry point when you only know a name, a path or a keyword. When you already know the application, 'app_endpoints_catalog' is the more direct route.\nThe response is a lightweight catalog: no source code and no `mcp` metadata unless you ask for them with `search_code` and `include_mcp`. Results are capped at 200 (default 50) and the cut is silent, so page with `offset` before concluding an endpoint does not exist.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "EndpointSearchRequest",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "query": {
                "type": "string",
                "maxLength": 200,
                "description": "Optional. Keyword or phrase to search for. Applied as LIKE pattern over title, description, resource, and keywords. When omitted, all endpoints matching the other filters are returned. To get all endpoints of a specific app use 'app_endpoints' instead."
              },
              "idapp": {
                "type": "string",
                "description": "Optional: restrict search to a specific app UUID. Obtain the idapp from 'apps_list' or 'apps_catalog'."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Optional: restrict to a specific environment (dev, qa, prd)."
              },
              "handler": {
                "type": "string",
                "description": "Optional: restrict by handler type (JS, FUNCTION, SQL, FETCH, SOAP, etc.)."
              },
              "enabled": {
                "type": "boolean",
                "description": "Optional: filter by enabled status. Omit to include both enabled and disabled endpoints."
              },
              "search_code": {
                "type": "boolean",
                "default": false,
                "description": "If true, also search inside the source code field. Slower. Use only when you need to find endpoints by their implementation logic."
              },
              "include_mcp": {
                "type": "boolean",
                "default": false,
                "description": "If true, include each endpoint's `mcp` metadata block (description, examples, notes) in the response. It is the largest field of the row and is excluded by default; enable it only when you need to inspect how an endpoint is exposed as an MCP tool."
              },
              "limit": {
                "type": "integer",
                "minimum": 1,
                "maximum": 200,
                "default": 50,
                "description": "Max number of results to return (default 50, max 200). Use 'offset' to paginate if you expect more results."
              },
              "offset": {
                "type": "integer",
                "minimum": 0,
                "default": 0,
                "description": "Pagination offset. Increment by 'limit' to retrieve next page."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "query": "sql",
              "enabled": true
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "b1c2d3e4-f5a6-7890-abcd-ef1234567891",
      "rowkey": 339,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/search",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Search Endpoints Globally",
      "description": "Global keyword search across all endpoints in all apps.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "search,find,endpoint,global",
      "code": "fnEndpointSearch",
      "cache_time": 0,
      "createdAt": "2026-04-30T12:00:00.000Z",
      "updatedAt": "2026-04-30T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "endpoint_versions_matrix",
        "title": "Get Endpoint Versions Matrix",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns endpoints grouped by resource+method with per-environment metadata (idendpoint, createdAt, updatedAt) plus comparison flags for code and configuration differences. Supports optional filtering by idendpoint (returns the same endpoint family across environments) and idapp. Use it to identify which environments are identical or different and which version is the best candidate to replicate.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "EndpointVersionsMatrixRequest",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "Optional endpoint UUID. When provided, returns the same resource+method across its other environments."
              },
              "idapp": {
                "type": "string",
                "description": "Optional app UUID filter. Can be combined with idendpoint."
              },
              "app": {
                "type": "string",
                "description": "Optional app name filter (alternative to idapp)."
              },
              "include_disabled": {
                "type": "boolean",
                "default": false,
                "description": "If true, include disabled endpoints."
              },
              "environments": {
                "type": "array",
                "description": "Optional environment list to include.",
                "items": {
                  "type": "string",
                  "enum": [
                    "dev",
                    "qa",
                    "prd"
                  ]
                },
                "minItems": 1
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idendpoint": "8606a140-42f3-4e8f-aece-3bd9726b092e",
              "environments": [
                "dev",
                "qa",
                "prd"
              ]
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "9b2df9d1-7f0d-4cae-9f59-8cd7c6b6f3a1",
      "rowkey": 611,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/versions/matrix",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get Endpoint Versions Matrix",
      "description": "Returns endpoint version metadata by environment plus comparison results for code and configuration so you can identify identical or different environments and replicate the best version when needed.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "endpoint,version,matrix,environment,migrate,compare,diff,configuration",
      "code": "fnEndpointVersionsMatrix",
      "cache_time": 0,
      "createdAt": "2026-05-30T14:00:00.000Z",
      "updatedAt": "2026-05-30T14:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "list_api_clients",
        "title": "List API Clients",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\n`idclient` and `username` combine as OR, not AND: pass both and you get the union of the client with that id and the client with that name, which is two rows rather than one. Pass only one of them to search by a single key.\nReturns API clients with optional filters. If no filters are provided, it returns all clients ordered by username.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "ApiClientsListRequest",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "idclient": {
                "type": "string",
                "format": "uuid",
                "description": "Optional API client UUID filter."
              },
              "username": {
                "type": "string",
                "minLength": 1,
                "maxLength": 150,
                "description": "Optional username filter."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "array",
            "items": {
              "type": "object",
              "additionalProperties": true
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "068fusy95",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "788e6e35-106d-45db-acb0-839db45c20f6",
      "rowkey": 22,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api_clients",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get API Clients",
      "description": "Returns API clients. Optional filters: `idclient` and `username`.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "api",
      "code": "fnGetApiClientfindByIdOrUsername",
      "cache_time": 30,
      "createdAt": "2026-02-21T07:10:26.497Z",
      "updatedAt": "2026-02-21T07:15:54.867Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "app_create_update",
        "title": "Create or Update Application",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nCreates or updates the main Application record only. This is the first step in the recommended workflow: create the application, then create shared AppVars with 'appvar_upsert', then attach endpoints with 'endpoint_upsert'. Does NOT create endpoints or AppVars by itself. Operation mode: omit 'idapp' for INSERT; include a valid UUID in 'idapp' for UPDATE. The 'app' name is normalized to lowercase, must be unique, and must match [a-zA-Z0-9_~.-] (max 50 chars).",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Creates or updates the application record only. It does not create endpoints or variables, but renaming an existing application changes the URL prefix its endpoints are served under.",
        "safe_alternative": "Call 'apps_catalog' first to check whether the name is already taken and to confirm the `idapp` you are updating.",
        "exampleRequest": {
          "app": "my_new_app",
          "enabled": true,
          "description": "Example application"
        }
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "AppConfigUpsert",
            "description": "INSERT when 'idapp' is omitted. UPDATE when 'idapp' is a valid UUID. This endpoint persists only the Application root record.",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "app"
            ],
            "properties": {
              "idapp": {
                "type": "string",
                "format": "uuid",
                "description": "Omit for INSERT (server generates UUID). Provide a valid UUID for UPDATE."
              },
              "app": {
                "type": "string",
                "maxLength": 50,
                "pattern": "^[a-zA-Z0-9_~.\\-]+$",
                "description": "Unique application name. It is normalized to lowercase and must match [a-zA-Z0-9_~.-] (max 50 chars)."
              },
              "iduser": {
                "type": [
                  "integer",
                  "null"
                ],
                "description": "ID of the creator/owner user. Optional."
              },
              "enabled": {
                "type": [
                  "boolean",
                  "integer"
                ],
                "enum": [
                  true,
                  false,
                  0,
                  1
                ],
                "default": true,
                "description": "Whether the application is enabled. Prefer boolean values; legacy 0/1 is still accepted for compatibility."
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ],
                "description": "Human-readable description of the application."
              },
              "jwt_key": {
                "type": [
                  "string",
                  "null"
                ],
                "format": "uuid",
                "description": "JWT signing key for the app. If omitted, it can be generated automatically."
              },
              "vars": {
                "type": [
                  "object",
                  "null"
                ],
                "description": "Deprecated compatibility field. Do not use for new apps. Use appvar_upsert for per-environment variables.",
                "deprecated": true,
                "additionalProperties": {
                  "type": [
                    "string",
                    "number",
                    "boolean",
                    "object",
                    "array",
                    "null"
                  ]
                }
              },
              "params": {
                "type": [
                  "object",
                  "null"
                ],
                "description": "Free-form metadata for the application (not AppVars).",
                "additionalProperties": {
                  "type": [
                    "string",
                    "number",
                    "boolean",
                    "object",
                    "array",
                    "null"
                  ]
                }
              }
            },
            "anyOf": [
              {
                "description": "INSERT: do not include 'idapp'",
                "not": {
                  "required": [
                    "idapp"
                  ]
                }
              },
              {
                "description": "UPDATE: include 'idapp' with a valid UUID",
                "required": [
                  "idapp"
                ]
              }
            ]
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "description": "On success returns the persisted Application object. On error returns the exception payload.",
            "properties": {
              "idapp": {
                "type": "string",
                "format": "uuid"
              },
              "app": {
                "type": "string"
              },
              "enabled": {
                "type": "boolean"
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "jwt_key": {
                "type": [
                  "string",
                  "null"
                ],
                "format": "uuid"
              },
              "params": {
                "type": [
                  "object",
                  "null"
                ]
              },
              "rowkey": {
                "type": "integer"
              },
              "createdAt": {
                "type": "string",
                "format": "date-time"
              },
              "updatedAt": {
                "type": "string",
                "format": "date-time"
              }
            },
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "ji619p4iv",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "app": "my_new_app",
              "enabled": true,
              "description": "Example application"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "u8hnnlexu",
            "type": 1
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "410321a2-3930-4545-963d-b47f90fdbff3",
      "rowkey": 892,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/app",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnAppUpsert",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.111Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "appvar_upsert",
        "title": "Create or Update Application Variable",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nCreates or updates a reusable application variable (AppVar) for a target `idapp` and `environment`. Use it after creating the application and before creating endpoints, when configuration must be shared across several endpoints or kept out of the endpoint source.\nNAME FORMAT IS MANDATORY: `name` must match `^\\$_VAR_[A-Z0-9_]+$` — the literal `$_VAR_` prefix followed by uppercase letters, digits and underscores, for example `$_VAR_TELEGRAM_TOKEN`. A name that does not match is rejected with HTTP 400 and `code: \"INVALID_APPVAR_NAME\"`; the response carries a corrected name in `details.suggestion`. The same string is what you embed to reference the variable, so a name without the prefix never resolves.\nOperation mode: omit `idvar` for INSERT; send an existing `idvar` to update. `environment` is one of `dev`, `qa` or `prd`, and a variable belongs to exactly one of them. `type` is optional and defaults to `json`. `value` is always stored as a string: serialize JSON before sending it. `note` is optional free-text metadata for operators (comments, provenance, rotation reminders); it is never resolved as a value.\nTo reference the variable afterwards, embed the exact name as a string in the endpoint payload or in a bot `token`, for example `\"$_VAR_NAME\"`. Confirm what the runtime will actually see with 'appvars_effective_resolve'.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Creates or overwrites a shared configuration value. Every endpoint and bot that references this variable in the same environment picks up the new value, so an update can change the behavior of resources you are not editing.",
        "safe_alternative": "Call 'app_vars_catalog' to check whether the variable already exists, and 'appvars_effective_resolve' afterwards to confirm the value the runtime resolves.",
        "exampleRequest": {
          "idapp": "00000000-0000-0000-0000-000000000001",
          "name": "$_VAR_MY_CONFIG_VALUE",
          "type": "string",
          "environment": "prd",
          "value": "example-value",
          "note": "Optional free-text note for operators"
        },
        "notes": [
          "`value` is sent as string in this contract; serialize JSON when storing structured data.",
          "`note` is optional free-text metadata for operators. It is never resolved as an AppVar value and is not part of any unique key; use it for comments such as where the value comes from or when it should be rotated.",
          "Recommended workflow: create the application first, store shared configuration with appvar_upsert, and then create endpoints that reuse those variables.",
          "When an endpoint JSON payload needs to reference an AppVar placeholder, embed it as a string such as `\"$_VAR_NAME\"`."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idvar": {
                "type": "string",
                "description": "Variable identifier. Omit for INSERT; include it to update an existing variable."
              },
              "idapp": {
                "type": "string",
                "description": "Application identifier that owns the variable."
              },
              "name": {
                "type": "string",
                "maxLength": 50,
                "pattern": "^\\$_VAR_[A-Z0-9_]+$",
                "description": "Variable name, INCLUDING the `$_VAR_` prefix (e.g. `$_VAR_MY_CONFIG_VALUE`). REQUIRED FORMAT: `^\\$_VAR_[A-Z0-9_]+$` — the `$_VAR_` prefix followed by uppercase letters, digits and underscores only. This is validated when saving: an invalid name is rejected with HTTP 400 and `code: \"INVALID_APPVAR_NAME\"`, and the response `details.suggestion` carries the corrected name. The stored name is the same string used to reference the variable from endpoint payloads or from a bot `token` and is matched character for character, so a name without the prefix never resolves as a placeholder. The 50-character limit includes the 6-character prefix, leaving 44 for the rest."
              },
              "type": {
                "type": "string",
                "maxLength": 25,
                "default": "json",
                "description": "Declared variable type, for example `string`, `number`, or `json`."
              },
              "environment": {
                "type": "string",
                "maxLength": 10,
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Target environment the variable belongs to. A variable is scoped to a single environment: to make the same name available in another one, create it again there or copy it with 'appvar_migrate'."
              },
              "value": {
                "description": "Serialized value to store. Send JSON as a string when persisting structured data.",
                "type": "string"
              },
              "note": {
                "type": "string",
                "description": "Optional free-text notes/comments for the operator. Metadata only: it is never resolved as an AppVar value and is not part of any unique key."
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp",
              "name",
              "environment"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "35x0p27u4",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "00000000-0000-0000-0000-000000000001",
              "name": "$_VAR_MY_CONFIG_VALUE",
              "type": "string",
              "environment": "prd",
              "value": "example-value",
              "note": "Optional free-text note for operators"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "20354d7a-e4fe-47af-8ff6-187bca92f3f9",
      "rowkey": 0,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/app/var",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "UPSERT App var",
      "description": "Creates or updates a reusable application variable for a target `idapp` and `environment`. Use this after creating the application and before creating endpoints when configuration must be shared across multiple endpoints. Supported environments commonly used by agents are `dev`, `qa`, and `prd`.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "app,var",
      "code": "fnUpsertAppVar",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.724Z",
      "updatedAt": "2025-11-22T00:11:42.106Z"
    },
    {
      "ctrl": {
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "",
        "title": "",
        "description": ""
      },
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {}
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "c6d6c431-aa5a-4e76-b89c-fe91e0537de4",
      "rowkey": 622,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/log/recordsperminute",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetLogsRecordsPerMinute",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.724Z",
      "updatedAt": "2025-11-22T00:11:42.107Z"
    },
    {
      "ctrl": {
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "",
        "title": "",
        "description": ""
      },
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {}
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "9f2b6e1a-3c4d-4b7e-8a1f-5d6e7c8b9a0f",
      "rowkey": 623,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/log/statusclassperminute",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetLogsStatusClassPerMinute",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.724Z",
      "updatedAt": "2025-11-22T00:11:42.107Z"
    },
    {
      "ctrl": {
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "",
        "title": "",
        "description": ""
      },
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {}
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "ad4948b6-9278-46a3-99e1-941a3583423a",
      "rowkey": 624,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/log/responsetimeperminute",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetResponseTimePerMinute",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.724Z",
      "updatedAt": "2025-11-22T00:11:42.107Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "endpoint_restore_version",
        "title": "Restore Endpoint Version",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nRestores an endpoint to a previous version using a specific 'idbackup'. This is a powerful one-click rollback tool. To find the correct idbackup, first call 'endpoint_change_history' with 'lightweight: true' to see the list of available backups and their timestamps.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Overwrites the current endpoint definition with the selected backup, so the live behavior reverts immediately. The restore is itself recorded as a new backup, so the version you replaced is still recoverable.",
        "safe_alternative": "Call 'endpoint_change_history' with `lightweight: true` to confirm the exact `idbackup` and its timestamp before restoring."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "EndpointRestoreBackupRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "idbackup"
            ],
            "properties": {
              "idbackup": {
                "type": "integer",
                "description": "The unique ID of the backup version to restore."
              }
            }
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "success": {
                "type": "boolean"
              },
              "idendpoint": {
                "type": "string",
                "format": "uuid"
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idbackup": 1
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "b1c2d3e4-f5a6-7890-abcd-ef1234567895",
      "rowkey": 804,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/restore",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Restore Endpoint Version",
      "description": "Restores an endpoint to a previous version from backup.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "restore,rollback,backup,endpoint",
      "code": "fnEndpointRestoreBackup",
      "cache_time": 0,
      "createdAt": "2026-04-30T12:00:00.000Z",
      "updatedAt": "2026-04-30T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "get_libopenfusionapi_latest_version",
        "title": "Get Latest libOpenFusionAPI Version",
        "description": "WRITE OPERATION: this tool changes global state. It does not alter the version it reports, but it WRITES the result into the application variable \u0024_VAR_LIBOFAPI_ULTIMA_VERSION, so every call refreshes that cache.\nUsage: Safe for diagnostics, discovery, and analysis workflows; it is idempotent and changes nothing else.\nReturns the latest published libOpenFusionAPI version from the GitHub repository.\nNever fails: if GitHub is unreachable it still answers HTTP 200 with the last known version, flagged with disponible=false and stale=true, plus checked_at and detalle. The outbound failure is recorded in the system log at log_level 4 / status_code 500.",
        "operation_mode": "write",
        "requires_explicit_confirmation": false,
        "side_effects": "Writes the fetched version to the application variable \u0024_VAR_LIBOFAPI_ULTIMA_VERSION (a cache), and nothing else. Idempotent: the value is overwritten with the same data.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "3nbewj7nd",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "{\n  \"libOpenFusionAPI\": {\n    \"version\": \"2.1.0\"\n  },\n  \"version\": \"2.1.0\",\n  \"disponible\": true,\n  \"origen\": \"github\",\n  \"stale\": false,\n  \"checked_at\": \"2026-08-10T14:03:11.482Z\",\n  \"detalle\": \"\"\n}",
          "sizeKBResponse": "0.04"
        }
      },
      "idendpoint": "0686803b-4817-48cd-9e9a-38807bdd7a98",
      "rowkey": 408,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/libopenfusionapi/version/last",
      "method": "GET",
      "handler": "JS",
      "access": 0,
      "title": "Get last libOpenFusionAPI version",
      "description": "Returns the latest published libOpenFusionAPI version from the GitHub repository. Never fails: if GitHub is unreachable it answers HTTP 200 with the last known version persisted in the App Var $_VAR_LIBOFAPI_ULTIMA_VERSION, flagged via 'disponible' (false) and 'stale' (true), plus 'checked_at' and 'detalle'. The outbound failure is still recorded in the system log with log_level 4 / status_code 500 through ofapi.log.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "libopenfusionapi,github,version",
      "code": "// GET /api/system/libopenfusionapi/version/last/prd\n// Resiliente: nunca lanza. Si GitHub no es alcanzable (firewall de salida),\n// responde 200 con el ultimo valor conocido persistido en una App Var.\n\nconst GITHUB_URL =\n  \"https://raw.githubusercontent.com/rdsslab/libOpenFusionAPI/main/package.json\";\nconst FETCH_TIMEOUT_MS = 3000; // < 10000 ms del connect timeout de undici\nconst IDAPP_SYSTEM = \"cfcd2084-95d5-65ef-66e7-dff9f98764da\";\nconst VAR_NAME = \"$_VAR_LIBOFAPI_ULTIMA_VERSION\";\nconst VAR_IDVAR = \"7c9e6a10-3f42-4d8b-9a51-2b6d84c1f0e3\"; // PK fija: sin ella el upsert duplica\nconst VAR_ENV = \"prd\";\n\n// 1) Leer el valor persistido por acceso directo, que es el mecanismo\n//    normal de las App Vars en el sandbox. El guard `typeof` es necesario\n//    solo porque esta var no existe hasta el primer exito: referenciar un\n//    identificador no declarado lanzaria ReferenceError, mientras que\n//    `typeof` sobre el mismo identificador no lanza.\nlet stale = null;\ntry {\n  const raw =\n    typeof $_VAR_LIBOFAPI_ULTIMA_VERSION !== \"undefined\"\n      ? $_VAR_LIBOFAPI_ULTIMA_VERSION\n      : undefined;\n  const parsed = typeof raw === \"string\" ? JSON.parse(raw) : raw;\n  if (parsed && typeof parsed === \"object\" && parsed.version) {\n    stale = {\n      version: String(parsed.version),\n      checked_at: parsed.checked_at || null,\n    };\n  }\n} catch (e) {\n  stale = null;\n}\n\n// 2) Respuesta por defecto: degradada, retrocompatible con la GUI.\nlet out = {\n  libOpenFusionAPI: { version: stale ? stale.version : \"\" },\n  version: stale ? stale.version : \"\",\n  disponible: false,\n  origen: stale ? \"appvar\" : \"none\",\n  stale: true,\n  checked_at: stale ? stale.checked_at : null,\n  detalle: \"\",\n};\n\ntry {\n  const uF = new uFetch(GITHUB_URL, { timeout: FETCH_TIMEOUT_MS });\n  const response = await uF.get();\n\n  if (!response.ok) {\n    throw new Error(\n      \"HTTP \" + response.status + \" desde raw.githubusercontent.com\",\n    );\n  }\n\n  const json = await response.json();\n  const version = json && json.version ? String(json.version) : \"\";\n\n  if (!version) {\n    throw new Error(\"package.json sin campo 'version'\");\n  }\n\n  const checked_at = new Date().toISOString();\n\n  out = {\n    libOpenFusionAPI: { version },\n    version,\n    disponible: true,\n    origen: \"github\",\n    stale: false,\n    checked_at,\n    detalle: \"\",\n  };\n\n  // 3) Persistir SOLO si cambio. Cada upsert de App Var ejecuta\n  //    deleteEndpointsByIdApp(system, prd) y desbanca todos los endpoints\n  //    del app system en memoria: hacerlo en cada exito seria carisimo.\n  if (!stale || stale.version !== version) {\n    try {\n      const token = ofapi.genToken(\n        {\n          admin: {\n            username: \"openfusionapi\",\n            enabled: true,\n            ctrl: { as_admin: true },\n          },\n        },\n        60,\n      );\n\n      const uVar = uFetchAutoEnv.auto(\"/api/system/app/var/auto\");\n      const rVar = await uVar.post({\n        headers: { Authorization: \"Bearer \" + token },\n        timeout: 5000,\n        data: {\n          idvar: VAR_IDVAR,\n          idapp: IDAPP_SYSTEM,\n          name: VAR_NAME,\n          type: \"json\",\n          environment: VAR_ENV,\n          value: JSON.stringify({ version, checked_at }),\n        },\n      });\n\n      if (!rVar.ok) {\n        let body = \"\";\n        try {\n          body = (await rVar.text()).slice(0, 500);\n        } catch (e) {\n          body = \"\";\n        }\n        ofapi.log(\n          \"libofapi.version.last: no se pudo persistir la App Var\",\n          { status: rVar.status, body: body, name: VAR_NAME },\n          \"warn\",\n        );\n      }\n    } catch (errVar) {\n      ofapi.log(\n        \"libofapi.version.last: error persistiendo la App Var\",\n        {\n          name: VAR_NAME,\n          error: String((errVar && errVar.message) || errVar),\n        },\n        \"warn\",\n      );\n    }\n  }\n} catch (error) {\n  out.detalle = String((error && error.message) || error);\n\n  // 4) El fallo ya no se ve como HTTP 500: dejarlo visible en los logs.\n  ofapi.log(\n    \"libofapi.version.last: fallo consultando GitHub, se responde valor stale\",\n    {\n      url: GITHUB_URL,\n      timeout_ms: FETCH_TIMEOUT_MS,\n      error: out.detalle,\n      code: (error && error.code) || null,\n      stale_version: out.version || null,\n      stale_checked_at: out.checked_at,\n    },\n    \"error\",\n  );\n}\n\n$_RETURN_DATA_ = out;\n",
      "cache_time": 300,
      "createdAt": "2026-04-12T23:38:14.887Z",
      "updatedAt": "2026-04-12T23:38:14.887Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "handler_documentation",
        "title": "Handler Documentation",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns canonical documentation for one endpoint handler, including usage notes and optional generated references/examples. Call this before building complex handler payloads (for example SQL_BULK_I, SOAP, HANA, MONGODB, MCP) in `endpoint_upsert`. For messaging bots use `get_bot_skill` and `get_bot_provider_skill` instead; bots are not endpoints.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "handler": "JS"
        }
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "handler": {
                "type": "string",
                "minLength": 1,
                "maxLength": 25,
                "pattern": "^[A-Z_]+$",
                "description": "Handler identifier in uppercase. Recommended values: JS, FETCH, SOAP, SQL, TEXT, SQL_BULK_I, HANA, FUNCTION, MONGODB, MCP, NA."
              }
            },
            "additionalProperties": false,
            "title": "HandlerDocumentation",
            "required": [
              "handler"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {
              "label": {
                "type": "string"
              },
              "description": {
                "type": "string"
              },
              "markdown": {
                "type": "string"
              },
              "manifest": {
                "type": "object",
                "additionalProperties": true
              },
              "generated": {
                "type": "array",
                "items": {
                  "type": "object",
                  "additionalProperties": true
                }
              },
              "examples": {
                "type": "array",
                "items": {
                  "type": "object",
                  "additionalProperties": true
                }
              },
              "files": {
                "type": "object",
                "additionalProperties": true
              }
            },
            "required": [
              "label",
              "description"
            ],
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "handler",
            "value": "SQL",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "i9o6urvbp",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "nlt0z6p4k",
            "type": 1
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "{\"label\":\"JS\",\"description\":\"Executes JavaScript in a Node.js VM sandbox.\",\"markdown\":\"Full handler documentation is returned in this field when the tool is invoked.\"}",
          "sizeKBResponse": "0.1"
        }
      },
      "idendpoint": "25ca7819-8823-4835-87c5-04b792bc594d",
      "rowkey": 23,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/handler/documentation",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "title": "Handler Documentation",
      "description": "Returns documentation for a supported endpoint handler.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetHandlerDocs",
      "cache_time": 3600,
      "createdAt": "2025-11-21T22:04:52.722Z",
      "updatedAt": "2025-11-22T00:11:42.101Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "appvars_effective_resolve",
        "title": "Resolve Effective AppVar Value",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nResolves the effective value of one AppVar for `idapp` + `environment`, indicating whether it came from cache snapshot or live DB lookup.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idapp": "00000000-0000-0000-0000-000000000001",
          "environment": "prd",
          "name": "$_VAR_MY_CONFIG_VALUE"
        },
        "notes": [
          "Use this after `appvar_upsert` when you need to confirm the runtime value that endpoints will actually see.",
          "If the result indicates cached data and you expected a fresh value, inspect cache state or invalidate cache before retesting dependent endpoints."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string",
                "description": "Application identifier."
              },
              "name": {
                "type": "string",
                "description": "Stored AppVar name, INCLUDING the `$_VAR_` prefix (for example `$_VAR_MY_CONFIG_VALUE`). The runtime never adds or strips the prefix: the stored name and the placeholder written in the endpoint configuration must match character for character, so pass the exact same string you used with `appvar_upsert`."
              },
              "environment": {
                "type": "string",
                "description": "Target environment (`dev`, `qa`, `prd`)."
              },
              "source": {
                "type": "string",
                "enum": [
                  "auto",
                  "cache",
                  "live"
                ],
                "description": "Resolution mode: `cache`, `live`, or `auto` (cache first, then live fallback)."
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp",
              "name"
            ]
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "environment": {
                "type": "string"
              },
              "source": {
                "type": "string"
              },
              "value": {}
            },
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "idapp",
            "value": "00000000-0000-0000-0000-000000000001",
            "type": 1
          },
          {
            "enabled": true,
            "key": "name",
            "value": "$_VAR_MY_CONFIG_VALUE",
            "type": 1
          },
          {
            "enabled": true,
            "key": "environment",
            "value": "prd",
            "type": 1
          },
          {
            "enabled": true,
            "key": "source",
            "value": "auto",
            "type": 1
          }
        ],
        "body": {
          "selection": 0
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "4fd224a5-9059-4929-a635-2c61f1af2f87",
      "rowkey": 20,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/app/var/effective",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Resolve effective AppVar value",
      "description": "Resolves one AppVar value for an app/environment and reports whether it came from cache snapshot or live DB.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "app,var,effective,resolve",
      "code": "fnAppVarsEffectiveResolve",
      "cache_time": 0,
      "createdAt": "2026-05-11T00:00:00.000Z",
      "updatedAt": "2026-05-11T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "endpoint_source_summary",
        "title": "Get Endpoint Source Summary",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns a compact source summary for one endpoint: code length, line count, and a configurable code preview — without downloading the full endpoint payload. Use this to quickly inspect endpoint logic before deciding whether to call 'endpoint_get_code' for the full source or 'read_endpoint_data' for the full configuration. Lighter than both alternatives.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idendpoint": "00000000-0000-0000-0000-000000000002",
          "preview_lines": 40
        },
        "notes": [
          "Prefer this over `read_endpoint_data` when the agent only needs a quick code preview or wants to estimate source size before requesting the full endpoint configuration."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "EndpointSourceSummaryRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "idendpoint"
            ],
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "UUID of the endpoint to summarize. Obtain it from 'app_endpoints_catalog' (when you know the application) or 'search_endpoints' (when you only have a name, path or keyword)."
              },
              "preview_lines": {
                "type": "integer",
                "description": "Number of source code lines to include in the preview (default: 40, max: 500).",
                "minimum": 1,
                "maximum": 500
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "sy3qevh9r",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idendpoint": "00000000-0000-0000-0000-000000000002",
              "preview_lines": 20
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "cuv7rmczz",
            "type": 1
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "0f9b28e3-5412-45dd-82f6-c5bf1778d104",
      "rowkey": 913,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/source/summary",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get Endpoint Source Summary",
      "description": "Returns a compact source summary for one endpoint, including code length, line count, and a preview without the full endpoint payload.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "endpoint,source,summary,preview",
      "code": "fnEndpointSourceSummaryById",
      "cache_time": 0,
      "createdAt": "2026-04-06T01:40:00.000Z",
      "updatedAt": "2026-04-06T01:40:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "upsert_mongodb_endpoint_handler",
        "title": "UPSERT MONGODB Endpoint",
        "description": "Thin wrapper over 'endpoint_upsert' that only renames fields (`mongo_code` → `code`, `mongo_config` → `custom_data`) and forces handler=MONGODB. It is intentionally NOT exposed as an MCP tool: it adds no capability over 'endpoint_upsert', it hides where the data really lands in the endpoint model, and it costs an extra internal request. Agents must call 'endpoint_upsert' with handler=MONGODB directly. The HTTP endpoint stays enabled for existing clients.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "May create, update, delete, restore, migrate, or invalidate application resources.",
        "safe_alternative": "Use a read-only catalog/search/status tool first to verify target ids and scope.",
        "notes": [
          "Retired from MCP on 2026-08-08: redundant with 'endpoint_upsert'.",
          "Field mapping this wrapper applied, for reference: `mongo_code` → `code`, `mongo_config` → `custom_data`.",
          "See the per-handler mapping table in the 'endpoint_upsert' description, or call 'handler_documentation' with handler=MONGODB."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "Endpoint identifier. Omit for INSERT; provide for UPDATE."
              },
              "enabled": {
                "type": "boolean",
                "description": "Whether the endpoint should be enabled."
              },
              "idapp": {
                "type": "string",
                "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                "description": "Application identifier. Accepts RFC UUID and legacy IDs already present in existing datasets."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Target environment."
              },
              "timeout": {
                "type": "integer",
                "minimum": 0,
                "description": "Execution timeout in seconds."
              },
              "resource": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300,
                "description": "HTTP resource path."
              },
              "method": {
                "type": "string",
                "enum": [
                  "GET",
                  "POST",
                  "PUT",
                  "PATCH",
                  "DELETE",
                  "OPTIONS",
                  "HEAD",
                  "QUERY"
                ],
                "description": "HTTP method for the endpoint."
              },
              "access": {
                "type": "integer",
                "enum": [
                  0,
                  1,
                  2,
                  3,
                  4
                ],
                "description": "Access level."
              },
              "title": {
                "type": "string",
                "maxLength": 200,
                "description": "Human-readable endpoint title."
              },
              "description": {
                "type": "string",
                "description": "Endpoint purpose description."
              },
              "price_by_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request in millicents."
              },
              "price_kb_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request KB in millicents."
              },
              "price_kb_response": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per response KB in millicents."
              },
              "keywords": {
                "type": "string",
                "description": "Search keywords."
              },
              "ctrl": {
                "$ref": "#/$defs/jsonValue"
              },
              "mongo_code": {
                "type": "string",
                "description": "JavaScript logic stored in endpoint_upsert.code for MONGODB handler."
              },
              "mongo_config": {
                "anyOf": [
                  {
                    "type": "object",
                    "properties": {
                      "uri": {
                        "type": "string",
                        "description": "MongoDB connection URI (e.g. mongodb+srv://user:pass@cluster.mongodb.net/database). If provided, host and port are ignored."
                      },
                      "host": {
                        "type": "string",
                        "description": "MongoDB server host (legacy, e.g. localhost)."
                      },
                      "port": {
                        "type": [
                          "integer",
                          "string"
                        ],
                        "description": "MongoDB server port (legacy, e.g. 27017)."
                      },
                      "dbName": {
                        "type": "string",
                        "description": "Target database name."
                      },
                      "user": {
                        "type": "string",
                        "description": "Database username."
                      },
                      "pass": {
                        "type": "string",
                        "description": "Database password."
                      },
                      "options": {
                        "type": "object",
                        "description": "Additional Mongoose connection options (e.g. ssl)."
                      }
                    },
                    "additionalProperties": true
                  },
                  {
                    "type": "string",
                    "description": "MongoDB connection URI string directly."
                  }
                ],
                "description": "MongoDB connection configuration object or URI string."
              },
              "custom_data": {
                "$ref": "#/$defs/jsonValue",
                "description": "Optional custom_data merged with mongo_config."
              },
              "cors": {
                "$ref": "#/$defs/jsonValue"
              },
              "cache_time": {
                "type": "integer",
                "minimum": 0,
                "description": "Cache time in seconds."
              },
              "mcp": {
                "$ref": "#/$defs/jsonValue"
              },
              "json_schema": {
                "$ref": "#/$defs/jsonValue"
              },
              "headers_test": {
                "$ref": "#/$defs/jsonValue"
              },
              "data_test": {
                "$ref": "#/$defs/jsonValue"
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp",
              "environment",
              "timeout",
              "resource",
              "method",
              "access",
              "title",
              "description",
              "price_by_request",
              "price_kb_request",
              "price_kb_response",
              "keywords",
              "mongo_code",
              "mongo_config",
              "cache_time"
            ],
            "$defs": {
              "jsonValue": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "string"
                  },
                  {
                    "type": "number"
                  },
                  {
                    "type": "integer"
                  },
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "mongowrapperquery01",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "<idapp-uuid>",
              "environment": "prd",
              "resource": "/mongo/users/find",
              "method": "POST",
              "access": 0,
              "title": "Mongo users find",
              "description": "MONGODB endpoint example",
              "timeout": 30,
              "cache_time": 0,
              "price_by_request": 1,
              "price_kb_request": 1,
              "price_kb_response": 1,
              "keywords": "mongodb,endpoint",
              "mongo_code": "const docs = await mongooseInstance.collection('users').find({}).toArray();\n$_RETURN_DATA_ = docs;",
              "mongo_config": {
                "uri": "mongodb://localhost:27017/my_database",
                "options": {}
              }
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "2f7a36f0-f45c-4a5f-95d5-0bc2bdb1e25a",
      "rowkey": 505,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/mongodb",
      "method": "POST",
      "handler": "JS",
      "access": 3,
      "title": "UPSERT MONGODB Handler Endpoint",
      "description": "Create or modify in OpenFusion API a MONGODB handler endpoint. [Not exposed via MCP: redundant with endpoint_upsert. Agents must use endpoint_upsert directly.]",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "mongodb,endpoint",
      "code": "const uF = uFetchAutoEnv.auto('/api/system/api/endpoint/auto', true);\nconst body = request.body || {};\nconst auth = request?.headers?.authorization || request?.headers?.Authorization || '';\nlet custom_data;\nif (typeof body.mongo_config === 'string' && body.mongo_config.trim().length > 0) {\n  custom_data = body.mongo_config.trim();\n} else {\n  custom_data = (body.custom_data && typeof body.custom_data === 'object' && !Array.isArray(body.custom_data)) ? { ...body.custom_data } : {};\n  if (body.mongo_config && typeof body.mongo_config === 'object' && !Array.isArray(body.mongo_config)) {\n    Object.assign(custom_data, body.mongo_config);\n  }\n}\n\nconst data = {\n  ...body,\n  handler: 'MONGODB',\n  code: body.mongo_code ?? body.code ?? '',\n  custom_data,\n};\n\ndelete data.mongo_code;\ndelete data.mongo_config;\n\nconst req1 = await uF.post({ data, headers: auth ? { authorization: auth } : undefined });\nconst resp = await req1.json();\n$_RETURN_DATA_ = resp;",
      "cache_time": 0,
      "createdAt": "2026-05-19T12:00:00.000Z",
      "updatedAt": "2026-05-19T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "user_login",
        "title": "User Login",
        "description": "Not exposed via MCP: authenticating a user is a browser/session flow, not an agent operation. Agents authenticate with the API key configured in the MCP server.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Issues an access token for a user account.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "username": {
                "type": "string",
                "description": "Nombre de usuario"
              },
              "password": {
                "type": "string",
                "description": "Contraseña del usuario"
              }
            },
            "additionalProperties": true,
            "title": "Login",
            "description": "Schema para validar credenciales de login",
            "required": [
              "username",
              "password"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "hl2so8w0j",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "871cd2ed-8456-4e5e-8ab5-b7724a908191",
      "rowkey": 736,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/login",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 0,
      "title": "System Login",
      "description": "User Login.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "login",
      "code": "fnLogin",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.723Z",
      "updatedAt": "2025-11-22T00:11:42.104Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "apps_catalog",
        "title": "List Application Catalog (Lightweight)",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns a lightweight list of applications: names, idapp, enabled status, description and the 'environments' array (environments with enabled endpoints, e.g. ['dev','prd']) — without nested endpoints or AppVars. Use this to discover idapp values, check which apps exist, or learn the environments an app can be linked to (e.g. when linking a Telegram group with /linkapp). This is the recommended first step to discover applications. To list the endpoints of one application continue with 'app_endpoints_catalog'; escalate to 'apps_list' or 'get_app_list_filters' only when you need the raw application columns or nested data.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "enabled": true,
          "limit": 50,
          "offset": 0
        },
        "notes": [
          "Prefer this over `apps_list` for initial discovery because the payload is smaller and excludes nested endpoint trees.",
          "Move to `apps_list` or `get_app_list_filters` only when you need nested endpoints, variables, or filter-driven inspection."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "app": {
                "type": "string",
                "description": "Application name filter, for example system or demo."
              },
              "enabled": {
                "type": "boolean",
                "description": "When true, only enabled applications are returned."
              },
              "limit": {
                "type": "integer",
                "minimum": 1,
                "description": "Maximum number of applications to return. Omit to return them all; when you send it, the response is truncated silently, so page with `offset` if you need the full list."
              },
              "offset": {
                "type": "integer",
                "minimum": 0,
                "description": "Number of applications to skip before returning results. Use it together with `limit` to page through the catalog."
              }
            },
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "p58z5v6tq",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "enabled": true,
              "limit": 50,
              "offset": 0
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "5a0dd410-6f0e-4839-b630-bebba38f9102",
      "rowkey": 557,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/apps/catalog",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get Apps Catalog",
      "description": "Returns a lightweight catalog of applications without nested endpoints or application variables.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "app,catalog,lightweight",
      "code": "fnGetAppsCatalog",
      "cache_time": 0,
      "createdAt": "2026-04-06T01:10:00.000Z",
      "updatedAt": "2026-04-06T01:10:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "bcf0e362-a454-4e47-85a0-772c4ddd3538",
      "rowkey": 227,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/information/dynamic",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "",
      "description": "",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetSystemInfoDynamic",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.722Z",
      "updatedAt": "2025-11-22T00:11:42.102Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "describe_table_structure",
        "title": "Describe Table Structure",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns table column metadata using explicit Sequelize connection settings provided in the request body.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "connection": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "database",
                  "dialect"
                ],
                "properties": {
                  "database": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Database name. For dialect `sqlite` this is the SQLite file path, used as `storage` when `storage` is not provided explicitly."
                  },
                  "username": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Database username. Not used by the `sqlite` dialect."
                  },
                  "password": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Database password. Not used by the `sqlite` dialect."
                  },
                  "dialect": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Sequelize dialect, for example `mssql`, `postgres`, `mysql` or `sqlite`."
                  },
                  "host": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Database server host or IP address. Not used by the `sqlite` dialect."
                  },
                  "port": {
                    "type": "integer",
                    "description": "Database server port. Optional."
                  },
                  "storage": {
                    "type": "string",
                    "minLength": 1,
                    "description": "SQLite storage file path. Required ONLY for dialect `sqlite`: Sequelize locates the database file by `storage`, not by `database`. When omitted for sqlite, the value of `database` is used as the storage path (so you can put the path in either field)."
                  },
                  "appName": {
                    "type": "string",
                    "description": "Optional client/application name for the database connection."
                  },
                  "dialectOptions": {
                    "type": "object",
                    "description": "Optional Sequelize dialectOptions object.",
                    "additionalProperties": true
                  },
                  "logging": {
                    "description": "Optional Sequelize logging flag or function.",
                    "oneOf": [
                      {
                        "type": "boolean"
                      },
                      {
                        "type": "string"
                      },
                      {
                        "type": "null"
                      },
                      {
                        "type": "object"
                      }
                    ]
                  }
                },
                "description": "Explicit Sequelize connection object. Do not nest `host` or `dialect` under `options`. For dialect `sqlite`, `database` is used as the file path; pass `storage` explicitly when the file path differs from `database`."
              },
              "table": {
                "type": "string",
                "minLength": 1,
                "description": "Target table name."
              },
              "schema": {
                "type": "string",
                "minLength": 1,
                "description": "Optional schema name for dialects that support schemas."
              }
            },
            "additionalProperties": false,
            "required": [
              "connection",
              "table"
            ]
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "ok": {
                "type": "boolean"
              },
              "dialect": {
                "type": "string"
              },
              "table": {
                "type": "string"
              },
              "schema": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "columns": {
                "type": "object",
                "additionalProperties": true
              }
            },
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "connection": {
                "database": "<database_name>",
                "username": "<db_user>",
                "password": "<db_password>",
                "dialect": "mssql",
                "host": "<db_host_or_ip>",
                "dialectOptions": {
                  "options": {
                    "requestTimeout": 600000
                  }
                }
              },
              "table": "<table_name>"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "{\n  \"ok\": true,\n  \"dialect\": \"mssql\",\n  \"table\": \"tbl_ClientesDatosExtra\",\n  \"schema\": null,\n  \"columns\": {\n    \"cde_tipo_idcliente\": {\n      \"type\": \"VARCHAR(2)\",\n      \"allowNull\": false,\n      \"defaultValue\": \"S\",\n      \"primaryKey\": false,\n      \"autoIncrement\": false,\n      \"comment\": null\n    },\n    \"cde_numero_idcliente\": {\n      \"type\": \"VARCHAR(20)\",\n      \"allowNull\": false,\n      \"defaultValue\": null,\n      \"primaryKey\": false,\n      \"autoIncrement\": false,\n      \"comment\": null\n    },\n    \"cde_cupo_maximo_relacionados\": {\n      \"type\": \"DECIMAL\",\n      \"allowNull\": false,\n      \"defaultValue\": null,\n      \"primaryKey\": false,\n      \"autoIncrement\": false,\n      \"comment\": null\n    },\n    \"cde_caducidad_cedula\": {\n      \"type\": \"DATETIME\",\n      \"allowNull\": false,\n      \"defaultValue\": null,\n      \"primaryKey\": false,\n      \"autoIncrement\": false,\n      \"comment\": null\n    },\n    \"cde_validez_representante_legal\": {\n      \"type\": \"DATETIME\",\n      \"allowNull\": false,\n      ",
          "sizeKBResponse": "1.34"
        }
      },
      "idendpoint": "9a4e24c9-f563-42b2-b7db-b4bc4b03c5c1",
      "rowkey": 209,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/db/table/structure",
      "method": "POST",
      "handler": "JS",
      "access": 2,
      "title": "Describe Database Table Structure",
      "description": "Receives explicit Sequelize connection parameters in the request body and returns the structure of a target table.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "sequelize,table,structure,metadata",
      "code": "const rawPayload = request.body && request.body.json ? request.body.json : (request.body || {});\nconst payload = rawPayload && typeof rawPayload === \"object\" && rawPayload.code && typeof rawPayload.code === \"object\"\n  ? rawPayload.code\n  : rawPayload;\n\nconst connection = payload.connection;\nconst table = payload.table;\nconst schema = payload.schema;\n\nconst isSqlite = typeof connection?.dialect === \"string\" && connection.dialect.trim().toLowerCase() === \"sqlite\";\n// SQLite: Sequelize localiza el archivo por `options.storage` y no necesita usuario, password ni host.\nconst requiredConnectionFields = isSqlite\n  ? [\"database\", \"dialect\"]\n  : [\"database\", \"username\", \"password\", \"dialect\", \"host\"];\n\nif (!payload || typeof payload !== \"object\" || Array.isArray(payload)) {\n  $_EXCEPTION_(\"Invalid request body for describe_table_structure.\", {\n    expected_body: {\n      connection: {\n        database: \"string\",\n        username: \"string\",\n        password: \"string\",\n        dialect: \"string\",\n        host: \"string\",\n        port: \"number (optional)\",\n        appName: \"string (optional)\",\n        dialectOptions: \"object (optional)\",\n        logging: \"boolean|function (optional)\"\n      },\n      table: \"string\",\n      schema: \"string (optional)\"\n    }\n  }, 400);\n}\n\nif (!connection || typeof connection !== \"object\" || Array.isArray(connection)) {\n  $_EXCEPTION_(\"Missing required 'connection' object in request body.\", {\n    expected_body: {\n      connection: {\n        database: \"string\",\n        username: \"string\",\n        password: \"string\",\n        dialect: \"string\",\n        host: \"string\",\n        port: \"number (optional)\"\n      },\n      table: \"string\",\n      schema: \"string (optional)\"\n    }\n  }, 400);\n}\n\nconst missingFields = requiredConnectionFields.filter((field) => {\n  const value = connection[field];\n  return typeof value !== \"string\" || value.trim().length === 0;\n});\n\nif (missingFields.length > 0) {\n  $_EXCEPTION_(\"Missing required connection fields for describe_table_structure.\", {\n    missing: missingFields.map((field) => `connection.${field}`),\n    expected_body: {\n      connection: {\n        database: \"string\",\n        username: \"string\",\n        password: \"string\",\n        dialect: \"string\",\n        host: \"string\",\n        port: \"number (optional)\",\n        appName: \"string (optional)\",\n        dialectOptions: \"object (optional)\",\n        logging: \"boolean|function (optional)\"\n      },\n      table: \"string\",\n      schema: \"string (optional)\"\n    }\n  }, 400);\n}\n\nif (typeof table !== \"string\" || table.trim().length === 0) {\n  $_EXCEPTION_(\"Missing required 'table' value in request body.\", {\n    expected_body: {\n      connection: {\n        database: \"string\",\n        username: \"string\",\n        password: \"string\",\n        dialect: \"string\",\n        host: \"string\"\n      },\n      table: \"string\",\n      schema: \"string (optional)\"\n    }\n  }, 400);\n}\n\nif (schema !== undefined && (typeof schema !== \"string\" || schema.trim().length === 0)) {\n  $_EXCEPTION_(\"Invalid 'schema' value. When provided, it must be a non-empty string.\", {\n    received_type: typeof schema\n  }, 400);\n}\n\nconst sequelizeConfig = {\n  ...connection,\n  database: connection.database.trim(),\n  username: typeof connection.username === \"string\" ? connection.username.trim() : \"\",\n  password: typeof connection.password === \"string\" ? connection.password.trim() : \"\",\n  dialect: connection.dialect.trim(),\n  host: typeof connection.host === \"string\" ? connection.host.trim() : \"\"\n};\n\n// SQLite no usa `database` como nombre de BBDD: el archivo se localiza con `options.storage`.\n// Si no se pasó `storage` explícito, se usa `database` como ruta del archivo.\nif (sequelizeConfig.dialect === \"sqlite\" && !sequelizeConfig.storage) {\n  sequelizeConfig.storage = sequelizeConfig.database;\n}\n\nconst db = new sequelize.Sequelize(\n  sequelizeConfig.database,\n  sequelizeConfig.username,\n  sequelizeConfig.password,\n  sequelizeConfig\n);\n\ntry {\n  await db.authenticate();\n  const queryInterface = db.getQueryInterface();\n  const normalizedSchema = typeof schema === \"string\" ? schema.trim() : null;\n  const normalizedTable = table.trim();\n  const tableRef = normalizedSchema ? { tableName: normalizedTable, schema: normalizedSchema } : normalizedTable;\n  const columns = await queryInterface.describeTable(tableRef);\n\n  $_RETURN_DATA_ = {\n    ok: true,\n    dialect: db.getDialect(),\n    table: normalizedTable,\n    schema: normalizedSchema,\n    columns\n  };\n} catch (error) {\n  $_EXCEPTION_(\"Unable to describe table structure.\", {\n    message: error && error.message ? error.message : \"Unknown error\"\n  }, 500);\n} finally {\n  await db.close();\n}",
      "cache_time": 30,
      "createdAt": "2026-03-31T03:05:09.916Z",
      "updatedAt": "2026-03-31T04:35:26.051Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {}
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "get_app_list",
        "title": "Get Application List",
        "description": "Not exposed via MCP: this endpoint runs the very same function as 'apps_list' (fnGetApps -> getAllApps), so it was an exact duplicate under a second name. Its endpoint is disabled too. Use 'apps_catalog' for discovery or 'apps_list' when you need the raw application columns.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "notes": [
          "Retired on 2026-08-08: duplicate of 'apps_list' (same handler function, same response).",
          "The accurate description this tool used to carry — 'returns the applications without their endpoints' — was moved to 'apps_list', where it actually belongs."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "uppcvcn8w",
            "type": 1
          }
        ],
        "body": {
          "selection": 0
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": "-1"
        }
      },
      "idendpoint": "55bdde78-051e-4844-a4b2-089f122f616e",
      "rowkey": 240,
      "enabled": false,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/app/list",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get Apps",
      "description": "It returns the list of registered applications, but does not return the endpoints associated with each app.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "app",
      "code": "fnGetApps",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.725Z",
      "updatedAt": "2025-11-22T00:11:42.110Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "app_data",
        "title": "Get Application data",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns the raw Application row for the provided `idapp`: inventory columns only. The signing key (`jwt_key`) and the legacy `vars` / `params` blobs are never returned, so there is nothing sensitive to log here. It does not include endpoints or expanded AppVars — use 'app_endpoints_catalog' and 'app_vars_catalog' for those.\nIf you only need the name, description or enabled state, 'apps_catalog' returns the same applications.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idapp": "00000000-0000-0000-0000-000000000001"
        }
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "IdAppRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "idapp"
            ],
            "properties": {
              "idapp": {
                "type": "string",
                "minLength": 1,
                "maxLength": 100,
                "description": "Application identifier"
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "4vopa0uge",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "00000000-0000-0000-0000-000000000001"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "cakdvivmt",
            "type": 1
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "410321a2-3930-4545-963d-b47f90fdbff4",
      "rowkey": 50,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/app",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "It obtains data from the Application",
      "description": "Returns the main Application record for the provided `idapp`.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnAppGetById",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2025-11-22T00:11:42.112Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3,
          "level": 0
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "get_system_logs",
        "title": "Get System Logs",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nSearches logs with optional filters. Prefer trace_id to follow a single execution trace across requests and errors.\nThe response is a BARE ARRAY of log rows (no envelope like {data: [...]}); rows come ordered by timestamp descending by default and each row is a flat object whose JSON columns (query, body, params, req_headers, res_headers, response_data, message) are already parsed.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "trace_id": "trace-id-example",
          "limit": 50,
          "orderDirection": "DESC"
        },
        "notes": [
          "Prefer `trace_id` as the first filter when investigating one failing execution path.",
          "When using date windows, send `start_date` and `end_date` together to keep the range explicit.",
          "Use `last_hours` for quick recent searches and reserve broad unfiltered scans for exceptional cases because log volume can be high.",
          "Use `environment` (dev/qa/prd) to scope logs to a single environment; omit it to search across all environments.",
          "Use `status_code` to list recent errors: an exact code (e.g. 502), a group (\"4xx\", \"5xx\"), or a comma-separated list (\"502,404\"). Combine with `last_hours` and `orderDirection=DESC` to get the most recent errors first. `lightweight` defaults to true, so rows come compact (status_code, trace_id, url, timestamp, response_time, method) without headers/payloads; set `lightweight=false` — via query string (`?lightweight=false`) or JSON body (`{\"lightweight\":false}`) — only when you need the full request/response metadata: `user_agent`, `client`, `query`, `body`, `params`, `req_headers`, `res_headers`, `response_data` and the structured `message` column.",
          "Use `event` to filter structured logs by `message.event` instead of scanning payloads client-side. To verify a bot started, combine `idendpoint=<idbot>` with `event=bot_started`; to diagnose one that did not, use `event=bot_token_error,bot_startup_error,bot_auto_disabled`.",
          "`lightweight=true` omits the heavy columns (`message`, `req_headers`, `res_headers`, `query`, `body`, `params`, `response_data`) from the response but `event` still filters correctly, so the two combine safely."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "idapp": {
                "type": "string",
                "description": "Application UUID. If provided, filters logs by app."
              },
              "last_hours": {
                "type": "integer",
                "minimum": 1,
                "description": "Last N hours from now."
              },
              "start_date": {
                "type": "string",
                "description": "Start datetime (inclusive). Use together with end_date."
              },
              "end_date": {
                "type": "string",
                "description": "End datetime (inclusive). Use together with start_date."
              },
              "idendpoint": {
                "type": "string",
                "description": "Endpoint UUID. Ignored when idapp is provided."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Target endpoint environment. If provided, filters logs by environment (logs recorded before this column existed are treated as 'prd')."
              },
              "log_level": {
                "type": "integer",
                "enum": [
                  0,
                  1,
                  2,
                  3
                ],
                "description": "Log verbosity level: 0=Disabled (no logs), 1=Basic (minimal events), 2=Normal (includes params/query/body), 3=Full (includes headers and response payload)."
              },
              "method": {
                "type": "string",
                "description": "HTTP method (GET, POST, PUT, PATCH, DELETE)."
              },
              "status_code": {
                "type": ["integer", "string"],
                "description": "HTTP status code filter. Accepts an exact code (404 or \"404\"), a group (\"4xx\", \"5xx\"), or a comma-separated list of codes and/or groups (\"502,404\", \"4xx,5xx\"). Omit to return all status codes."
              },
              "event": {
                "type": "string",
                "minLength": 1,
                "description": "Filter structured logs by their `message.event` name. Accepts one event or a comma-separated list (\"bot_started,bot_startup_error\"). Bot events: bot_started, bot_token_error, bot_startup_error, bot_runtime_error, bot_worker_crash, bot_auto_disabled, bot_restarting, bot_start_retry_scheduled, bot_start_deferred, bot_manage_error."
              },
              "limit": {
                "type": "integer",
                "minimum": 1,
                "maximum": 999999,
                "default": 1000,
                "description": "Maximum records to return."
              },
              "offset": {
                "type": "integer",
                "minimum": 0,
                "default": 0,
                "description": "Pagination offset."
              },
              "order": {
                "type": "string",
                "default": "timestamp",
                "description": "Field used for sorting."
              },
              "orderDirection": {
                "type": "string",
                "enum": [
                  "ASC",
                  "DESC"
                ],
                "default": "DESC",
                "description": "Sort direction."
              },
              "trace_id": {
                "type": "string",
                "minLength": 1,
                "description": "Primary correlation key for diagnostics. Use this to trace a full error chain and execution path for one request across endpoint interactions."
              },
              "lightweight": {
                "type": "boolean",
                "default": true,
                "description": "When true (default), omits the large columns (user_agent, client, req_headers, res_headers, query, body, params, response_data, message) to keep the response compact and save agent tokens. Set false only when you need request inputs (query/body/params), headers or structured messages — rows then include whatever the endpoint's ctrl.log level actually captured: query/params from level 2, headers/response_data from level 3 (level 1 rows keep those columns null)."
              },
              "raw": {
                "type": "boolean",
                "default": true,
                "description": "Return plain objects instead of Sequelize instances."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "array",
            "description": "Bare array of log rows ordered by timestamp DESC by default (no {data: []} envelope). With lightweight=true only the compact columns are returned; with lightweight=false the full columns are added, matching what the endpoint's ctrl.log level actually captured (null where the level did not capture them).",
            "items": {
              "type": "object",
              "additionalProperties": true,
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Log row UUID."
                },
                "timestamp": {
                  "type": "string",
                  "description": "Recording time (ISO)."
                },
                "idapp": {
                  "type": ["string", "null"],
                  "description": "Application UUID."
                },
                "idendpoint": {
                  "type": ["string", "null"],
                  "description": "Endpoint UUID that generated the log."
                },
                "trace_id": {
                  "type": ["string", "null"],
                  "description": "Correlation key of the execution."
                },
                "url": {
                  "type": "string",
                  "description": "Requested URL."
                },
                "method": {
                  "type": "string",
                  "description": "HTTP method."
                },
                "status_code": {
                  "type": "integer",
                  "description": "HTTP status code."
                },
                "environment": {
                  "type": ["string", "null"],
                  "description": "Environment (dev/qa/prd); null when recorded before the column existed."
                },
                "log_level": {
                  "type": "integer",
                  "enum": [1, 2, 3],
                  "description": "Level applied to this log: 1=Basic, 2=Normal, 3=Full."
                },
                "response_time": {
                  "type": "integer",
                  "description": "Server processing time in ms."
                },
                "user_agent": {
                  "type": ["string", "null"],
                  "description": "User-Agent request header (only returned with lightweight=false)."
                },
                "client": {
                  "type": ["string", "null"],
                  "description": "Requesting client host (only returned with lightweight=false)."
                },
                "query": {
                  "type": ["object", "null"],
                  "description": "Parsed URL query string. Non-null only for logs captured at level 2 or 3 (only returned with lightweight=false)."
                },
                "body": {
                  "type": ["object", "null"],
                  "description": "Parsed request body. Non-null only for logs captured at level 2 or 3 (only returned with lightweight=false)."
                },
                "params": {
                  "type": ["object", "null"],
                  "description": "Parsed path parameters. Non-null only for logs captured at level 2 or 3 (only returned with lightweight=false)."
                },
                "req_headers": {
                  "type": ["object", "null"],
                  "description": "Request headers (only returned with lightweight=false, populated at level 3)."
                },
                "res_headers": {
                  "type": ["object", "null"],
                  "description": "Response headers (only returned with lightweight=false, populated at level 3)."
                },
                "response_data": {
                  "type": ["object", "null"],
                  "description": "Captured response payload (only returned with lightweight=false, populated at level 3)."
                },
                "message": {
                  "type": ["object", "null"],
                  "description": "Structured message, usually carrying an `event` field (only returned with lightweight=false, populated at level 3)."
                }
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1,
          "MimeType": ""
        }
      },
      "idendpoint": "c10b1812-8b25-4b16-adb9-bf7ac8134f76",
      "rowkey": 755,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/log",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get System Logs",
      "description": "Returns logs with optional filters, including environment (dev/qa/prd). Use trace_id for end-to-end troubleshooting and error-chain analysis.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "logs,trace_id,diagnostics,errors,monitoring,system",
      "code": "fnGetLogs",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.722Z",
      "updatedAt": "2025-11-22T00:11:42.101Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3,
          "level": 0
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "audit_log_search",
        "title": "Search User Action Audit Log",
        "description": "READ ONLY: This tool does not modify persistent data.\nThe response is an ENVELOPE, not an array: the matching rows are under `rows`, and alongside them come `total` (matches before limit/offset), `limit` and `offset`. Count `rows.length` for the page you received, not `total`.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nSearches the user-action audit trail (ofapi_audit_log) with optional filters: actor_kind (user/apikey/system), actor_username, action (login, login_failed, logout, create, update, delete, enable, disable, restore, bulk_delete), entity_type (app, appvar, endpoint, bot, interval_task, user, apiclient, apikey), entity_id, idapp, environment (dev/qa/prd), target_username, status, idclient, and the time window from/to. All filters combine as AND. Paginated with limit (max 200, default 50) and offset.\nThe response is an ENVELOPE, not a bare list: `{ rows, total, offset, limit }`, where `total` is the number of rows matching the filters across all pages, not the length of `rows`. Each row in `rows` is lightweight: it excludes the before/after snapshots; pass the row `id` to this same tool to get the full entry with sanitized before_data/after_data.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "entity_type": "app",
          "action": "create",
          "limit": 50
        },
        "notes": [
          "The audit trail only records USER actions executed through the system endpoints (everything in this catalog). It is not a substitute for ofapi_log.",
          "Rows are append-only: nothing edits or deletes an audit entry except the configurable retention pruning.",
          "Sensitive values (passwords, tokens, AppVar values) are persisted redacted as \"[REDACTED]\".",
          "To inspect what changed in one operation, get the row by id to read before_data/after_data.",
          "Use trace_id to correlate an audit row with the underlying ofapi_log trace for the same request."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "id": {
                "type": "integer",
                "description": "Audit row id. When provided, returns the full entry (with sanitized before_data/after_data) instead of a list."
              },
              "actor_username": {
                "type": "string",
                "description": "Exact username of the actor (system user or API client) that executed the action."
              },
              "actor_kind": {
                "type": "string",
                "enum": [
                  "user",
                  "apikey",
                  "system"
                ],
                "description": "Kind of actor."
              },
              "action": {
                "type": "string",
                "enum": [
                  "login",
                  "login_failed",
                  "logout",
                  "create",
                  "update",
                  "delete",
                  "enable",
                  "disable",
                  "restore",
                  "bulk_delete"
                ],
                "description": "Audited action."
              },
              "entity_type": {
                "type": "string",
                "enum": [
                  "app",
                  "appvar",
                  "endpoint",
                  "bot",
                  "interval_task",
                  "user",
                  "apiclient",
                  "apikey"
                ],
                "description": "Type of audited entity."
              },
              "entity_id": {
                "type": "string",
                "description": "Exact primary key of the entity as string."
              },
              "idapp": {
                "type": "string",
                "description": "Application UUID owner of the entity."
              },
              "idclient": {
                "type": "string",
                "description": "API client UUID that executed the action."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Environment of the entity."
              },
              "target_username": {
                "type": "string",
                "description": "Username affected by the action (e.g. login or password reset target)."
              },
              "status": {
                "type": "boolean",
                "description": "true = action succeeded, false = action failed."
              },
              "from": {
                "type": "string",
                "description": "Start datetime (inclusive) for the timestamp window. Use together with to."
              },
              "to": {
                "type": "string",
                "description": "End datetime (inclusive) for the timestamp window. Use together with from."
              },
              "limit": {
                "type": "integer",
                "minimum": 1,
                "maximum": 200,
                "default": 50,
                "description": "Maximum records to return."
              },
              "offset": {
                "type": "integer",
                "minimum": 0,
                "default": 0,
                "description": "Pagination offset."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "entity_type": "app",
              "limit": 50
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "5a6b7c8d-9e0f-1234-abcd-ef12345678ab",
      "rowkey": 907,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/audit/log",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Search User Action Audit Log",
      "description": "Returns user-action audit trail entries with optional filters and pagination (lightweight rows); pass an `id` to get a full entry with sanitized before/after snapshots.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "audit,auditoria,log,security,trace,user actions,activity",
      "code": "fnAuditLogSearch",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.722Z",
      "updatedAt": "2025-11-22T00:11:42.101Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3,
          "level": 0
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "audit_log_stats",
        "title": "Audit Log Stats",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns aggregate counts of the user-action audit trail over a window: total events and failures, plus groupings by action, actor_username and entity_type.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "last_days": 7
        },
        "notes": [
          "Defaults to the last 30 days; use `last_days` to shrink or widen the window.",
          "Fast aggregate over ofapi_audit_log; use audit_log_search for the underlying rows."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "last_days": {
                "type": "integer",
                "minimum": 1,
                "maximum": 3650,
                "default": 30,
                "description": "Number of days in the aggregation window."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "last_days": 7
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "6b7c8d9e-0f1a-2345-bcde-f123456789bc",
      "rowkey": 908,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/audit/log/stats",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Audit Log Stats",
      "description": "Aggregate counts of the user-action audit trail over a window (default last 30 days).",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "audit,auditoria,stats,count,summary,user actions",
      "code": "fnAuditLogStats",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.722Z",
      "updatedAt": "2025-11-22T00:11:42.101Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "endpoint_get_code",
        "title": "Get Endpoint Source Code",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns ONLY the source code and basic metadata of a specific endpoint, identified by `idendpoint`. Much lighter than 'read_endpoint_data' — use this when you need to read or modify the logic of an existing endpoint without downloading the full configuration (json_schema, data_test, ctrl, etc.).\nTo find the `idendpoint`: use 'app_endpoints_catalog' when you know the application, or 'search_endpoints' when you only have a name, path or keyword. Do NOT call 'read_endpoint_data' to discover it — that tool already requires the `idendpoint`; it is the next step when you need the full configuration rather than just the code.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "EndpointGetCodeRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "idendpoint"
            ],
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "UUID of the endpoint whose source code you want to retrieve."
              }
            }
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string"
              },
              "idapp": {
                "type": "string"
              },
              "resource": {
                "type": "string"
              },
              "method": {
                "type": "string"
              },
              "handler": {
                "type": "string"
              },
              "environment": {
                "type": "string"
              },
              "enabled": {
                "type": "boolean"
              },
              "code": {
                "type": [
                  "string",
                  "null"
                ],
                "description": "Raw source code of the endpoint."
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idendpoint": "00000000-0000-0000-0000-000000000001"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "b1c2d3e4-f5a6-7890-abcd-ef1234567892",
      "rowkey": 567,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/code",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get Endpoint Source Code",
      "description": "Returns only the source code field of a specific endpoint by idendpoint.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "code,source,endpoint",
      "code": "fnEndpointGetCode",
      "cache_time": 0,
      "createdAt": "2026-04-30T12:00:00.000Z",
      "updatedAt": "2026-04-30T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "validate_endpoint_code",
        "title": "Validate Endpoint Code",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nThe risk depends entirely on `dry_run`. With `dry_run: false` (the default) this is a pure static analysis of the source: nothing is executed and nothing is written, so it is safe to call freely. With `dry_run: true` the code IS EXECUTED in the real sandbox, with real network and database access, exactly like 'execute_endpoint_test' — any write the code performs actually happens. Only set `dry_run: true` with explicit user authorization and after reading what the code does.\nAnalyzes the JS source of a handler (JS, MONGODB) looking for calls to outdated or renamed library APIs (for example `uFetch.GET` -> `uFetch.get`). Returns the findings marked as autofixable or requiring manual review, plus the auto-fixed code when applicable; with `dry_run: true` it additionally captures the runtime deprecation warnings the execution produces.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "With `dry_run: false` there are no side effects: the code is only parsed. With `dry_run: true` the code runs for real and whatever it writes to databases, files or third-party services persists.",
        "safe_alternative": "Call it with `dry_run: false` for the static analysis, which answers most questions without executing anything.",
        "notes": [
          "Confirmation is requested because the tool CAN execute code (dry_run: true). With the default dry_run: false the call is a pure static analysis: no confirmation friction is needed and nothing runs."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "ValidateEndpointCodeRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "handler",
              "code"
            ],
            "properties": {
              "handler": {
                "type": "string",
                "enum": [
                  "JS",
                  "MONGODB"
                ],
                "description": "Handler type of the endpoint whose code is being validated."
              },
              "code": {
                "type": "string",
                "description": "JS source code to analyze."
              },
              "custom_data": {
                "type": "object",
                "description": "Optional custom_data associated with the endpoint."
              },
              "dry_run": {
                "type": "boolean",
                "description": "If true, executes the code in the real sandbox to capture runtime deprecation warnings."
              },
              "app_vars": {
                "type": "object",
                "description": "Optional app variables to expose to the sandbox during dry_run."
              }
            }
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "applicable": {
                "type": "boolean"
              },
              "handler": {
                "type": "string"
              },
              "findings": {
                "type": "array"
              },
              "autofixed": {
                "type": "boolean"
              },
              "fixed_code": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "requires_manual_review": {
                "type": "array"
              },
              "dry_run": {
                "type": "object"
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "handler": "JS",
              "code": "uFetch.GET({url:\"https://example.com\"});",
              "dry_run": false
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "b1c2d3e4-f5a6-7890-abcd-ef1234567897",
      "rowkey": 601,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/validation/endpoint-code",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Validate Endpoint Code",
      "description": "Analyzes the JS code of an endpoint for outdated library APIs and reports the available autofixes.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "validation,code,ufetch,deprecated,migration",
      "code": "fnValidateEndpointCode",
      "cache_time": 0,
      "createdAt": "2026-08-01T12:00:00.000Z",
      "updatedAt": "2026-08-01T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "execute_endpoint_test",
        "title": "Execute Endpoint Test",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nRUNS THE ENDPOINT FOR REAL. This is not a simulation: the endpoint executes against its real databases and external services, so testing a POST, PUT, PATCH or DELETE endpoint inserts, updates or deletes real data, sends real messages and calls real third-party APIs. There is no rollback. Of the methods this tool accepts, only GET and QUERY are safe to run unattended; POST, PUT, PATCH and DELETE all write for real, so for those confirm with the user first.\nExecutes the endpoint via an internal HTTP call and returns status_code, response_time_ms and the response body — useful to verify an endpoint you just created or modified.\nSimplest usage: provide only `idendpoint`. The tool auto-resolves the app name, resource, method AND environment from the database, so you test the endpoint in the environment it actually lives in. To test a different environment, set `environment` explicitly. If you test by explicit `app` + `resource` (no idendpoint) and omit `environment`, the default is 'dev'. When `idendpoint` is omitted and you send `payload`, always send `method` too.\nDANGER: testing the `prd` (production) environment runs real writes against production data with no rollback. Confirm with the user before targeting `prd`; prefer a dev or qa environment when one exists. A warning is included in the result whenever the resolved environment is `prd`.\nBuild the payload yourself: read the endpoint's expected parameters first (e.g. with 'read_endpoint_data' or 'app_endpoints', looking at its json_schema) and pass them via `payload`, `query_params`, `headers` and/or `bearer_token`. The endpoint's saved `data_test` is NEVER used automatically; it is only inherited if you explicitly set `use_data_test_fallback: true`, which is discouraged and emits a severe warning on `prd` because the saved test payload may be inappropriate or destructive.\nYou can also pass `timeout_ms` to cap the wait (default 300000 ms / 5 minutes, maximum 600000 ms / 10 minutes; a test reaching the limit returns HTTP 504), and `bearer_token` for authenticated, non-public endpoints.\nThe result includes the resolved query params, payload, headers, payload source, warnings and the serialized request body actually sent, so request forwarding can be debugged without writing local scripts. When `idendpoint` was resolved, the target_endpoint output field also returns the endpoint's environment, json_schema and whether a data_test exists.\nExample (GET with idendpoint): {\"idendpoint\": \"<uuid>\", \"environment\": \"dev\"}.\nExample (POST by idendpoint): {\"idendpoint\": \"<uuid>\", \"environment\": \"dev\", \"payload\": {\"name\": \"test\"}}.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Executes the target endpoint with real effects: any write the endpoint performs (database rows, files, messages, third-party API calls) actually happens and cannot be undone from here. Read-only endpoints (GET, QUERY) have no persistent effect.",
        "safe_alternative": "Inspect the logic and expected parameters first with 'endpoint_get_code' and 'read_endpoint_data' (its json_schema), check the code statically with 'validate_endpoint_code' (`dry_run: false`), and prefer running the test against a dev or qa environment before prd."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "ExecuteEndpointTestRequest",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "UUID of the endpoint to test. Auto-resolves app, resource, method AND environment. Recommended over explicit fields."
              },
              "app": {
                "type": "string",
                "description": "App name (required only when idendpoint is not provided)."
              },
              "resource": {
                "type": "string",
                "description": "Endpoint resource path (required only when idendpoint is not provided)."
              },
              "method": {
                "type": "string",
                "enum": [
                  "GET",
                  "POST",
                  "PUT",
                  "PATCH",
                  "DELETE",
                  "QUERY"
                ],
                "default": "GET",
                "description": "HTTP method (auto-resolved from idendpoint if omitted). When using explicit 'app' + 'resource' together with 'payload', send this field explicitly."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "default": "dev",
                "description": "Target environment. If `idendpoint` is provided and this field is omitted, defaults to that endpoint's own environment. If `idendpoint` is omitted, defaults to 'dev'. Testing 'prd' modifies production data and requires explicit confirmation."
              },
              "payload": {
                "anyOf": [
                  {
                    "type": "string"
                  },
                  {
                    "type": "number"
                  },
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "object",
                    "additionalProperties": true
                  },
                  {
                    "type": "array"
                  },
                  {
                    "type": "null"
                  }
                ],
                "description": "Request body to send for POST / PUT / PATCH / DELETE requests. Provide the body yourself matching the endpoint's json_schema; the endpoint's saved data_test is only used if you explicitly enable `use_data_test_fallback`, which is discouraged and unsafe on prd. The inherited body is the one stored in `data_test.body.json.code`; a `data_test` whose root holds a raw body (the legacy shape, normalized on save) contributes no payload. If you send 'payload': null explicitly, the tool will not inherit the saved data_test body for that execution."
              },
              "headers": {
                "type": "object",
                "additionalProperties": {
                  "type": "string"
                },
                "description": "Optional request headers to send explicitly. Use this instead of relying on saved headers_test metadata."
              },
              "query_params": {
                "type": "object",
                "additionalProperties": {
                  "type": "string"
                },
                "description": "Query string parameters (key-value pairs)."
              },
              "use_data_test_fallback": {
                "type": "boolean",
                "default": false,
                "description": "Defaults false. When true, missing payload/query_params/headers can be inherited from the endpoint's saved data_test (its `body.json.code` gives the payload, its `query` and `headers` rows the rest) and headers_test metadata. Discouraged because the saved data_test may be inappropriate or destructive; never rely on it for prd (a severe warning is emitted). Prefer providing your own payload."
              },
              "bearer_token": {
                "type": [
                  "string",
                  "null"
                ],
                "description": "Bearer token for authenticated endpoints. Omit for public endpoints."
              },
              "timeout_ms": {
                "type": "integer",
                "minimum": 500,
                "maximum": 600000,
                "default": 300000,
                "description": "Request timeout in milliseconds. Default: 300000 (5 minutes); maximum: 600000 (10 minutes). Lower it when you want the test to give up early; a test that hits the limit returns HTTP 504."
              }
            }
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "tested_url": {
                "type": "string",
                "description": "The internal URL that was called."
              },
              "method": {
                "type": "string"
              },
              "status_code": {
                "type": "integer"
              },
              "response_time_ms": {
                "type": "integer"
              },
              "success": {
                "type": "boolean"
              },
              "resolved_inputs": {
                "type": "object",
                "description": "Resolved request inputs used by the tool, including query params, payload, headers, and serialized body.",
                "properties": {
                  "from_data_test": {
                    "type": "object",
                    "properties": {
                      "query_params": {
                        "type": "boolean"
                      },
                      "payload": {
                        "type": "boolean"
                      },
                      "headers": {
                        "type": "boolean"
                      }
                    }
                  },
                  "query_params": {
                    "type": "object",
                    "additionalProperties": true
                  },
                  "payload": {
                    "description": "Payload object or array resolved for the request body."
                  },
                  "payload_source": {
                    "type": "string",
                    "description": "Indicates whether the final payload came from the explicit input, saved data_test metadata, or no payload was used."
                  },
                  "headers": {
                    "type": "object",
                    "additionalProperties": {
                      "type": "string"
                    }
                  },
                  "serialized_body": {
                    "type": [
                      "string",
                      "null"
                    ],
                    "description": "Exact body string sent over HTTP after serialization."
                  },
                  "warnings": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "Non-fatal diagnostics explaining fallback decisions or ignored payload cases."
                  }
                }
              },
              "response": {
                "description": "The actual response from the endpoint (JSON or text)."
              },
              "target_endpoint": {
                "type": "object",
                "description": "Resolved target endpoint metadata (only present when an endpoint was resolved).",
                "properties": {
                  "idendpoint": {
                    "type": "string"
                  },
                  "app": {
                    "type": "string"
                  },
                  "resource": {
                    "type": "string"
                  },
                  "method": {
                    "type": "string"
                  },
                  "environment": {
                    "type": "string"
                  },
                  "title": {
                    "type": "string"
                  },
                  "data_test_present": {
                    "type": "boolean"
                  },
                  "json_schema": {
                    "description": "The endpoint's published json_schema (if any), useful to build the payload."
                  }
                }
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idendpoint": "00000000-0000-0000-0000-000000000001",
              "environment": "prd"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "b1c2d3e4-f5a6-7890-abcd-ef1234567894",
      "rowkey": 193,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 600,
      "resource": "/api/endpoint/test",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Execute Endpoint Test",
      "description": "Executes an endpoint via internal HTTP and returns status, response time, and response body.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "test,execute,verify,endpoint",
      "code": "fnEndpointTest",
      "cache_time": 0,
      "createdAt": "2026-04-30T12:00:00.000Z",
      "updatedAt": "2026-04-30T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "endpoint_delete",
        "title": "Delete Endpoint",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nPermanently deletes an endpoint from the database and registry.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Permanently removes the endpoint from the database and from the routing registry. Its resource path stops responding immediately for every caller, and any interval task bound to it is removed with it.",
        "safe_alternative": "Disable the endpoint instead by calling 'endpoint_upsert' with `enabled: false`, which stops it serving traffic while keeping the code and configuration recoverable."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "UUID of the endpoint to delete."
              }
            },
            "required": [
              "idendpoint"
            ]
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "success": { "type": "boolean", "description": "True when the endpoint was found and removed." },
              "deleted": { "type": "boolean", "description": "True when the row was actually deleted." },
              "idendpoint": { "type": "string", "description": "The endpoint that was removed." }
            },
            "required": ["success"]
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "b1c2d3e4-f5a6-7890-abcd-ef1234567896",
      "rowkey": 84,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint",
      "method": "DELETE",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Delete Endpoint",
      "description": "Permanently deletes an endpoint.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "endpoint,delete,system",
      "code": "fnEndpointDelete",
      "cache_time": 0,
      "createdAt": "2026-05-11T12:20:29.578Z",
      "updatedAt": "2026-05-21T09:10:14.858Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 0,
          "status_success": 0,
          "status_redirect": 0,
          "status_client_error": 0,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "",
        "title": "",
        "description": "",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "LatestVersionRequest",
            "type": "object",
            "additionalProperties": false,
            "properties": {}
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "8bs5sn23b",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368",
            "_id": "cu8ua5yll",
            "type": 1
          }
        ],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "2cf4eecc-1bbe-433a-b8eb-347a7de52d4d",
      "rowkey": 397,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/database/hooks",
      "method": "POST",
      "handler": "JS",
      "access": 0,
      "title": "",
      "description": "Receiver of hooks issued from the database, these events will be forwarded via websocket to be consumed by clients.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "const hook = await ofapi.server.checkwebHookDB(request);\nif (!hook.ok) {\n  $_EXCEPTION_(hook.error, { reason: hook.reason }, hook.code);\n}\n$_RETURN_DATA_ = hook;\n",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.725Z",
      "updatedAt": "2025-11-22T00:11:42.108Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3,
          "level": 0
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "trace_errors_only",
        "title": "Trace Errors Only",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns only problematic HTTP requests for one trace_id. By default it includes 3xx, 4xx and 5xx records so agents can ignore successful noise and focus on failures or suspicious redirects.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "trace_id": {
                "type": "string",
                "minLength": 1,
                "description": "Trace identifier to inspect. This is required and should come from header ofapi-trace-id."
              },
              "include_redirects": {
                "type": "boolean",
                "default": true,
                "description": "When true, include 3xx records."
              },
              "include_client_errors": {
                "type": "boolean",
                "default": true,
                "description": "When true, include 4xx records."
              },
              "include_server_errors": {
                "type": "boolean",
                "default": true,
                "description": "When true, include 5xx records."
              },
              "limit": {
                "type": "integer",
                "minimum": 1,
                "maximum": 10000,
                "default": 200,
                "description": "Maximum number of problematic records to return."
              },
              "offset": {
                "type": "integer",
                "minimum": 0,
                "default": 0,
                "description": "Pagination offset."
              }
            },
            "required": [
              "trace_id"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "array",
            "items": {
              "type": "object",
              "additionalProperties": true
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "trace_id",
            "value": "trace-id-example",
            "internal_hash_row": "",
            "type": 1,
            "_id": "trce001"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "f6a1a9d1-3d74-4c7e-95f7-5b7f0f4d5101",
      "rowkey": 864,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/log/trace/errors",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Trace Errors Only",
      "description": "Returns only problematic requests (3xx/4xx/5xx) for one trace_id.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "trace_id,errors,3xx,4xx,5xx,diagnostics",
      "code": "fnGetTraceErrorsOnly",
      "cache_time": 0,
      "createdAt": "2026-07-02T00:00:00.000Z",
      "updatedAt": "2026-07-02T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3,
          "level": 0
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "trace_slowest_hops",
        "title": "Trace Slowest Hops",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns the slowest endpoints involved in one trace_id. Results are grouped by endpoint and sorted by maximum response time so agents can quickly identify latency bottlenecks.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "trace_id": {
                "type": "string",
                "minLength": 1,
                "description": "Trace identifier to analyze."
              },
              "threshold_ms": {
                "type": "number",
                "minimum": 0,
                "default": 500,
                "description": "Optional latency threshold. Only requests with response_time >= threshold_ms are analyzed."
              },
              "top_n": {
                "type": "integer",
                "minimum": 1,
                "maximum": 100,
                "default": 10,
                "description": "Maximum number of grouped endpoints to return."
              }
            },
            "required": [
              "trace_id"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "array",
            "items": {
              "type": "object",
              "additionalProperties": true
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "trace_id",
            "value": "trace-id-example",
            "internal_hash_row": "",
            "type": 1,
            "_id": "trce002"
          },
          {
            "enabled": true,
            "key": "threshold_ms",
            "value": "500",
            "internal_hash_row": "",
            "type": 1,
            "_id": "trce003"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "f6a1a9d1-3d74-4c7e-95f7-5b7f0f4d5102",
      "rowkey": 772,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/log/trace/slow",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Trace Slowest Hops",
      "description": "Returns grouped slowest endpoints for a trace_id using an optional threshold.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "trace_id,latency,slow,response_time,diagnostics",
      "code": "fnGetTraceSlowestHops",
      "cache_time": 0,
      "createdAt": "2026-07-02T00:00:00.000Z",
      "updatedAt": "2026-07-02T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "apps_list",
        "title": "List Apps",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns every registered application as a database row: all inventory columns, without the signing key (`jwt_key`) or the legacy `vars` / `params` blobs. It does NOT return endpoints and it does NOT expand application variables — for endpoints use 'app_endpoints_catalog', and for variables use 'app_vars_catalog'.\nPrefer 'apps_catalog' for discovery: it returns the same applications with only the six useful columns and supports filtering and paging. Use this tool when you specifically need the raw columns, and narrow the payload with the optional `attributes` array.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {},
        "notes": [
          "Despite the name, this is not a nested tree: it is one flat row per application.",
          "Prefer `apps_catalog` for initial discovery, and `get_app_list_filters` when you do need applications together with their nested variables and endpoints."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "attributes": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "description": "Optional: array of fields to return for each application (e.g. ['idapp', 'app', 'enabled', 'description'])."
              }
            },
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "iqg87g0if",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "55bdde78-051e-4844-a4b2-089f122f6160",
      "rowkey": 72,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/apps",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "App List",
      "description": "Returns all applications with their application variables and related endpoints.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetApps",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.725Z",
      "updatedAt": "2025-11-22T00:11:42.110Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "app_vars",
        "title": "Get Application Variables",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns all application variables (AppVars) for the given `idapp`, including their values and operator notes across all environments. Use this when you need the full variable data to read or inspect values. For a lightweight list without values use 'app_vars_catalog'. To resolve the effective runtime value of a single variable use 'appvars_effective_resolve'.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idapp": "00000000-0000-0000-0000-000000000001"
        },
        "notes": [
          "The request field is `idapp`; send the application identifier there.",
          "Values may be stored as strings even when they represent JSON or other structured content; inspect each variable `type` before reusing it."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idapp": {
                "type": "string",
                "description": "UUID of the application that owns the variable."
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp"
            ]
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "ej7qaujbd",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "00000000-0000-0000-0000-000000000001"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "15034cf9-4c94-43ba-bc7a-3d762f62d7ff",
      "rowkey": 246,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/app/variables/idapp",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "App vars",
      "description": "Get application variables by idapp",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "",
      "code": "fnGetAppVarsByIdApp",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.724Z",
      "updatedAt": "2025-11-22T00:11:42.106Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "system_health_stats",
        "title": "System Health Stats",
        "description": "READ ONLY: This tool does not modify persistent data.\nTwo limits worth knowing before you read the numbers as totals: the metric source can be absent, in which case `system` comes back null with the rest of the report still valid; and the per-bucket metric scan is capped at 5000 rows, so past that the histograms and percentiles describe the most recent 5000 entries and not everything on record.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns a compact health snapshot of the OpenFusionAPI system: CPU usage and RAM usage, total apps, total endpoints (enabled and MCP-enabled), and recent error metrics grouped by HTTP status code. Very small payload — ideal as a first call to orient an agent before deeper exploration. The 'last_hours' parameter controls the time window for log metrics (default: 1 hour).",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "last_hours": 1
        },
        "notes": [
          "Use this as a quick health snapshot before running heavier inspection tools.",
          "The response is summary-oriented: it helps detect recent failures and MCP exposure counts, but it does not replace detailed log inspection."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "SystemHealthStatsRequest",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "last_hours": {
                "type": "integer",
                "minimum": 1,
                "maximum": 72,
                "default": 1,
                "description": "Time window in hours for log metrics. Default is 1."
              }
            }
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "timestamp": {
                "type": "string",
                "format": "date-time"
              },
              "window_hours": {
                "type": "integer"
              },
              "system": {
                "type": "object",
                "properties": {
                  "cpu_usage": {
                    "type": "number"
                  },
                  "memory_used_gb": {
                    "type": "number"
                  },
                  "memory_total_gb": {
                    "type": "number"
                  },
                  "memory_used_pct": {
                    "type": "number"
                  }
                }
              },
              "apps": {
                "type": "object",
                "properties": {
                  "total": {
                    "type": "integer"
                  }
                }
              },
              "endpoints": {
                "type": "object",
                "properties": {
                  "total": {
                    "type": "integer"
                  },
                  "enabled": {
                    "type": "integer"
                  },
                  "mcp_enabled": {
                    "type": "integer"
                  }
                }
              },
              "logs": {
                "type": "object",
                "properties": {
                  "total_in_window": {
                    "type": "integer"
                  },
                  "errors_in_window": {
                    "type": "integer"
                  },
                  "by_status_code": {
                    "type": "object",
                    "additionalProperties": {
                      "type": "integer"
                    }
                  }
                }
              }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "last_hours",
            "value": "1",
            "_id": "health01",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "b1c2d3e4-f5a6-7890-abcd-ef1234567893",
      "rowkey": 889,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/health/stats",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "System Health Stats",
      "description": "Compact health snapshot: apps, endpoints, and recent error metrics.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "health,stats,system,monitoring",
      "code": "fnGetSystemHealthStats",
      "cache_time": 0,
      "createdAt": "2026-04-30T12:00:00.000Z",
      "updatedAt": "2026-04-30T12:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "system_admin_alerts",
        "title": "System Admin Alerts",
        "description": "Internal automation endpoint: proactive admin notifications to a Telegram group. mode=events reports intrusion attempts (possible_attack), 5xx server errors, 4xx saturation and bot incidents since the last scan; mode=digest sends a periodic system health summary. Driven by interval tasks and the Admin Notifications Bot (on-demand via respond_inline).",
        "operation_mode": "write",
        "requires_explicit_confirmation": false,
        "side_effects": "Sends Telegram messages to the configured admin group ($_VAR_ADMIN_GROUP_CHAT_ID) using $_VAR_TELEGRAM_TOKEN."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "AdminAlertsRequest",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "mode": {
                "type": "string",
                "enum": [
                  "events",
                  "digest"
                ],
                "default": "events",
                "description": "events: scan window for incidents since last cursor and notify; digest: periodic health summary."
              },
              "respond_inline": {
                "type": "boolean",
                "default": false,
                "description": "Return the composed message in report_text instead of sending it to the configured group."
              },
              "window_hours": {
                "type": "integer",
                "minimum": 1,
                "default": 24,
                "description": "Time window in hours for the digest mode."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": ""
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "mode": "events",
              "respond_inline": true
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
      "rowkey": 990,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 60,
      "resource": "/system/admin/alerts",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "System Admin Alerts",
      "description": "Proactive admin notifications: intrusion attempts, 5xx, 4xx saturation and bot incidents (events mode), or system health digest (digest mode).",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "alerts,telegram,admin,monitoring,intrusions,digest",
      "code": "fnAdminAutoAlerts",
      "cache_time": 0,
      "createdAt": "2026-09-08T00:00:00.000Z",
      "updatedAt": "2026-09-08T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "b8c9d0e1-f2a3-4b5c-a6d7-e8f9a0b1c2d3",
      "rowkey": 991,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 60,
      "resource": "/appgroup/scan",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "App Groups Activity Scan",
      "description": "Sends per-group activity digests ('news') for applications linked to Telegram groups via the per-app AppVar $_VAR_TELEGRAM_GROUPS ({ chat_id: { environment, linked_by, linked_at, notify_changes?, notify_activity? } }). One chat can be linked to several apps: reads logs by idapp and environment since each group cursor in $_VAR_GROUP_APP_CURSORS and posts an aggregated summary per linked group (or a single group with respond_inline=true + chat_id). Each link's notify_activity decides whether the window is sent: all, errors (default; only if the window has 4xx/5xx), 5xx, or off. In errors mode the digest also lists 4xx requests with their origin client (many 4xx from one IP is a route-probing signature). respond_inline=true ignores the filter because the user asked explicitly (/activity).",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "appgroup,scan,telegram,novedades,digest,groups,notify_activity",
      "code": "fnAppGroupScan",
      "cache_time": 0,
      "createdAt": "2026-09-13T00:00:00.000Z",
      "updatedAt": "2026-09-13T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "d0e1f2a3-b4c5-4d6e-a7f8-b9c0d1e2f3a4",
      "rowkey": 1001,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 60,
      "resource": "/appgroup/changes",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "App Groups Configuration Changes",
      "description": "Notifies linked Telegram groups about configuration changes (create/update/delete/enable/disable/restore of apps, endpoints, interval tasks and bots) of their linked applications. Vínculos por-app via $_VAR_TELEGRAM_GROUPS: one chat can be linked to several apps and gets one aggregated message. Consumes the audit trail (ofapi_audit_log) since the global cursor in $_VAR_GROUP_APP_CHANGES_CURSOR (honoring each link notify_changes !== false). Support respond_inline=true + chat_id for on-demand peeks (bot command /changes).",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "appgroup,changes,audit,notify,telegram,configuration,groups",
      "code": "fnAppGroupChanges",
      "cache_time": 0,
      "createdAt": "2026-09-21T00:00:00.000Z",
      "updatedAt": "2026-09-21T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "e1f2a3b4-c5d6-4e7f-a8b9-c0d1e2f3a4b5",
      "rowkey": 1011,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 60,
      "resource": "/appgroup/links",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "App Groups Links (read)",
      "description": "Read-only aggregator of group<->app links. Each application stores its own $_VAR_TELEGRAM_GROUPS AppVar ({ chat_id: { environment, linked_by, linked_at, notify_changes?, notify_activity? } }); this endpoint returns the flattened list and the by_chat index. notify_activity is the effective mode (default errors). Used by the unified Telegram bot (/appinfo, /status, /activity, /myapps, /unlinkapp) and consumable via MCP.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "appgroup,links,telegram,groups,link,appinfo,myapps,notify_activity",
      "code": "fnAppGroupLinks",
      "cache_time": 0,
      "createdAt": "2026-09-24T00:00:00.000Z",
      "updatedAt": "2026-09-24T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "f2a3b4c5-d6e7-4f8a-b9c0-d1e2f3a4b5c6",
      "rowkey": 1012,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 60,
      "resource": "/appgroup/link",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "App Groups Links (write)",
      "description": "Writes group<->app links into the per-app AppVar $_VAR_TELEGRAM_GROUPS. Body: { action: \"link\"|\"unlink\"|\"set_notify\"|\"set_notify_activity\", chat_id, idapp, linked_by?, environment?, notify_changes?, notify_activity? }. notify_activity must be one of all|errors|5xx|off; invalid values are rejected with 400. The digest filter defaults to errors for links created without notify_activity. Uses the DB layer (no endpoint cache invalidation); the groups travel with each app's backup. Used by the unified Telegram bot (/linkapp, /unlinkapp, /changes) and consumable via MCP.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "appgroup,link,unlink,telegram,groups,notify_changes,notify_activity",
      "code": "fnAppGroupLinkWrite",
      "cache_time": 0,
      "createdAt": "2026-09-24T00:00:00.000Z",
      "updatedAt": "2026-09-24T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "0a1b2c3d-4e5f-4a6b-8c7d-9e8f7a6b5c4d",
      "rowkey": 1013,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 60,
      "resource": "/system/admin/startup",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "System Admin Server Startup Notification",
      "description": "Sends a Telegram message to the administrators (admin group $_VAR_ADMIN_GROUP_CHAT_ID plus system admins with telegram_chat_id) with the general server data (version, uptime, apps, endpoints, logs, CPU/RAM, exposed environments) after the server starts. The server fire-and-forget invokes it once at boot when a Telegram bot is configured ($_VAR_TELEGRAM_TOKEN without placeholder); it is also callable on demand. Disabled with $_VAR_SERVER_STARTUP_NOTIFY = off. Supports respond_inline=true for on-demand previews.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "admin,startup,boot,telegram,notification,server,health,digest",
      "code": "fnAdminStartupNotify",
      "cache_time": 0,
      "createdAt": "2026-09-24T00:00:00.000Z",
      "updatedAt": "2026-09-24T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {},
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "c9d0e1f2-a3b4-4c5d-b6e7-f8a9b0c1d2e3",
      "rowkey": 992,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/user/telegram/validate",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Validate Telegram User",
      "description": "Verifies that a telegram_user_id belongs to a validated system user (linked via /user/linktelegram, which requires a successful login) and returns iduser, username, name and admin flag. Used by the unified Telegram bot to authorize group commands like /linkapp without exposing user custom_data.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "telegram,validate,user,link,groups,bot",
      "code": "fnValidateTelegramUser",
      "cache_time": 0,
      "createdAt": "2026-09-13T00:00:00.000Z",
      "updatedAt": "2026-09-13T00:00:00.000Z"
    },
    {
      "ctrl": {
        "admin": true,
        "users": [],
        "log": {
          "status_info": 1,
          "status_success": 1,
          "status_redirect": 1,
          "status_client_error": 2,
          "status_server_error": 3
        }
      },
      "cors": {},
      "mcp": {
        "enabled": false,
        "name": "upsert_text_endpoint_handler",
        "title": "UPSERT TEXT Endpoint",
        "description": "Thin wrapper over 'endpoint_upsert' that only renames fields (`text` → `code`, `mimeType`/`fileName` → `custom_data`) and forces handler=TEXT. It is intentionally NOT exposed as an MCP tool: it adds no capability over 'endpoint_upsert', it hides where the data really lands in the endpoint model, and it costs an extra internal request. Agents must call 'endpoint_upsert' with handler=TEXT directly. The HTTP endpoint stays enabled for existing clients.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "May create, update, delete, restore, migrate, or invalidate application resources.",
        "safe_alternative": "Use a read-only catalog/search/status tool first to verify target ids and scope.",
        "notes": [
          "Retired from MCP on 2026-08-08: redundant with 'endpoint_upsert'.",
          "Field mapping this wrapper applied, for reference: `text` → `code`, `mimeType`/`fileName` → `custom_data`.",
          "See the per-handler mapping table in the 'endpoint_upsert' description, or call 'handler_documentation' with handler=TEXT."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idendpoint": {
                "type": "string",
                "format": "uuid",
                "description": "Endpoint identifier. Omit for INSERT; provide for UPDATE."
              },
              "enabled": {
                "type": "boolean",
                "description": "Whether the endpoint should be enabled."
              },
              "idapp": {
                "type": "string",
                "format": "uuid",
                "description": "UUID of the target application."
              },
              "environment": {
                "type": "string",
                "enum": [
                  "dev",
                  "qa",
                  "prd"
                ],
                "description": "Target environment."
              },
              "timeout": {
                "type": "integer",
                "minimum": 0,
                "description": "Execution timeout in seconds."
              },
              "resource": {
                "type": "string",
                "minLength": 1,
                "maxLength": 300,
                "description": "HTTP resource path, for example /download/readme."
              },
              "method": {
                "type": "string",
                "enum": [
                  "GET",
                  "POST",
                  "PUT",
                  "PATCH",
                  "DELETE",
                  "OPTIONS",
                  "HEAD",
                  "QUERY"
                ],
                "description": "HTTP method for the endpoint."
              },
              "access": {
                "type": "integer",
                "enum": [
                  0,
                  1,
                  2,
                  3,
                  4
                ],
                "description": "Access level."
              },
              "title": {
                "type": "string",
                "maxLength": 200,
                "description": "Human-readable endpoint title."
              },
              "description": {
                "type": "string",
                "description": "Endpoint purpose description."
              },
              "price_by_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request in millicents."
              },
              "price_kb_request": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per request KB in millicents."
              },
              "price_kb_response": {
                "type": "integer",
                "minimum": 0,
                "description": "Cost per response KB in millicents."
              },
              "keywords": {
                "type": "string",
                "description": "Search keywords."
              },
              "ctrl": {
                "$ref": "#/$defs/jsonValue"
              },
              "text": {
                "type": "string",
                "description": "Plain text content to store in endpoint_upsert.code."
              },
              "mimeType": {
                "type": "string",
                "description": "MIME type stored in custom_data.mimeType, for example text/plain or application/json."
              },
              "fileName": {
                "type": "string",
                "description": "Optional downloadable file name stored in custom_data.fileName."
              },
              "custom_data": {
                "$ref": "#/$defs/jsonValue",
                "description": "Optional extra custom_data merged with mimeType/fileName."
              },
              "cors": {
                "$ref": "#/$defs/jsonValue"
              },
              "cache_time": {
                "type": "integer",
                "minimum": 0,
                "description": "Cache time in seconds."
              },
              "mcp": {
                "$ref": "#/$defs/jsonValue"
              },
              "json_schema": {
                "$ref": "#/$defs/jsonValue"
              },
              "headers_test": {
                "$ref": "#/$defs/jsonValue"
              },
              "data_test": {
                "$ref": "#/$defs/jsonValue"
              }
            },
            "additionalProperties": false,
            "required": [
              "idapp",
              "environment",
              "timeout",
              "resource",
              "method",
              "access",
              "title",
              "description",
              "price_by_request",
              "price_kb_request",
              "price_kb_response",
              "keywords",
              "text",
              "cache_time"
            ],
            "$defs": {
              "jsonValue": {
                "oneOf": [
                  {
                    "type": "object",
                    "additionalProperties": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/jsonValue"
                    }
                  },
                  {
                    "type": "string"
                  },
                  {
                    "type": "number"
                  },
                  {
                    "type": "integer"
                  },
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "_id": "txtwrapperquery01",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "<idapp-uuid>",
              "environment": "prd",
              "resource": "/docs/readme",
              "method": "GET",
              "access": 0,
              "title": "README text",
              "description": "Exposes a text payload",
              "timeout": 30,
              "cache_time": 0,
              "price_by_request": 1,
              "price_kb_request": 1,
              "price_kb_response": 1,
              "keywords": "text,content",
              "text": "hello world",
              "mimeType": "text/plain"
            }
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": [],
          "urlencoded": []
        },
        "headers": [],
        "auth": {
          "selection": 0,
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          }
        },
        "last_response": {
          "data": "",
          "sizeKBResponse": -1
        }
      },
      "idendpoint": "3a91a3d2-7485-4f66-a85c-1c0e4972b7e1",
      "rowkey": 889,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/api/endpoint/text",
      "method": "POST",
      "handler": "JS",
      "access": 3,
      "title": "UPSERT TEXT Handler Endpoint",
      "description": "Create or modify in OpenFusion API an endpoint that stores plain text content (TEXT handler). [Not exposed via MCP: redundant with endpoint_upsert. Agents must use endpoint_upsert directly.]",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "text,endpoint",
      "code": "const uF = uFetchAutoEnv.auto('/api/system/api/endpoint/auto', true);\nconst body = request.body || {};\nconst auth = request?.headers?.authorization || request?.headers?.Authorization || '';\nconst custom_data = (body.custom_data && typeof body.custom_data === 'object') ? { ...body.custom_data } : {};\n\nif (typeof body.mimeType === 'string' && body.mimeType.trim().length > 0) {\n  custom_data.mimeType = body.mimeType;\n} else if (!custom_data.mimeType) {\n  custom_data.mimeType = 'text/plain';\n}\n\nif (typeof body.fileName === 'string' && body.fileName.trim().length > 0) {\n  custom_data.fileName = body.fileName;\n}\n\nconst data = {\n  ...body,\n  handler: 'TEXT',\n  code: body.text ?? body.code ?? '',\n  custom_data,\n};\n\ndelete data.text;\ndelete data.mimeType;\ndelete data.fileName;\n\nconst req1 = await uF.post({ data, headers: auth ? { authorization: auth } : undefined });\nconst resp = await req1.json();\n$_RETURN_DATA_ = resp;",
      "cache_time": 0,
      "createdAt": "2026-05-19T12:00:00.000Z",
      "updatedAt": "2026-05-19T12:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "list_interval_tasks",
        "title": "List Interval Tasks",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows. This is the starting point for anything to do with scheduled endpoints: it is the only way to obtain an `idtask`, and every write tool of this family needs one.\nLists the scheduled interval tasks of one application, joined with the endpoint each one runs. Send the target application UUID in `idapp`; obtain it from 'apps_catalog'. Tasks are always listed per application; there is no server-wide listing.\nThe response is a flat projection per task with its configuration (`interval`, `schedule_mode`, `cron`, `timezone`, the window fields, `params`, `idkey`, `exec_time_limit`, `note` — the last one is a free-text label, not part of the task identity), the endpoint it targets (`method`, `resource`, `environment`, `access` and the resolved `url`) and the scheduler telemetry.\nNaming: the task's own on/off flag is returned as `task_enabled`, because `enabled` there belongs to the endpoint (`endpoint_enabled`) and to the application (`app_enabled`). `task_enabled` is USER INTENT and stays true when the scheduler suspends a task. The telemetry fields (`last_run`, `next_run`, `status`, `failed_attempts`, `last_exec_time`, `last_response`, `disabled_by`, `disabled_reason`) are read-only: the scheduler owns them and 'upsert_interval_task' ignores them. `status` is 0 waiting, 1 running, 2 completed, 3 error, 4 timeout. `disabled_by = 'system'` means the scheduler suspended the task after it reached `max_failed_attempts`: it stays `task_enabled` but does not run until 'reset_interval_task_attempts'.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "notes": [
          "A task only runs when `app_enabled`, `endpoint_enabled` and `task_enabled` are all true, `datestart` has passed, `dateend` has not, and the task is not system-suspended (`disabled_by` is null). Check them in that order when a task never fires.",
          "`disabled_by = 'system'` means the task was suspended after reaching `max_failed_attempts`; `task_enabled` stays true because that is the user's intent. Read the errors with 'get_interval_task_runs', fix the cause, then clear the suspension with 'reset_interval_task_attempts'.",
          "Call 'get_interval_task_skill' for the full contract, including the execution window rules and the diagnostics runbook."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "IntervalTasksByIdAppRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "idapp"
            ],
            "properties": {
              "idapp": {
                "type": "string",
                "format": "uuid",
                "description": "UUID of the application whose interval tasks you want to list. Obtain it from 'apps_catalog'."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "71cfbad5-cf5f-4d64-a952-1a52af0bf26b",
      "rowkey": 54,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/interval_tasks/byidapp",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get interval tasks by app",
      "description": "Get interval tasks by idapp in system/prd.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "interval_tasks,byidapp,system,prd",
      "code": "fnGetIntervalTasksByIdApp",
      "cache_time": 0,
      "createdAt": "2025-11-21T22:04:52.726Z",
      "updatedAt": "2026-07-13T17:27:59.812Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "list_interval_task_duplicates",
        "title": "List Duplicate Interval Tasks",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics. Use it to find scheduled tasks that do the same work — same endpoint AND same `params` — so a duplicate left by an old seed or a mistaken copy can be spotted before it keeps firing twice.\nA group in the response is not automatically an error: `same_schedule: true` (all copies share interval/cron/timezone) is almost always an accidental duplicate, while `same_schedule: false` usually means the same call was scheduled at different times on purpose. Read each group's `tasks` (idtask, note, enabled, schedule, idkey, last_run) and decide.\nSend `idapp` to scan a single application; omit it to scan every application on the server (a task always belongs to one app; there is no server-wide task list elsewhere).\nThis tool only reports. To remove a duplicate use 'delete_interval_task', and to change one while keeping its history use 'upsert_interval_task'. Run 'list_interval_tasks' afterwards to confirm.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "notes": [
          "Two tasks with the same endpoint but different `params` are NOT duplicates: `params` is what the endpoint receives, so a different payload is different work.",
          "`same_schedule: false` groups are the same call at different times; deleting one silently removes a scheduled call. Confirm intent before deleting.",
          "A group where some copies are disabled (`enabled: false` or `disabled_by: 'system'`) may be an already-fixed duplicate that only needs the leftover row removed."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "IntervalTaskDuplicatesRequest",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "idapp": {
                "type": "string",
                "format": "uuid",
                "description": "Optional. UUID of the application to scan. Omit to scan every application on the server. Obtain it from 'apps_catalog'."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "7d3e9c21-6b48-4f1a-9c2e-8b5a1f0d3e47",
      "rowkey": 1014,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/interval_tasks/duplicates",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "List duplicate interval tasks",
      "description": "Lists scheduled interval tasks that share the same endpoint and the same params (operational identity), so duplicates left by an old seed or a mistaken copy can be found. Optional idapp filters to one application; without it the whole server is scanned. Read-only: the response reports groups with their schedule so the operator decides whether the duplication was intentional.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "interval_tasks,duplicates,duplicate,seed,diagnostics,system,prd",
      "code": "fnListIntervalTaskDuplicates",
      "cache_time": 0,
      "createdAt": "2026-10-16T00:00:00.000Z",
      "updatedAt": "2026-10-16T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "get_interval_task_runs",
        "title": "Get Interval Task Runs",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows. This is the tool that explains WHY a scheduled task is failing; 'list_interval_tasks' only shows the current state.\nReturns the execution history of one interval task, newest first. Each row carries the telemetry (idrun, `started_at`, `finished_at`, `duration_ms`, `status` (2 completed, 3 error, 4 timeout), `http_status`); the error message and the `response` body are large, so they are omitted by default and included only when you set `include_response: true`. Obtain `idtask` from 'list_interval_tasks'.\nRetention is per task and governed by its `history_limit`: older runs are pruned automatically, and a task with `history_limit: 0` keeps no history at all, so this tool returns an empty list even though the task is running. An empty list therefore means either no history kept or the task has never run — check `last_run` in 'list_interval_tasks' to tell them apart.\nLarge payloads are not stored verbatim: a response over 4096 characters is replaced by `{truncated: true, size, preview}`, and `error` is capped at 2000 characters.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "notes": [
          "Runs recorded with status 4 mean the execution exceeded the task's `exec_time_limit` and was aborted; raise that limit with 'upsert_interval_task' or make the endpoint asynchronous.",
          "An `error` reading 'Missing credentials' or an `http_status` of 401/403 points at `idkey`: the api key is absent, disabled, expired, or belongs to another application."
        ]
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "IntervalTaskRunsRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "idtask"
            ],
            "properties": {
              "idtask": {
                "type": "string",
                "format": "uuid",
                "description": "Id of the interval task whose executions you want to list. Obtain it from 'list_interval_tasks'."
              },
              "limit": {
                "type": "integer",
                "minimum": 1,
                "maximum": 500,
                "default": 100,
                "description": "Maximum number of executions to return (newest first). Values outside 1-500 are clamped rather than rejected."
              },
              "status": {
                "type": "integer",
                "enum": [2, 3, 4],
                "description": "Optional. Filter runs by outcome: 2 completed, 3 error, 4 timeout. Omit to return all outcomes."
              },
              "include_response": {
                "type": "boolean",
                "default": false,
                "description": "Defaults false: rows come compact with telemetry only (idrun, idtask, started_at, finished_at, duration_ms, status, http_status). Set true to also include the `error` and `response` fields, which can be large (response is stored truncated to 4096 characters)."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "1cdb1958-d502-4fed-9ad1-dfb0181d9c7f",
      "rowkey": 998,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/interval_tasks/runs",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Get interval task runs",
      "description": "Execution history of an interval task in system/prd.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "interval_tasks,runs,history,system,prd",
      "code": "fnGetIntervalTaskRuns",
      "cache_time": 0,
      "createdAt": "2026-08-12T12:00:00.000Z",
      "updatedAt": "2026-08-12T12:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "run_interval_task_now",
        "title": "Run Interval Task Now",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nForces one execution of an interval task on the scheduler's next cycle and wakes the worker immediately. It does so by setting the task's next execution to now and clearing its consecutive failure counter; it does not run the endpoint synchronously, so this tool returns before the execution finishes.\nRUNS THE ENDPOINT FOR REAL: whatever the endpoint writes, sends or calls actually happens, exactly as on a scheduled run. Use it to verify a task you just created, then read the outcome with 'get_interval_task_runs'.\nThis does not change the schedule: after the forced run the task returns to its normal `interval` or `cron` cadence. AN OFF OR SUSPENDED TASK CANNOT BE FORCED: the scheduler only picks up tasks with `enabled: true` and no system suspension (`disabled_by` null), so forcing such a task would never run it. This tool therefore answers **409** with `reason: \"TASK_DISABLED\"` and changes nothing — it does not silently pretend to have scheduled the run. To verify a task without leaving it on a short schedule, keep it **enabled** with a long `interval`, force the run here, then shorten the interval. To bring back a task the scheduler suspended, use 'reset_interval_task_attempts'.\nErrors: 400 when the task does not exist, or when it is already running and `allow_concurrent` is false. 409 with `reason: \"TASK_DISABLED\"` when the task exists but `enabled` is false, `reason: \"TASK_SUSPENDED\"` when `disabled_by` is 'system', `reason: \"TASK_LOCKED\"` when another worker or API node already holds the task's distributed lock, or `reason: \"TASK_GROUP_LOCKED\"` when another task of the same `exclusive_group` is running. Response: `{success, message, code?, reason?}`.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "destructive": false,
        "side_effects": "Triggers one immediate unattended execution of the target endpoint, with all the real effects that endpoint has, and resets the task's consecutive failure counter to zero.",
        "safe_alternative": "Call 'list_interval_tasks' first to confirm the task, its target endpoint and its current status."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "IntervalTaskRunNowRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "idtask"
            ],
            "properties": {
              "idtask": {
                "type": "string",
                "format": "uuid",
                "description": "Id of the interval task to execute on the next cycle."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "d749852a-959d-4740-9b1c-50d3d00f5265",
      "rowkey": 999,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/interval_tasks/run_now",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Run interval task now",
      "description": "Schedules an interval task to run on the next scheduler cycle.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "interval_tasks,run,now,system,prd",
      "code": "fnRunIntervalTaskNow",
      "cache_time": 0,
      "createdAt": "2026-08-12T12:00:00.000Z",
      "updatedAt": "2026-08-12T12:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "reset_interval_task_attempts",
        "title": "Reset Interval Task Attempts",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nRecovers an interval task that the scheduler stopped on its own. Failures retry with exponential backoff and, once `failed_attempts` reaches `max_failed_attempts`, the scheduler suspends the task (`disabled_by = 'system'` with a `disabled_reason`) without turning off `enabled`, which is the user's intent. This tool clears the counter and the suspension, re-enables the task when the system had suspended it, and recomputes its next execution. It does NOT re-enable a task the user disabled themselves.\nUse it AFTER fixing whatever made the task fail, never as a way to silence it: if the cause is still there the task simply fails again and suspends itself. Read the actual errors first with 'get_interval_task_runs'.\nIt does not force an immediate execution — the task resumes on its normal schedule. Use 'run_interval_task_now' if you want to verify the fix right away.\nErrors: 400 when the task does not exist. Response: `{success, message}`.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "destructive": false,
        "side_effects": "Re-enables a task that the scheduler had stopped, so the endpoint starts running unattended again on its schedule, and resets the consecutive failure counter to zero.",
        "safe_alternative": "Call 'get_interval_task_runs' first to read the errors that suspended the task, and 'list_interval_tasks' to confirm `failed_attempts`, `disabled_by` and `last_response`."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "IntervalTaskResetAttemptsRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "idtask"
            ],
            "properties": {
              "idtask": {
                "type": "string",
                "format": "uuid",
                "description": "Id of the interval task whose failure counter should be cleared."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "5fd4f18b-91b6-4dd5-bd47-158aefb7067a",
      "rowkey": 1000,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/interval_tasks/reset_attempts",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Reset interval task attempts",
      "description": "Clears the failure counter of an interval task and re-enables it.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "interval_tasks,reset,attempts,system,prd",
      "code": "fnResetIntervalTaskAttempts",
      "cache_time": 0,
      "createdAt": "2026-08-12T12:00:00.000Z",
      "updatedAt": "2026-08-12T12:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "stop_interval_task_run",
        "title": "Stop Interval Task Run",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nAborts the execution of an interval task that is currently in flight, if any. The scheduler runs each task as a real HTTP call to the endpoint; this tool asks the scheduler to cut that call and records the run as ABORTED (status 5) both on the task and in its run history. It is the only way to stop a run once it has started: disabling the task only prevents future runs, it does not touch the execution already in flight.\nIt does NOT count as a failure: `failed_attempts` is not touched, no backoff is applied and a stop cannot auto-disable the task. The schedule is unchanged, so the next planned run still happens. A stop that arrives after the call already finished answers `stopped: false` with `reason: \"NOT_RUNNING\"` — there is nothing left to abort. To prevent FUTURE runs instead (or as well), use `upsert_interval_task` with `{idtask, enabled: false}`; do not delete the task.\nErrors: 400 when `idtask` is missing; 404 when the task does not exist or `idtask` is not a UUID. Response: `{stopped, reason, message}` — `stopped: true` means a run was in flight and was aborted.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "destructive": false,
        "side_effects": "Cuts the in-flight HTTP call the scheduler is making to the target endpoint and records the run as ABORTED; whatever real effects the endpoint already produced up to the moment of the cutoff remain.",
        "safe_alternative": "Call 'list_interval_tasks' first to confirm the task and its current status, and 'get_interval_task_runs' afterwards to see the aborted run."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "IntervalTaskStopRunRequest",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "idtask"
            ],
            "properties": {
              "idtask": {
                "type": "string",
                "format": "uuid",
                "description": "Id of the interval task whose in-flight execution should be aborted."
              }
            }
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "body": {
          "selection": 0,
          "json": {
            "code": {}
          },
          "xml": {
            "code": ""
          },
          "text": {
            "value": ""
          },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "c5c647b00670bea65a11ab75bf3c77407cc89d1e12a5a013b5fa8146d30f9368"
          }
        ],
        "auth": {
          "basic": {
            "username": "",
            "password": ""
          },
          "bearer": {
            "token": ""
          },
          "selection": 0
        }
      },
      "idendpoint": "8e3a71a5-6177-474a-a5f3-3b575d595586",
      "rowkey": 1001,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/interval_tasks/stop",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Stop interval task run",
      "description": "Aborts the in-flight execution of an interval task, if any.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "interval_tasks,stop,abort,system,prd",
      "code": "fnStopIntervalTaskRun",
      "cache_time": 0,
      "createdAt": "2026-08-12T12:00:00.000Z",
      "updatedAt": "2026-08-12T12:00:00.000Z"
    },
    {
      "idendpoint": "bc3017d5-ae7d-482f-bd6b-913141963280",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "resource": "/bots",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "enabled": true,
      "title": "List all bots",
      "description": "Returns a catalog of messaging bots. Supports filtering by idapp, environment, provider, and enabled status. Token and code are excluded by default.",
      "keywords": "bot,messaging,list,catalog",
      "timeout": 30,
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "code": "fnListBots",
      "cache_time": 0,
      "mcp": {
        "enabled": true,
        "name": "list_bots",
        "title": "List Bots",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nBoth shapes go through the same projection: pass `idbot` for one bot or nothing for the list, and `token` and `code` are excluded in either case unless you ask for them with `include_token` / `include_code`. The detail path is not a way around that — a bot fetched by `idbot` without those flags comes back with neither field.\nReturns a list of messaging bots registered in the system. Supports filtering by application (idapp), environment (dev/qa/prd), provider (telegram, whatsapp, ms_teams), and enabled status. If `idbot` is provided, returns the single bot instead of a list. Only telegram bots are executed by the runtime today; other providers are stored for future use.\nIMPORTANT: `enabled` is USER INTENT ('this bot should run'), not observed state. Read `runtime_status` for what is actually happening: STOPPED | STARTING | RUNNING | BACKOFF | QUARANTINED | DISABLED_ERROR.\n- RUNNING: the bot is up.\n- BACKOFF / QUARANTINED: it is failing for a RECOVERABLE reason (network, DNS, provider 429/5xx). It stays enabled and keeps being retried forever; `next_retry_at` says when. NO ACTION IS NEEDED - it recovers on its own once the cause clears. Never 'fix' this by toggling enabled.\n- DISABLED_ERROR: repeated PERMANENT failures (revoked token, code that does not compile). `enabled` is false and `disabled_by = 'system'`. Fix the cause with `upsert_bot` (new token or code) and the bot is re-enabled automatically - do NOT call `enable_disable_bot`.\nUse `last_error_type`, `last_error_message` and `failure_count` to diagnose, and `get_system_logs` with `idendpoint = <idbot>` for the event history (`bot_started`, `bot_start_retry_scheduled`, `bot_quarantined`, `bot_auto_disabled`, `bot_platform_outage_suspected`).\nBefore creating or modifying a bot, call `get_bot_skill` first.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A"
      },
      "ctrl": {},
      "cors": {},
      "custom_data": {},
      "json_schema": {
  "in": {
    "enabled": true,
    "schema": {
      "type": "object",
      "properties": {
        "idapp": {
          "type": "string",
          "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
          "description": "Filter by application UUID."
        },
        "idbot": {
          "type": "string",
          "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
          "description": "Return a single bot by UUID instead of a list."
        },
        "environment": {
          "type": "string",
          "enum": [
            "dev",
            "qa",
            "prd"
          ],
          "description": "Filter by environment."
        },
        "provider": {
          "type": "string",
          "description": "Filter by messaging provider (telegram, whatsapp, ms_teams, etc.)."
        },
        "enabled": {
          "anyOf": [
            { "type": "boolean" },
            { "type": "string", "enum": ["true", "false"] }
          ],
          "description": "Filter by enabled status. Accepts a boolean or the strings 'true'/'false'."
        },
        "include_code": {
          "anyOf": [
            { "type": "boolean" },
            { "type": "string", "enum": ["true", "false"] }
          ],
          "description": "Include bot code in response. Accepts a boolean or the strings 'true'/'false'."
        },
        "include_token": {
          "anyOf": [
            { "type": "boolean" },
            { "type": "string", "enum": ["true", "false"] }
          ],
          "description": "Include bot token in response. Accepts a boolean or the strings 'true'/'false'."
        },
        "limit": {
          "anyOf": [
            { "type": "integer", "minimum": 1 },
            { "type": "string", "pattern": "^\\d+$" }
          ],
          "description": "Maximum number of results. Accepts a number or a numeric string."
        },
        "offset": {
          "anyOf": [
            { "type": "integer", "minimum": 0 },
            { "type": "string", "pattern": "^\\d+$" }
          ],
          "description": "Number of results to skip. Accepts a number or a numeric string."
        }
      },
      "additionalProperties": false
    }
  },
  "out": {
    "enabled": false
  }
},
      "headers_test": {},
      "data_test": {
        "query": [
          { "enabled": true, "key": "idapp", "value": "c4ca4238-a0b9-2382-0dcc-509a6f75849b", "internal_hash_row": "bot-list-q1" },
          { "enabled": false, "key": "provider", "value": "telegram", "internal_hash_row": "bot-list-q2" },
          { "enabled": false, "key": "enabled", "value": "true", "internal_hash_row": "bot-list-q3" }
        ],
        "body": { "selection": 0, "json": {}, "xml": { "code": "" }, "text": { "value": "" }, "form": {} },
        "headers": [{ "enabled": false, "key": "", "value": "", "internal_hash_row": "bot-list-h1" }],
        "auth": { "basic": { "username": "", "password": "" }, "bearer": { "token": "" }, "selection": 0 }
      }
    },
    {
      "idendpoint": "e81d801e-6b76-4173-b1f1-07465643aafa",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "resource": "/bots",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "enabled": true,
      "title": "Upsert bot",
      "description": "Creates or updates a messaging bot. The provider field selects the platform (telegram, whatsapp, ms_teams, etc.). Only telegram is executed by the runtime today.",
      "keywords": "bot,messaging,create,update,upsert,provider",
      "timeout": 30,
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "code": "fnUpsertBot",
      "cache_time": 0,
      "mcp": {
        "enabled": true,
        "name": "upsert_bot",
        "title": "Upsert Bot",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nCreates or updates a messaging bot in two payload modes.\nMODE 1 (full create/update): required fields idapp, name, token, code; optional fields idbot, provider (default: telegram), description, environment, enabled, params. A full update overwrites every field it carries.\nMODE 2 (params-only patch): send exactly `idbot` and `params` and nothing else — updates ONLY the bot's parameters, without resending the rest of the configuration. Idempotent: if the resulting params are identical to the current ones the response says `changed: false` and nothing is written (no new version, no restart). Rejects sensitive keys (token, api_key, *_TOKEN, *_KEY, ...) and oversized payloads: params hold non-sensitive configuration only; secrets belong in the bot token or in AppVars. Any params change restarts the worker within ~10s, so never store volatile values (timestamps, counters) there.\nOnly telegram bots are executed by the runtime today; other providers are stored for future use.\nPREREQUISITE: call `get_bot_skill` and then `get_bot_provider_skill` BEFORE using this tool. Do not compose `code` from the example payload alone — it will not work.\n`code` must register handlers on the pre-created `$BOT` instance (e.g. `$BOT.on(\"message:text\", ...)`). A script that registers no handler makes the worker fail with \"Code did not define a valid $BOT instance.\". Never call `new grammy.Bot(...)` and never call `$BOT.start()`.\n`token` should reference an application variable (any value starting with `$_`, e.g. `$_VAR_TELEGRAM_TOKEN`, created with `appvar_upsert` using that exact prefixed name for the bot's environment); a literal token is also accepted. This tool returns a `warning` field when the referenced variable does not exist yet.\nA 200 response only means the row was saved. Verify real startup with `get_system_logs` filtering `idendpoint = <idbot>` and expecting a `bot_started` event.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Creates or overwrites a bot definition. On the next lifecycle poll (within ~10s) the worker restarts with the new code and token, so an update interrupts and replaces a bot that may be serving users. The configuration being replaced is versioned first, so the previous state can be recovered with 'bot_change_history' plus 'bot_restore_version'. The params-only patch ({idbot, params}) has the same restart effect on a smaller surface, and an identical patch writes nothing.",
        "safe_alternative": "Call 'list_bots' first to confirm the `idbot` and the current configuration, and read 'get_bot_skill' plus 'get_bot_provider_skill' before composing `code`."
      },
      "ctrl": {},
      "cors": {},
      "custom_data": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "idbot": {
                "type": "string",
                "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                "description": "Bot UUID. Omit to create a new bot, or send it together with `params` only (mode 2) to patch the bot's parameters without resending the rest of the configuration."
              },
              "idapp": {
                "type": "string",
                "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                "description": "Application UUID that owns this bot. Required in mode 1 (full create/update)."
              },
              "name": {
                "type": "string",
                "minLength": 1,
                "maxLength": 100,
                "description": "Descriptive name for the bot."
              },
              "provider": {
                "type": "string",
                "default": "telegram",
                "description": "Messaging provider/platform (telegram, whatsapp, ms_teams, etc.). Defaults to telegram."
              },
              "description": {
                "type": "string",
                "description": "Long description of the bot purpose."
              },
              "token": {
                "type": "string",
                "minLength": 1,
                "description": "Bot token or credential for the configured provider."
              },
              "code": {
                "type": "string",
                "minLength": 1,
                "description": "Provider-specific JavaScript code executed by the bot worker."
              },
              "environment": {
                "type": "string",
                "enum": ["dev", "qa", "prd"],
                "default": "prd",
                "description": "Environment where the bot runs."
              },
              "enabled": {
                "type": "boolean",
                "default": true,
                "description": "Whether the bot should be running."
              },
              "params": {
                "type": "object",
                "description": "Additional bot parameters: non-sensitive configuration only. Sensitive keys (token, api_key, *_TOKEN, *_KEY, ...) and oversized payloads are rejected in params-patch mode and by the bot sandbox helper (ofapi.botParams). Changing params restarts the bot worker, so never store volatile values there."
              }
            },
            // No top-level `required`: the tool accepts two payload modes (full
            // create/update with idapp+name+token+code, or the {idbot, params}
            // patch) and the JSON-Schema-to-Zod converter drops root combinators
            // when the base is an object schema. fnUpsertBot enforces the mode 1
            // required fields server-side with an explicit 400.
            "additionalProperties": false
          }
        },
        "out": { "enabled": false }
      },
      "headers_test": {},
      "data_test": {
        "query": [{ "enabled": false, "key": "", "value": "", "internal_hash_row": "bot-upsert-q1" }],
        "body": {
          "selection": 0,
          "json": {
            "code": {
              "idapp": "c4ca4238-a0b9-2382-0dcc-509a6f75849b",
              "name": "demo-echo-bot",
              "provider": "telegram",
              "description": "Echo bot: replies with the same text it receives.",
              "token": "$_VAR_DEMO_TELEGRAM_TOKEN",
              "code": "// $BOT already exists. Register handlers on it; never instantiate or start it.\n$BOT.command(\"start\", async (ctx) => {\n  await ctx.reply(\"Send me any text and I will echo it back.\");\n});\n\n$BOT.on(\"message:text\", async (ctx) => {\n  await ctx.reply(`Received: ${ctx.message.text}`);\n});\n",
              "environment": "dev",
              "enabled": true
            }
          },
          "xml": { "code": "" },
          "text": { "value": "" },
          "form": {}
        },
        "headers": [{ "enabled": false, "key": "", "value": "", "internal_hash_row": "bot-upsert-h1" }],
        "auth": { "basic": { "username": "", "password": "" }, "bearer": { "token": "" }, "selection": 0 }
      }
    },
    {
      "idendpoint": "f6fa3059-9fb9-4a0f-a494-83a8e5991431",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "resource": "/bots",
      "method": "DELETE",
      "handler": "FUNCTION",
      "access": 2,
      "enabled": true,
      "title": "Delete bot",
      "description": "Deletes a messaging bot by idbot. Provide idbot as a query parameter or in the request body.",
      "keywords": "bot,messaging,delete",
      "timeout": 30,
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "code": "fnDeleteBot",
      "cache_time": 0,
      "mcp": {
        "enabled": true,
        "name": "delete_bot",
        "title": "Delete Bot",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nDeletes a messaging bot by idbot. Provide idbot as a query parameter or in the request body. The row is removed and the running worker is stopped on the next lifecycle poll (within ~10s). A snapshot is versioned right before the delete, so the bot can still be recreated with 'bot_change_history' plus 'bot_restore_version' — but the deletion itself takes the bot offline immediately. To stop a bot without removing it, use `enable_disable_bot` with enabled=false instead. Background on bots: `get_bot_skill`.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "exampleRequest": {
          "idbot": "8454e48a-cbda-4f5a-94d2-c0a57429a5af"
        },
        "side_effects": "Removes the bot row, so the running worker stops on the next lifecycle poll (within ~10s) and the bot no longer answers users. A full snapshot (code, token and params) is versioned immediately before the delete, so the bot can be recreated with the same idbot via 'bot_change_history' plus 'bot_restore_version'.",
        "safe_alternative": "Use 'enable_disable_bot' with `enabled: false` to stop the bot without removing the row."
      },
      "ctrl": {},
      "cors": {},
      "custom_data": {},
      "json_schema": {
  "in": {
    "enabled": true,
    "schema": {
      "type": "object",
      "properties": {
        "idbot": {
          "type": "string",
          "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
          "description": "Bot UUID to delete (passed as query parameter or in body)."
        }
      },
      "required": [
        "idbot"
      ],
      "additionalProperties": false
    }
  },
  "out": {
    "enabled": false
  }
},
      "headers_test": {},
      "data_test": {}
    },
    {
      "idendpoint": "5ca44a0a-7d08-4bd8-8071-1567371f47f6",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "resource": "/bots/status",
      "method": "PATCH",
      "handler": "FUNCTION",
      "access": 2,
      "enabled": true,
      "title": "Enable or disable bot",
      "description": "Enables or disables a messaging bot by idbot. Provide idbot as a query parameter (or in the body) and boolean enabled in the body.",
      "keywords": "bot,messaging,enable,disable,status",
      "timeout": 30,
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "code": "fnEnableDisableBot",
      "cache_time": 0,
      "mcp": {
        "enabled": true,
        "name": "enable_disable_bot",
        "title": "Enable/Disable Bot",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nSets the USER INTENT for a messaging bot. Requires idbot (query or body) and boolean enabled in the request body. Both fields are mandatory in every call — sending only `enabled` fails with 404 Bot not found. The change takes effect immediately: enabling clears any pending backoff and triggers a start attempt right away; disabling stops the worker on the next lifecycle poll (within ~10s).\nWHEN NOT TO USE THIS TOOL:\n- A bot in `runtime_status` BACKOFF or QUARANTINED is failing for a recoverable reason (network, DNS, provider 429/5xx). It is still enabled and is being retried automatically forever. Toggling it changes nothing useful — just wait, or fix the underlying network issue.\n- A bot in DISABLED_ERROR was disabled by the system after repeated PERMANENT failures (revoked token, code that does not compile). Fix the cause with `upsert_bot`; it is re-enabled automatically. Re-enabling without fixing the cause only repeats the same failures.\nDisabling through this tool marks `disabled_by = 'user'`, and a user-disabled bot is never re-enabled automatically. Verify the result with `list_bots` (`runtime_status`) or `get_system_logs` filtering `idendpoint = <idbot>` for a `bot_started` event. Background on bots: `get_bot_skill`.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "exampleRequest": {
          "idbot": "8454e48a-cbda-4f5a-94d2-c0a57429a5af",
          "enabled": false
        },
        "side_effects": "Starts or stops the bot worker on the next lifecycle poll (within ~10s). Nothing is deleted: the code, token and params are preserved either way.",
        "safe_alternative": "Call 'list_bots' to confirm the `idbot` and the current state before toggling it."
      },
      "ctrl": {},
      "cors": {},
      "custom_data": {},
      "json_schema": {
  "in": {
    "enabled": true,
    "schema": {
      "type": "object",
      "properties": {
        "idbot": {
          "type": "string",
          "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
          "description": "Bot UUID (passed as query parameter or in body)."
        },
        "enabled": {
          "type": "boolean",
          "description": "true to enable the bot, false to disable it."
        }
      },
      "required": [
        "idbot",
        "enabled"
      ],
      "additionalProperties": false
    }
  },
  "out": {
    "enabled": false
  }
},
      "headers_test": {},
      "data_test": {
        "query": [{ "enabled": false, "key": "", "value": "", "internal_hash_row": "bot-status-q1" }],
        "body": {
          "selection": 0,
          "json": { "code": { "idbot": "8454e48a-cbda-4f5a-94d2-c0a57429a5af", "enabled": false } },
          "xml": { "code": "" },
          "text": { "value": "" },
          "form": {}
        },
        "headers": [{ "enabled": false, "key": "", "value": "", "internal_hash_row": "bot-status-h1" }],
        "auth": { "basic": { "username": "", "password": "" }, "bearer": { "token": "" }, "selection": 0 }
      }
    },
    {
      "idendpoint": "7d5c1f3a-2b64-49e8-9a17-4c8e0b6d2f95",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "resource": "/bots/backup",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "enabled": true,
      "rowkey": 996,
      "title": "Bot change history",
      "description": "Returns the ordered version history (backup list) of a bot, useful for audits and rollback analysis.",
      "keywords": "bot,history,backup,audit,rollback",
      "timeout": 30,
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "code": "fnGetBotBackupByIdBot",
      "cache_time": 0,
      "mcp": {
        "enabled": true,
        "name": "bot_change_history",
        "title": "Bot Change History",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns the ordered version history of a bot, newest first. A version is recorded on every `upsert_bot` and immediately before every `delete_bot`, and identical configurations are deduplicated, so each entry is a real change. Use 'lightweight: true' (the default, and what an agent should use) to get only idbackup, hash and createdAt. Use 'lightweight: false' only when you need to inspect the stored snapshot itself. To roll back to a specific version, copy its 'idbackup' and call 'bot_restore_version'. Background on bots: `get_bot_skill`.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idbot": "8454e48a-cbda-4f5a-94d2-c0a57429a5af"
        },
        "notes": [
          "The history survives deletion: a bot removed by mistake can be recreated in full by restoring its last version.",
          "With 'lightweight: false' the response contains the complete bot snapshot, INCLUDING its provider token. Do not echo that payload back to the user or paste it into logs.",
          "Observed runtime state (runtime_status, failure_count, …) is deliberately excluded from the snapshot: it is diagnostics, not configuration, and restoring a version never overwrites it."
        ]
      },
      "ctrl": {},
      "cors": {},
      "custom_data": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "BotChangeHistoryRequest",
            "type": "object",
            "properties": {
              "idbot": {
                "type": "string",
                "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                "description": "Bot UUID whose version history should be returned (query parameter or body)."
              },
              "lightweight": {
                "type": "boolean",
                "default": true,
                "description": "If true (recommended), returns only idbackup, hash and createdAt, without the heavy full snapshot that carries the bot token."
              }
            },
            "required": [
              "idbot"
            ],
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": false
        }
      },
      "headers_test": {},
      "data_test": {
        "query": [
          {
            "enabled": true,
            "key": "idbot",
            "value": "8454e48a-cbda-4f5a-94d2-c0a57429a5af",
            "internal_hash_row": "bot-backup-q1",
            "type": 1
          }
        ],
        "body": {
          "selection": 0,
          "json": { "code": "" },
          "xml": { "code": "" },
          "text": { "value": "" },
          "form": {}
        },
        "headers": [
          {
            "enabled": false,
            "key": "",
            "value": "",
            "internal_hash_row": "bot-backup-h1",
            "type": 1
          }
        ],
        "auth": { "basic": { "username": "", "password": "" }, "bearer": { "token": "" }, "selection": 0 }
      }
    },
    {
      "idendpoint": "0a9e64b8-31d7-4f52-8c6b-9d2743fa1e07",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "resource": "/bots/restore",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "enabled": true,
      "rowkey": 997,
      "title": "Restore bot version",
      "description": "Restores a bot to a previous version from its backup history.",
      "keywords": "bot,restore,rollback,backup",
      "timeout": 30,
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "code": "fnBotRestoreBackup",
      "cache_time": 0,
      "mcp": {
        "enabled": true,
        "name": "bot_restore_version",
        "title": "Restore Bot Version",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution and provide exact target identifiers.\nRestores a bot to a previous version using a specific 'idbackup'. This is the one-click rollback for a bad code or token change, and it also recreates a bot that was deleted, with the same idbot. To find the right idbackup, first call 'bot_change_history' and read the timestamps. Background on bots: `get_bot_skill`.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "exampleRequest": {
          "idbackup": 1
        },
        "side_effects": "Overwrites the live bot definition (code, token, params, enabled) with the stored snapshot and restarts its worker immediately. Observed runtime state is preserved. The restore is itself recorded as a new version, so the configuration you replaced is still recoverable.",
        "safe_alternative": "Call 'bot_change_history' first to confirm the exact `idbackup` and its timestamp before restoring."
      },
      "ctrl": {},
      "cors": {},
      "custom_data": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "BotRestoreBackupRequest",
            "type": "object",
            "properties": {
              "idbackup": {
                "type": "integer",
                "description": "The unique ID of the bot version to restore, as returned by 'bot_change_history'."
              }
            },
            "required": [
              "idbackup"
            ],
            "additionalProperties": false
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "type": "object",
            "properties": {
              "success": { "type": "boolean" },
              "idbot": { "type": "string", "format": "uuid" }
            }
          }
        }
      },
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": {
          "selection": 0,
          "json": { "code": { "idbackup": 1 } },
          "xml": { "code": "" },
          "text": { "value": "" },
          "form": {}
        },
        "headers": [],
        "auth": { "basic": { "username": "", "password": "" }, "bearer": { "token": "" }, "selection": 0 }
      }
    },
    {
      "idendpoint": "5d2a8f14-6c73-4e91-b0af-91c47d3b8e26",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "resource": "/interval_tasks/skill",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "enabled": true,
      "title": "Interval Tasks AI Skill",
      "description": "Returns the AI agent skill for scheduling, diagnosing and repairing recurring interval tasks (ofapi_intervaltask table), including the scheduling modes, the payload contract and the diagnostics runbook.",
      "keywords": "interval,task,schedule,cron,skill,mcp,ai,agent,docs",
      "timeout": 30,
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "cache_time": 3600,
      "code": "fnGetIntervalTaskSkill",
      "mcp": {
        "enabled": true,
        "name": "get_interval_task_skill",
        "title": "Get Interval Tasks AI Skill",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Call this FIRST whenever the user asks to schedule an endpoint, or to diagnose or repair a recurring task that is not running as expected.\nAn interval task is a row of the dedicated `ofapi_intervaltask` table that makes the scheduler call an EXISTING endpoint unattended; it holds no code of its own, so it is never created with 'endpoint_upsert'. Returns the data model and which columns are configuration versus scheduler telemetry, the two scheduling modes (fixed `interval` and `cron` with IANA timezone and execution window), the `params` payload contract, the ApiKey rules behind `idkey`, the timeout, backoff and auto-suspension behaviour, the run history, and a diagnostics runbook that maps each common symptom to the tool that resolves it. Afterwards use 'list_interval_tasks' to inspect and 'upsert_interval_task' to write.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {}
      },
      "ctrl": {},
      "cors": {},
      "custom_data": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "title": "GetIntervalTaskSkill",
            "properties": {},
            "additionalProperties": false
          }
        },
        "out": { "enabled": false }
      },
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": { "selection": 0, "json": {}, "xml": { "code": "" }, "text": { "value": "" }, "form": {} },
        "headers": [{ "enabled": false, "key": "", "value": "", "internal_hash_row": "interval-task-skill-h1" }],
        "auth": { "basic": { "username": "", "password": "" }, "bearer": { "token": "" }, "selection": 0 }
      }
    },
    {
      "idendpoint": "3f1b7c62-9a4d-4c58-8f2e-6b0d51a7c401",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "resource": "/bots/skill",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "enabled": true,
      "title": "Bots AI Skill",
      "description": "Returns the general AI agent skill for creating and operating messaging bots (ofapi_bot table), including the provider model, the token/AppVar rules and the shared JavaScript sandbox core.",
      "keywords": "bot,skill,mcp,ai,agent,provider,docs",
      "timeout": 30,
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "cache_time": 3600,
      "code": "fnGetBotSkill",
      "mcp": {
        "enabled": true,
        "name": "get_bot_skill",
        "title": "Get Bots AI Skill",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Call this FIRST whenever the user asks to create, modify, debug or operate a messaging bot.\nOpenFusionAPI runs messaging bots as rows of the dedicated `ofapi_bot` table, NOT as endpoints, and there is no bot endpoint handler. Returns the bot data model, the `provider` concept (currently only `telegram` is executed by the runtime; `whatsapp` and `ms_teams` are reserved for future use), how the `token` resolves application variables, the lifecycle and auto-disable rules, the observability contract, the CRUD workflow using `list_bots`, `upsert_bot`, `enable_disable_bot` and `delete_bot`, and the shared JavaScript sandbox skill (already embedded in the response). Afterwards call `get_bot_provider_skill` for the platform specifics.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {}
      },
      "ctrl": {},
      "cors": {},
      "custom_data": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "title": "GetBotSkill",
            "properties": {},
            "additionalProperties": false
          }
        },
        "out": { "enabled": false }
      },
      "headers_test": {},
      "data_test": {
        "query": [],
        "body": { "selection": 0, "json": {}, "xml": { "code": "" }, "text": { "value": "" }, "form": {} },
        "headers": [{ "enabled": false, "key": "", "value": "", "internal_hash_row": "bot-skill-h1" }],
        "auth": { "basic": { "username": "", "password": "" }, "bearer": { "token": "" }, "selection": 0 }
      }
    },
    {
      "idendpoint": "7c9e4a18-2f65-4d0b-9ab3-5e81c2d6f902",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "resource": "/bots/skill/provider",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "enabled": true,
      "title": "Bot Provider AI Skill",
      "description": "Returns the provider-specific AI agent skill for one messaging provider. Only 'telegram' is executed by the runtime today.",
      "keywords": "bot,provider,telegram,grammy,skill,mcp,docs",
      "timeout": 30,
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "cache_time": 3600,
      "code": "fnGetBotProviderSkill",
      "mcp": {
        "enabled": true,
        "name": "get_bot_provider_skill",
        "title": "Get Bot Provider AI Skill",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Call after `get_bot_skill` and before writing or debugging provider-specific bot code.\nReturns the platform skill for one bot `provider`. For `telegram` it covers the grammY integration: the pre-created `$BOT` instance (never call `new grammy.Bot()` or `$BOT.start()`), `$BOT_TOKEN`, the `grammy` module namespace, how application variables and `bot.params` are merged into the sandbox, the fixed `allowed_updates` list that limits which grammY listeners can ever fire, the 10s script evaluation budget, the restart/auto-disable policy, the error taxonomy and how to read bot logs. Only `telegram` is executed by the runtime today; `whatsapp` and `ms_teams` are reserved provider names with no worker implementation. Use `get_bot_skill` to list the documented providers.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": { "provider": "telegram" }
      },
      "ctrl": {},
      "cors": {},
      "custom_data": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "type": "object",
            "title": "GetBotProviderSkill",
            "properties": {
              "provider": {
                "type": "string",
                "minLength": 1,
                "maxLength": 50,
                "pattern": "^[a-z0-9_-]+$",
                "description": "Messaging provider in lowercase. Documented and executed today: 'telegram'. Reserved but not executed: 'whatsapp', 'ms_teams'."
              }
            },
            "required": ["provider"],
            "additionalProperties": false
          }
        },
        "out": { "enabled": false }
      },
      "headers_test": {},
      "data_test": {
        "query": [
          { "enabled": true, "key": "provider", "value": "telegram", "internal_hash_row": "bot-provider-skill-q1" }
        ],
        "body": { "selection": 0, "json": {}, "xml": { "code": "" }, "text": { "value": "" }, "form": {} },
        "headers": [{ "enabled": false, "key": "", "value": "", "internal_hash_row": "bot-provider-skill-h1" }],
        "auth": { "basic": { "username": "", "password": "" }, "bearer": { "token": "" }, "selection": 0 }
      }
    },
    {
      "idendpoint": "a3f8c1d2-6e7b-4a9f-b5c0-8d2e1f3a4b56",
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "resource": "/bots/logs",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "enabled": true,
      "rowkey": 999,
      "title": "Bot lifecycle logs",
      "description": "Returns lifecycle event logs (start, stop, errors, retries) for a specific bot. Default window is 24 hours.",
      "keywords": "bot,logs,lifecycle,events,errors",
      "timeout": 30,
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "cache_time": 0,
      "code": "fnGetBotLogs",
      "mcp": {
        "enabled": true,
        "name": "bot_lifecycle_logs",
        "title": "Bot Lifecycle Logs",
        "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Returns the lifecycle event history of a specific bot (starts, stops, errors, retries). Default window is 24 hours, configurable up to 72. Requires 'idbot'.\nRows come compact by default (identity, `event`, `log_level`, `status_code`, `error_type`, `duration_ms`, snapshots) — the larger fields (`message`, `stack`, `provider_response`, `metadata`) are omitted unless you set `lightweight: false`.",
        "operation_mode": "read",
        "requires_explicit_confirmation": false,
        "side_effects": "No persistent write side effects expected.",
        "safe_alternative": "N/A",
        "exampleRequest": {
          "idbot": "8454e48a-cbda-4f5a-94d2-c0a57429a5af",
          "last_hours": 24
        }
      },
      "ctrl": {},
      "cors": {},
      "custom_data": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "GetBotLogsRequest",
            "type": "object",
            "properties": {
              "idbot": {
                "type": "string",
                "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                "description": "Bot UUID whose logs should be returned (required)."
              },
              "idapp": {
                "type": "string",
                "description": "Optional. Application UUID to narrow the bot's logs to one app."
              },
              "provider": {
                "type": "string",
                "description": "Optional. Platform/provider name (telegram, whatsapp, ms_teams...)."
              },
              "environment": {
                "type": "string",
                "enum": ["dev", "qa", "prd"],
                "description": "Optional. Bot environment. 'prd' also matches legacy rows without an environment."
              },
              "trace_id": {
                "type": "string",
                "description": "Optional. Correlation ID of a single bot start attempt and its worker lifetime."
              },
              "error_type": {
                "type": "string",
                "description": "Optional. Classified error type, or comma-separated list (e.g. 'INVALID_TOKEN,CONNECTION_ERROR')."
              },
              "last_hours": {
                "type": "integer",
                "default": 24,
                "minimum": 1,
                "maximum": 72,
                "description": "Hours to look back (1-72, default 24). Use start_date/end_date instead for an explicit range."
              },
              "start_date": {
                "type": "string",
                "description": "Optional. Start datetime (inclusive). Send together with end_date for an explicit range."
              },
              "end_date": {
                "type": "string",
                "description": "Optional. End datetime (inclusive). Send together with start_date for an explicit range."
              },
              "limit": {
                "type": "integer",
                "default": 200,
                "minimum": 1,
                "maximum": 10000,
                "description": "Max records to return."
              },
              "offset": {
                "type": "integer",
                "default": 0,
                "minimum": 0,
                "description": "Offset for pagination."
              },
              "order": {
                "type": "string",
                "default": "timestamp",
                "description": "Field used for sorting."
              },
              "orderDirection": {
                "type": "string",
                "enum": ["ASC", "DESC"],
                "default": "DESC",
                "description": "Sort direction."
              },
              "event": {
                "type": "string",
                "description": "Filter by event name or comma-separated list (e.g. 'bot_started,bot_stopped')."
              },
              "log_level": {
                "type": "integer",
                "minimum": 0,
                "maximum": 5,
                "description": "Minimum log level (0=TRACE..5=FATAL). Default returns all."
              },
              "lightweight": {
                "type": "boolean",
                "default": true,
                "description": "When true (default), omits the large fields (message, stack, provider_response, metadata) to save tokens. Set false only when you need the event detail or stack traces."
              }
            },
            "required": ["idbot"],
            "additionalProperties": false
          }
        },
        "out": { "enabled": false }
      },
      "headers_test": {},
      "data_test": {
        "query": [
          { "enabled": true, "key": "idbot", "value": "8454e48a-cbda-4f5a-94d2-c0a57429a5af", "internal_hash_row": "bot-logs-q1" }
        ],
        "body": { "selection": 0, "json": {}, "xml": { "code": "" }, "text": { "value": "" }, "form": {} },
        "headers": [{ "enabled": false, "key": "", "value": "", "internal_hash_row": "bot-logs-h1" }],
        "auth": { "basic": { "username": "", "password": "" }, "bearer": { "token": "" }, "selection": 0 }
      }
    },
    {
      "ctrl": { "admin": true },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "user_update",
        "title": "Update System User",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution.\nUpdates an existing system user by iduser. Fields iduser and username are immutable. Any other field can be updated: first_name, last_name, email, enabled, ctrl, exp_time, start_date, end_date. If 'password' is provided it is stored hashed. Note the asymmetry with 'user_create': the password policy (length, upper, lower) is enforced on CREATE and NOT on UPDATE, so this tool will accept a weak password. If you need the policy applied, validate it yourself before calling, or recreate the user. Call 'list_users' first to obtain the iduser.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Overwrites the specified fields of the user row. A password change takes effect on next login.",
        "safe_alternative": "Call 'list_users' first to confirm the iduser and current values."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "UserUpdateRequest",
            "type": "object",
            "required": ["iduser"],
            "additionalProperties": false,
            "properties": {
              "iduser": { "type": "integer", "description": "ID of the user to update (required, immutable)." },
              "first_name": { "type": "string", "description": "First name." },
              "last_name": { "type": "string", "description": "Last name." },
              "email": { "type": "string", "description": "Email address." },
              "password": { "type": "string", "minLength": 8, "description": "New password (stored hashed, optional)." },
              "enabled": { "type": ["boolean", "integer"], "enum": [true, false, 0, 1], "description": "Enable or disable the user." },
              "ctrl": { "type": "object", "description": "Access control attributes (JSON)." },
              "exp_time": { "type": "integer", "minimum": 1, "description": "Token expiration time in seconds." },
              "start_date": { "type": "string", "format": "date", "description": "Validity start date." },
              "end_date": { "type": "string", "format": "date", "description": "Validity end date." }
            }
          }
        },
        "out": { "enabled": false }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "b1a2c3d4-e5f6-7890-abcd-ef0123456701",
      "rowkey": 801,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/user/update",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Update System User",
      "description": "Update an existing system user by iduser.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "user,update",
      "code": "fnUpdateUser",
      "cache_time": 0,
      "createdAt": "2026-08-26T00:00:00.000Z",
      "updatedAt": "2026-08-26T00:00:00.000Z"
    },
    {
      "ctrl": { "admin": true },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "user_delete",
        "title": "Delete System User",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution.\nPermanently deletes a system user by iduser. The operation is irreversible. Call 'list_users' first to obtain the iduser.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Permanently removes the user row. The user can no longer log in.",
        "safe_alternative": "Call 'list_users' first to confirm the iduser."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "UserDeleteRequest",
            "type": "object",
            "required": ["iduser"],
            "additionalProperties": false,
            "properties": {
              "iduser": { "type": "integer", "description": "ID of the user to delete (required)." }
            }
          }
        },
        "out": { "enabled": false }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "b1a2c3d4-e5f6-7890-abcd-ef0123456702",
      "rowkey": 802,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/user/delete",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Delete System User",
      "description": "Permanently delete a system user.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "user,delete",
      "code": "fnDeleteUser",
      "cache_time": 0,
      "createdAt": "2026-08-26T00:00:00.000Z",
      "updatedAt": "2026-08-26T00:00:00.000Z"
    },
    {
      "ctrl": { "admin": true },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "apiclient_update",
        "title": "Update API Client",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution.\nUpdates an existing external API client by idclient. Fields idclient and username are immutable. Any other field can be updated: first_name, last_name, email, status, document_id, document_type, phone, startAt, endAt, exp_time, custom_data. If 'password' is provided it is stored hashed. As with 'user_update', the password policy is enforced on create and not on update, so a weak password is accepted here. Call 'list_api_clients' first to obtain the idclient.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Overwrites the specified fields of the ApiClient row. A password change takes effect on next login.",
        "safe_alternative": "Call 'list_api_clients' first to confirm the idclient and current values."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "ApiClientUpdateRequest",
            "type": "object",
            "required": ["idclient"],
            "additionalProperties": false,
            "properties": {
              "idclient": { "type": "string", "format": "uuid", "description": "UUID of the client to update (required, immutable)." },
              "first_name": { "type": "string", "description": "First name." },
              "last_name": { "type": "string", "description": "Last name." },
              "email": { "type": "string", "description": "Email address." },
              "password": { "type": "string", "minLength": 8, "description": "New password (stored hashed, optional)." },
              "status": { "type": "string", "enum": ["initial", "active", "suspended", "inactive"], "description": "Client status." },
              "document_id": { "type": "string", "description": "Document ID number." },
              "document_type": { "type": "string", "enum": ["passport", "unknown", "id_card", "driver_license", "tax_id", "social_security", "other"], "description": "Document type." },
              "phone": { "type": "string", "description": "Phone number." },
              "startAt": { "type": "string", "format": "date-time", "description": "Validity start date." },
              "endAt": { "type": ["string", "null"], "format": "date-time", "description": "Validity end date. Null means no expiration." },
              "exp_time": { "type": "integer", "minimum": 1, "description": "Token expiration time in seconds." },
              "custom_data": { "type": "object", "description": "Custom data (JSON)." }
            }
          }
        },
        "out": { "enabled": false }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "b1a2c3d4-e5f6-7890-abcd-ef0123456703",
      "rowkey": 803,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/apiclient/update",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Update API Client",
      "description": "Update an existing external API client.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "apiclient,update",
      "code": "fnUpdateApiClient",
      "cache_time": 0,
      "createdAt": "2026-08-26T00:00:00.000Z",
      "updatedAt": "2026-08-26T00:00:00.000Z"
    },
    {
      "ctrl": { "admin": true },
      "cors": {},
      "mcp": {
        "enabled": true,
        "name": "apiclient_delete",
        "title": "Delete API Client",
        "description": "WRITE OPERATION: This tool modifies persistent data or runtime system state. Use only with explicit user authorization.\nPrecondition: Confirm user intent before execution.\nPermanently deletes an external API client by idclient. Associated ApiKeys are also removed. The operation is irreversible. Call 'list_api_clients' first to obtain the idclient.",
        "operation_mode": "write",
        "requires_explicit_confirmation": true,
        "side_effects": "Permanently removes the ApiClient row and all its associated ApiKey rows. The client can no longer authenticate.",
        "safe_alternative": "Call 'list_api_clients' first to confirm the idclient."
      },
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "ApiClientDeleteRequest",
            "type": "object",
            "required": ["idclient"],
            "additionalProperties": false,
            "properties": {
              "idclient": { "type": "string", "format": "uuid", "description": "UUID of the client to delete (required)." }
            }
          }
        },
        "out": { "enabled": false }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "b1a2c3d4-e5f6-7890-abcd-ef0123456704",
      "rowkey": 804,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/apiclient/delete",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Delete API Client",
      "description": "Permanently delete an external API client and its ApiKeys.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "apiclient,delete",
      "code": "fnDeleteApiClient",
      "cache_time": 0,
      "createdAt": "2026-08-26T00:00:00.000Z",
      "updatedAt": "2026-08-26T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "6a0e8a10-c0a1-4d2f-b3c4-9e0d8a7b6f01",
      "rowkey": 901,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 15,
      "resource": "/user/recovery/options",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "title": "Recovery Options (password reset channels)",
      "description": "Returns which password recovery channels (email/telegram) are globally enabled for the platform, without per-user information. The GUI uses it to hide disabled channels on the forgot-password form.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "password,recovery,forgot,options,channels",
      "code": "fnRecoveryOptions",
      "cache_time": 0,
      "createdAt": "2026-09-06T00:00:00.000Z",
      "updatedAt": "2026-09-06T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "ForgotPasswordRequest",
            "type": "object",
            "required": ["username"],
            "additionalProperties": false,
            "properties": {
              "username": { "type": "string", "minLength": 1, "description": "Platform username requesting the password recovery." },
              "channel": { "type": "string", "enum": ["email", "telegram"], "description": "Preferred delivery channel. Falls back to the other channel when not viable." },
              "environment": { "type": "string", "enum": ["dev", "qa", "prd"], "description": "Environment whose AppVars configure the channels (default prd)." }
            }
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "title": "ForgotPasswordResponse",
            "type": "object",
            "properties": {
              "success": { "type": "boolean" },
              "message": { "type": "string" },
              "channel": { "type": ["string", "null"], "enum": ["email", "telegram", null] }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "6a0e8a10-c0a1-4d2f-b3c4-9e0d8a7b6f02",
      "rowkey": 902,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 20,
      "resource": "/user/forgotpassword",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 0,
      "title": "Forgot Password (request OTP)",
      "description": "Generates a 6-digit one-time code and delivers it by email or Telegram (channel selection with fallback). Response is intentionally generic to avoid leaking whether the account exists.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "password,recovery,forgot,otp,reset",
      "code": "fnForgotPassword",
      "cache_time": 0,
      "createdAt": "2026-09-06T00:00:00.000Z",
      "updatedAt": "2026-09-06T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "ResetPasswordConfirmRequest",
            "type": "object",
            "required": ["username", "otp", "newPassword"],
            "additionalProperties": false,
            "properties": {
              "username": { "type": "string", "minLength": 1, "description": "Platform username." },
              "otp": { "type": "string", "minLength": 6, "maxLength": 6, "description": "6-digit one-time code received by email or Telegram." },
              "newPassword": { "type": "string", "minLength": 8, "description": "New password. Must meet the security requirements." }
            }
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "title": "ResetPasswordConfirmResponse",
            "type": "object",
            "properties": {
              "success": { "type": "boolean" },
              "message": { "type": ["string", "null"] },
              "username": { "type": ["string", "null"] },
              "error": { "type": ["string", "null"] }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "6a0e8a10-c0a1-4d2f-b3c4-9e0d8a7b6f03",
      "rowkey": 903,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 15,
      "resource": "/user/resetpassword/confirm",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 0,
      "title": "Reset Password Confirm (redeem OTP)",
      "description": "Redeems the one-time code and sets the new password for the user. The code is single-use, expires in 30 minutes and allows up to 5 attempts.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "password,reset,recovery,otp,confirm",
      "code": "fnResetPasswordConfirm",
      "cache_time": 0,
      "createdAt": "2026-09-06T00:00:00.000Z",
      "updatedAt": "2026-09-06T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": true,
          "schema": {
            "title": "LinkTelegramRequest",
            "type": "object",
            "required": ["chat_id"],
            "additionalProperties": false,
            "properties": {
              "chat_id": { "type": ["string", "number"], "description": "Telegram chat id to link to the authenticated user account." }
            }
          }
        },
        "out": {
          "enabled": true,
          "schema": {
            "title": "LinkTelegramResponse",
            "type": "object",
            "properties": {
              "success": { "type": "boolean" },
              "message": { "type": "string" }
            }
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "6a0e8a10-c0a1-4d2f-b3c4-9e0d8a7b6f04",
      "rowkey": 904,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 15,
      "resource": "/user/linktelegram",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Link Telegram Chat",
      "description": "Links the Telegram chat where the user is talking with the bot to the authenticated user account, stored in custom_data.telegram_chat_id. Required for delivering recovery codes over Telegram.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "telegram,link,chat,recovery,password",
      "code": "fnLinkTelegram",
      "cache_time": 0,
      "createdAt": "2026-09-06T00:00:00.000Z",
      "updatedAt": "2026-09-06T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "6a0e8a10-c0a1-4d2f-b3c4-9e0d8a7b6f05",
      "rowkey": 905,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 15,
      "resource": "/user/recoverycleanup",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Cleanup Recovery Tokens",
      "description": "Deletes consumed/expired password recovery requests. Maintenance endpoint expected to be invoked periodically by an interval task.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "password,recovery,cleanup,otp,maintenance",
      "code": "fnCleanupRecoveryTokens",
      "cache_time": 0,
      "createdAt": "2026-09-06T00:00:00.000Z",
      "updatedAt": "2026-09-06T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": {},
      "json_schema": {
        "in": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        },
        "out": {
          "enabled": false,
          "schema": {
            "type": "object",
            "properties": {},
            "additionalProperties": true
          }
        }
      },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "c3d4e5f6-7a8b-4c9d-ab0e-f1a2b3c4d5e6",
      "rowkey": 906,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 60,
      "resource": "/audit/log/prune",
      "method": "POST",
      "handler": "FUNCTION",
      "access": 2,
      "title": "Prune Audit Log Retention",
      "description": "Deletes audit trail entries older than the configured retention (AppVar $_VAR_AUDIT_LOG_RETENTION_DAYS, default 365). Maintenance endpoint expected to be invoked periodically by an interval task.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "audit,auditoria,retention,prune,cleanup,maintenance",
      "code": "fnAuditLogRetentionPrune",
      "cache_time": 0,
      "createdAt": "2026-09-20T00:00:00.000Z",
      "updatedAt": "2026-09-20T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": { "enabled": false },
      "json_schema": { "in": { "enabled": true, "schema": { "title": "AsyncStatusRequest", "type": "object", "additionalProperties": true, "properties": { "id": { "type": "string", "format": "uuid" } } } }, "out": { "enabled": false } },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "e1f2e3f4-5a6b-4c7d-8e9f-0123456789ab",
      "rowkey": 907,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/async/status",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "title": "Async Job Status",
      "description": "Returns the status of an async job. Requires job_token (via query or header x-job-token) to match the job's stored token.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "async,status,system",
      "code": "fnGetAsyncJobStatus",
      "cache_time": 0,
      "createdAt": "2026-10-26T00:00:00.000Z",
      "updatedAt": "2026-10-26T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": { "enabled": false },
      "json_schema": { "in": { "enabled": true, "schema": { "title": "AsyncResultRequest", "type": "object", "additionalProperties": true, "properties": { "id": { "type": "string", "format": "uuid" } } } }, "out": { "enabled": false } },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "e1f2e3f4-5a6b-4c7d-8e9f-0123456789ac",
      "rowkey": 908,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/async/result",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 0,
      "title": "Async Job Result",
      "description": "Returns the result of an async job. Requires job_token. Handles binary (base64 internally, served raw with its content-type), JSON and plain text.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "async,result,system",
      "code": "fnGetAsyncJobResult",
      "cache_time": 0,
      "createdAt": "2026-10-26T00:00:00.000Z",
      "updatedAt": "2026-10-26T00:00:00.000Z"
    },
    {
      "ctrl": {},
      "cors": {},
      "mcp": { "enabled": true, "name": "list_async_jobs", "title": "List Async Jobs", "description": "READ ONLY: This tool does not modify persistent data.\nUsage: Safe for diagnostics, discovery, and analysis workflows.\nReturns async jobs with filters: idapp, status, environment. Requires system access (access 2+).", "operation_mode": "read", "requires_explicit_confirmation": false, "side_effects": "No persistent write side effects expected.", "safe_alternative": "N/A" },
      "json_schema": { "in": { "enabled": true, "schema": { "title": "ListAsyncJobsRequest", "type": "object", "additionalProperties": false, "properties": { "idapp": { "type": "string", "format": "uuid", "description": "Filter by app id (required if filtering by app)" }, "status": { "type": "string", "enum": ["PENDING","RUNNING","COMPLETED","FAILED","EXPIRED"] }, "environment": { "type": "string" } } } }, "out": { "enabled": false } },
      "custom_data": {},
      "headers_test": {},
      "data_test": {},
      "idendpoint": "e1f2e3f4-5a6b-4c7d-8e9f-0123456789ad",
      "rowkey": 909,
      "enabled": true,
      "idapp": "cfcd2084-95d5-65ef-66e7-dff9f98764da",
      "environment": "prd",
      "timeout": 30,
      "resource": "/system/async/jobs",
      "method": "GET",
      "handler": "FUNCTION",
      "access": 2,
      "title": "List Async Jobs",
      "description": "Protected endpoint (system/admin). Lists async jobs. Supports filters by idapp, status, environment.",
      "price_by_request": 1,
      "price_kb_request": 1,
      "price_kb_response": 1,
      "keywords": "async,jobs,list,system",
      "code": "fnListAsyncJobs",
      "cache_time": 0,
      "createdAt": "2026-10-26T00:00:00.000Z",
      "updatedAt": "2026-10-26T00:00:00.000Z"
    }
  ]
}

/* ────────────────────────────────────────────────────────────────────────────
 * Política de seguridad del seed de la app `system`
 * ────────────────────────────────────────────────────────────────────────────
 *
 * El seed se re-aplica en cada arranque (`defaultApps()` → `restoreAppFromBackup`),
 * así que esta normalización es la forma de que los cambios de `access` y `ctrl`
 * lleguen también a bases ya desplegadas sin editar 137 bloques JSON a mano.
 *
 * Reglas:
 *   1. `PUBLIC_ENDPOINTS` se quedan en `access: 0` porque sin ellas nadie puede
 *      autenticarse (login, recuperación de contraseña, WebSocket).
 *      `/server/version` también es pública: la GUI la consulta antes del login.
 *      `POST /database/hooks` sigue en esta lista a propósito —lo emite el propio
 *      servidor contra `localhost` y no tiene sesión que presentar—, pero el
 *      receptor ya no se fía del cuerpo: valida que el llamador sea loopback, la
 *      firma compartida (`OFAPI_DB_HOOK_SECRET`) y el payload. Ver
 *      src/lib/server/runtime/hookSignature.js y hookPayload.js.
 *   2. Cualquier otro endpoint que hoy sea público pasa a `access: 2` (Bearer).
 *   3. Los antiguos `access: 3` (Bearer + Basic) pasan a `access: 2`. En la app
 *      `system` el runtime ya ignoraba el fallback Basic; el cambio alinea el
 *      seed con el comportamiento real y elimina la superficie de fuerza bruta.
 *   4. `AUTHENTICATED_ENDPOINTS` solo exigen sesión válida (documentación,
 *      discovery, polling, self-service). No exigen un permiso granular para no
 *      romper la GUI de usuarios sin `as_admin`.
 *   5. El resto se resuelve por `resourceMapper.js` (recurso + acción) y, si no
 *      hay recurso, se deniega (fail-closed).
 */
const PUBLIC_ENDPOINTS = new Set([
  "POST /system/login",
  "POST /user/forgotpassword",
  "POST /user/resetpassword/confirm",
  "GET /user/recovery/options",
  "GET /apiclient/login",
  // Sigue siendo público (no necesita sesión: lo emite el propio servidor), pero
  // el receptor valida loopback + firma + payload en `checkwebHookDB`.
  "POST /database/hooks",
  "WS /websocket/hooks",
  "WS /websocket/server",
  "GET /server/version",
  // El handler ASYNC_WRAPPER devuelve un job_token al caller y estos dos
  // endpoints se consultan con ese token, sin sesión. No son enumerables: sin
  // el token responden 401. Deben seguir siendo públicos.
  "GET /system/async/status",
  "GET /system/async/result",
]);

const AUTHENTICATED_ENDPOINTS = new Set([
  // Documentación / discovery / skills
  "GET /api/agent_onboarding",
  "GET /api/handler/documentation",
  "GET /api/handler/skill",
  "GET /api/handler/js/libraries",
  "GET /libopenfusionapi/version/last",
  "GET /interval_tasks/skill",
  "GET /bots/skill",
  "GET /bots/skill/provider",
  // Bootstrap de la GUI (ambiente, handlers, logout)
  "GET /system/environment",
  "GET /system/environment/0.01",
  "GET /system/method/0.01",
  "GET /system/handler/0.01",
  "GET /system/handler/js/functions",
  "POST /system/logout/0.01",
  // Información / métricas de solo lectura
  "GET /information/static",
  "GET /information/dynamic",
  "GET /app/internal/metrics",
  "GET /responses/status_code/count",
  "GET /log/app/summary",
  "GET /cache/response/size",
]);

function applySystemSecurityPolicy(app) {
  if (!app || !Array.isArray(app.endpoints)) return;

  for (const ep of app.endpoints) {
    if (!ep || typeof ep !== "object") continue;

    const key = `${String(ep.method || "").toUpperCase()} ${ep.resource}`;
    ep.ctrl = ep.ctrl && typeof ep.ctrl === "object" && !Array.isArray(ep.ctrl)
      ? { ...ep.ctrl }
      : {};

    if (PUBLIC_ENDPOINTS.has(key)) {
      ep.access = 0;
      delete ep.ctrl.authenticated;
      continue;
    }

    // Todo lo demás exige token. Los `access: 3` de system no tenían un
    // fallback Basic real, pero se normalizan igualmente a Bearer.
    if (ep.access === 0 || ep.access === 3) {
      ep.access = 2;
    }

    if (AUTHENTICATED_ENDPOINTS.has(key)) {
      ep.ctrl.authenticated = true;
    } else {
      delete ep.ctrl.authenticated;
    }

    // `ctrl.users` sigue siendo la allowlist por endpoint (array de iduser).
    // El seed la deja vacía (= sin restricción por usuario).
    if (ep.ctrl.users !== undefined && !Array.isArray(ep.ctrl.users)) {
      delete ep.ctrl.users;
    }
  }
}

applySystemSecurityPolicy(system_app);