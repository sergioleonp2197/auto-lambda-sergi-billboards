import { Sequelize } from 'sequelize';
import { SecretsManagerClient,GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";
import dotenv from 'dotenv';

dotenv.config();

const secret_name = process.env.DB_POSTGRES_CREDENTIALS_SECRET_NAME;

const client = new SecretsManagerClient({
  region: "us-east-1",
});

let response;

try {
  response = await client.send(
    new GetSecretValueCommand({
      SecretId: secret_name,
      VersionStage: "AWSCURRENT",
    })
  );
} catch (error) {
  throw error;
}

const secret = JSON.parse(response.SecretString);

const sequelize = new Sequelize(
  secret.POSTGRES_DB_NAME, 
  secret.POSTGRES_DB_USERNAME, 
  secret.POSTGRES_DB_PASSWORD, 
  {
    host: secret.POSTGRES_DB_ENDPOINT,
    port: secret.POSTGRES_DB_PORT,
    dialect: secret.POSTGRES_DB_DIALECT,
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      }
    }
  }
);

export default sequelize;
