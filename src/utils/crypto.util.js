import crypto from "crypto";

const ALGO = "aes-256-gcm";
const IV_LENGTH = 12;

const getKey = () => {
  const raw = process.env.ENCRYPTION_KEY;
  if (!raw) throw new Error("MISSING_ENCRYPTION_KEY");
  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) throw new Error("INVALID_ENCRYPTION_KEY");
  return key;
};

export const encrypt = (value) => {
  if (value === null || value === undefined) return value;
  const str = String(value);
  if (str.startsWith("enc:")) return str;

  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGO, getKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(str, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `enc:${iv.toString("base64")}.${tag.toString("base64")}.${ciphertext.toString("base64")}`;
};

export const decrypt = (value) => {
  if (value === null || value === undefined) return value;
  const str = String(value);
  if (!str.startsWith("enc:")) return str;

  const [ivB64, tagB64, dataB64] = str.slice(4).split(".");
  if (!ivB64 || !tagB64 || !dataB64) throw new Error("INVALID_ENCRYPTED_PAYLOAD");

  const iv = Buffer.from(ivB64, "base64");
  const tag = Buffer.from(tagB64, "base64");
  const data = Buffer.from(dataB64, "base64");

  const decipher = crypto.createDecipheriv(ALGO, getKey(), iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);

  return decrypted.toString("utf8");
};
