# Authentication Implementation

## Sequence Diagrams

### Registration — Success and Failure

```mermaid
sequenceDiagram
    actor Client
    participant API as FastAPI
    participant Controller as LoginController
    participant Password as PasswordAuth
    participant DAO as UserDao
    participant DB as PostgreSQL
    participant Session as SessionAuth

    Client->>API: POST /api/auth/register
    API->>Controller: try_register(username, password)
    Controller->>Password: hash_password(password)
    Password-->>Controller: Password hash
    Controller->>DAO: create_user(username, hash)
    DAO->>DB: INSERT ON CONFLICT DO NOTHING
    DB-->>DAO: User row or no row

    alt User created
        DAO->>DB: COMMIT
        DAO-->>Controller: User
        Controller->>Session: create_access_token(account_id)
        Session-->>Controller: JWT
        Controller-->>API: Token
        API-->>Client: 200 OK — access token
    else Username already exists
        DAO-->>Controller: None
        Controller-->>API: HTTP 409 Conflict
        API-->>Client: Username already exists
    end
```

### Login — Success and Failure

```mermaid
sequenceDiagram
    actor Client
    participant API as FastAPI
    participant Controller as LoginController
    participant DAO as UserDao
    participant Password as PasswordAuth
    participant Session as SessionAuth

    Client->>API: POST /api/auth/login
    API->>Controller: try_login(username, password)
    Controller->>DAO: get_user_by_username(username)
    DAO-->>Controller: User or None

    alt User exists
        Controller->>Password: verify_password(password, stored_hash)
        Password-->>Controller: Valid or invalid
    else User does not exist
        Controller->>Password: verify_unknown_user(password)
        Note over Password: Verify against dummy hash
        Password-->>Controller: Verification completed
    end

    alt Credentials valid
        Controller->>Session: create_access_token(account_id)
        Session-->>Controller: JWT
        Controller-->>API: Token
        API-->>Client: 200 OK — access token
    else Credentials invalid
        Controller-->>API: HTTP 401 Unauthorized
        API-->>Client: Incorrect username or password
    end
```

## HTTP Exceptions

| Status             | Exception                   | Raised from                                                                            | Condition                                                |
| ------------------ | --------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `401 Unauthorized` | `USER_DETAILS_EXCEPTION`    | `LoginController.try_login()`                                                          | Username not found or password incorrect.                |
| `401 Unauthorized` | `CREDENTIALS_EXCEPTION`     | `get_current_user()`                                                                   | Token has no user ID, or referenced user does not exist. |
| `403 Forbidden`    | `FORBIDDEN_EXCEPTION`       | Defined in `src/http_exceptions.py`; not currently raised in the shown implementation. | Insufficient permissions.                                |
| `409 Conflict`     | `USERNAME_EXISTS_EXCEPTION` | `LoginController.try_register()`                                                       | Username already exists.                                 |

### Other Possible Failures

- **Database errors:** `UserDao` can propagate database exceptions during queries, inserts, or commits.
- **Request validation:** FastAPI may return `422 Unprocessable Entity` when required form fields or request data are invalid.
- **Configuration errors:** Missing required environment variables can cause settings initialization to fail.
- **Unexpected errors:** Other unhandled exceptions may result in `500 Internal Server Error`.

## Successful Responses

### Registration and Login

Both endpoints return a `Token` model serialised as JSON:

```json
{
  "access_token": "<jwt>",
  "token_type": "bearer"
}
```

The JWT contains the user's database account ID in the `sub` claim and an expiry timestamp. Tokens expire after 60 minutes by default.

### Get Current User

`GET /api/users/me` requires a valid bearer token and returns the `UserPD` response model:

```json
{
  "account_id": 123,
  "username": "example"
}
```

The values are illustrative. The response excludes the password hash and other internal user fields.

## Configuration Local

1. Copy `backend/.envexample` to `backend/.env`.
2. Configure `LOGIN_SECRET_KEY` and `LOGIN_DUMMY_HASH` using `openssl rand -hex 32` to generate secrets.
