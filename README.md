# Auto Lambda Alphaverse User Shipping Details

Lambda/Express API to manage user shipping data (UserShippingDetails) using Postgres and Sequelize. The service encrypts sensitive fields in the database and returns decrypted data in the responses.

**Requirements**
- Node.js 18+
- PostgreSQL 12+

**Installation**
1. `npm install`
2. `npm run dev`

**Environment Variables**

| Variable | Description |
| --- | --- |
| `PORT` | Puerto HTTP local. |
| `DB_HOST` | Host de Postgres. |
| `DB_PORT` | Puerto de Postgres. |
| `DB_NAME` | Base de datos. |
| `DB_USER` | Usuario de Postgres. |
| `DB_PASS` | Password de Postgres. |
| `ENCRYPTION_KEY` | Clave base64 de 32 bytes para AES-256-GCM. |

Generate a valid key:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```


**Database**

Expected table: UserShippingDetails (one row per user).

```sql
CREATE TABLE "user_shipping_detail_user" (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  address1 VARCHAR(255) NOT NULL,
  address2 VARCHAR(255),
  city VARCHAR(255) NOT NULL,
  province VARCHAR(255) NOT NULL,
  post_code VARCHAR(255) NOT NULL,
  country_code VARCHAR(10) NOT NULL,
  country VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Encrypted fields in DB: `address1`, `address2`, `city`, `province`, `post_code`, `country`.

**Routes**

Base path: `/auto-lambda-alphaverse-user-shipping-details`

- `GET /health`
- `POST /user-shipping-details`
- `GET /user-shipping-details/:userId`
- `GET /user-shipping-details`
- `PATCH /user-shipping-details/:userId`
- `DELETE /user-shipping-details/:userId`

**Payload POST/PATCH**

- `userId` (UUID)
- `address1` (string)
- `address2` (string, opcional)
- `city` (string)
- `province` (string)
- `postCode` (string)
- `country` (string, nombre o codigo ISO-2)

**Validations**

- `userId` must be a UUID.
- `country` accepts a name or an ISO-2 code.
- Supported names (case-insensitive): `Peru`, `Colombia`, `Mexico`, `Argentina`, `USA`, `United States`, `United States of America`, `Spain`.
- Required strings must not be empty.

**Responses and Errors**

- `POST /user-shipping-details`
  - `201` + JSON(UserShippingDetails)
  - `400` `{ "error": "INVALID_ENTRIES" }`
- `GET /user-shipping-details/:userId`
  - `200` + JSON(UserShippingDetails)
  - `404` `{ "error": "NO_SUCH_USER" }`
- `GET /user-shipping-details`
  - `200` + JSON(UserShippingDetails[])
  - `400` `{ "error": "INVALID_ENTRIES" }`
- `PATCH /user-shipping-details/:userId`
  - `200` + JSON(UserShippingDetails)
  - `400` `{ "error": "INVALID_ENTRIES" }`
- `DELETE /user-shipping-details/:userId`
  - `200` + JSON(UserShippingDetails)
  - `404` `{ "error": "NO_SUCH_USER" }`

**POST Example**

```json
{
  "userId": "5d9e1a18-6f6c-4b67-9a8a-0b3bbf6b6a21",
  "address1": "Av Siempre Viva 123",
  "address2": "Dpto 502",
  "city": "Lima",
  "province": "Lima",
  "postCode": "15000",
  "country": "Peru"
}
```

**Lambda**

Handler: `src/lambda_function.js` exporta `lambda_handler`.

**Notes**

Commands must be executed from the root of the repository.
