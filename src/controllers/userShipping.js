import { Sequelize } from "sequelize";
import { UserShippingDetails } from "../models/index.js";
import { validateAndGetCountryCode } from "../utils/country.util.js";
import { encrypt, decrypt } from "../utils/crypto.util.js";


const FIELD_KEYS = {
  userId: ["user_id", "userId", "UserID", "userID"],
  address1: ["address1", "Address1"],
  address2: ["address2", "Address2"],
  city: ["city", "City"],
  province: ["province", "Province"],
  postCode: ["post_code", "postCode", "postcode", "PostCode"],
  country: ["country", "Country"]
};

const pickValue = (source, keys) => {
  if (!source) return undefined;
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      return source[key];
    }
  }
  return undefined;
};


const buildInvalidEntriesError = (field, reason) => {
  const error = new Error("INVALID_ENTRIES");
  error.field = field;
  error.reason = reason;
  return error;
};

const isInvalidEntryError = (error) =>
  error?.message === "INVALID_ENTRIES" ||
  error?.message === "INVALID_COUNTRY";

const respondInvalidEntries = (res, error) =>
  res.status(400).json({
    error: "INVALID_ENTRIES",
    field: error?.field ?? null,
    reason: error?.reason ?? null
  });

const respondNoSuchUser = (res) =>
  res.status(404).json({ error: "NO_SUCH_USER" });

const respondInternalError = (res) =>
  res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });

const logError = (context, error, extra = {}) => {
  console.error(`[${context}]`, {
    message: error?.message,
    field: error?.field,
    reason: error?.reason,
    stack: process.env.NODE_ENV === "local" ? error?.stack : undefined,
    ...extra
  });
};


const parseRequiredString = (value, field) => {
  if (typeof value !== "string")
    throw buildInvalidEntriesError(field, "type");

  const trimmed = value.trim();

  if (!trimmed)
    throw buildInvalidEntriesError(field, "empty");

  return trimmed;
};

const parseOptionalString = (value, field) => {
  if (value === undefined) return undefined;
  return parseRequiredString(value, field);
};

const parseUserId = (value, field) => {
  return parseRequiredString(value, field);
};

const parseCountry = (value, field) => {
  const country = parseRequiredString(value, field);
  const country_code = validateAndGetCountryCode(country);
  return { country, country_code };
};


const ENCRYPT_FIELDS = [
  "address1",
  "address2",
  "city",
  "province",
  "post_code",
  "country"
];

const encryptPayload = (payload) => {
  const out = { ...payload };
  for (const key of ENCRYPT_FIELDS) {
    if (out[key] !== undefined && out[key] !== null) {
      out[key] = encrypt(out[key]);
    }
  }
  return out;
};

const decryptRecord = (record) => {
  if (!record) return record;

  const data = record?.get
    ? record.get({ plain: true })
    : { ...record };

  for (const key of ENCRYPT_FIELDS) {
    if (data[key] !== undefined && data[key] !== null) {
      data[key] = decrypt(data[key]);
    }
  }

  return data;
};


export const createUserShippingDetails = async (req, res) => {
  console.log("[CreateUserShippingDetails] Request", {
    body: req.body
  });

  try {
    const body = req.body || {};

    const user_id = parseUserId(
      pickValue(body, FIELD_KEYS.userId),
      "userId"
    );

    const address1 = parseRequiredString(
      pickValue(body, FIELD_KEYS.address1),
      "address1"
    );

    const address2 = parseOptionalString(
      pickValue(body, FIELD_KEYS.address2),
      "address2"
    );

    const city = parseRequiredString(
      pickValue(body, FIELD_KEYS.city),
      "city"
    );

    const province = parseRequiredString(
      pickValue(body, FIELD_KEYS.province),
      "province"
    );

    const post_code = parseRequiredString(
      pickValue(body, FIELD_KEYS.postCode),
      "postCode"
    );

    const { country, country_code } = parseCountry(
      pickValue(body, FIELD_KEYS.country),
      "country"
    );

    const record = await UserShippingDetails.create(
      encryptPayload({
        user_id,
        address1,
        address2,
        city,
        province,
        post_code,
        country,
        country_code
      })
    );

    return res.status(201).json(decryptRecord(record));

  } catch (error) {

    if (isInvalidEntryError(error)) {
      logError("CreateUserShippingDetails::Invalid", error, {
        body: req.body
      });
      return respondInvalidEntries(res, error);
    }

    if (error instanceof Sequelize.UniqueConstraintError) {
      logError("CreateUserShippingDetails::UniqueConstraint", error);
      return respondInvalidEntries(res, error);
    }

    logError("CreateUserShippingDetails::Unexpected", error);
    return respondInternalError(res);
  }
};

export const getUserShippingDetails = async (req, res) => {
  console.log("[GetUserShippingDetails] Request", {
    params: req.params
  });

  try {
    const { userId } = req.params;

    if (!userId || typeof userId !== "string" || !userId.trim()) {
      return respondNoSuchUser(res);
    }

    const shipping = await UserShippingDetails.findOne({
      where: { user_id: userId }
    });

    if (!shipping) {
      return respondNoSuchUser(res);
    }

    return res.status(200).json(decryptRecord(shipping));

  } catch (error) {
    logError("GetUserShippingDetails::Unexpected", error);
    return respondInternalError(res);
  }
};

export const getUsersShippingDetails = async (req, res) => {
  console.log("[GetUsersShippingDetails] Request", {
    query: req.query
  });

  try {
    const query = req.query || {};
    const where = {};
    const postFilters = {};

    const userId = pickValue(query, FIELD_KEYS.userId);
    const address1 = pickValue(query, FIELD_KEYS.address1);
    const address2 = pickValue(query, FIELD_KEYS.address2);
    const city = pickValue(query, FIELD_KEYS.city);
    const province = pickValue(query, FIELD_KEYS.province);
    const post_code = pickValue(query, FIELD_KEYS.postCode);
    const country = pickValue(query, FIELD_KEYS.country);

    if (userId !== undefined)
      where.user_id = parseUserId(userId, "userId");

    if (address1 !== undefined)
      postFilters.address1 = parseRequiredString(address1, "address1");

    if (address2 !== undefined)
      postFilters.address2 = parseRequiredString(address2, "address2");

    if (city !== undefined)
      postFilters.city = parseRequiredString(city, "city");

    if (province !== undefined)
      postFilters.province = parseRequiredString(province, "province");

    if (post_code !== undefined)
      postFilters.post_code = parseRequiredString(post_code, "postCode");

    if (country !== undefined) {
      const parsedCountry = parseCountry(country, "country");
      where.country_code = parsedCountry.country_code;
    }

    const records = await UserShippingDetails.findAll({ where });

    const decryptedRecords = records.map(decryptRecord);

    const filtered = Object.keys(postFilters).length
      ? decryptedRecords.filter((record) =>
          Object.entries(postFilters).every(
            ([key, value]) => record?.[key] === value
          )
        )
      : decryptedRecords;

    return res.status(200).json(filtered);

  } catch (error) {

    if (isInvalidEntryError(error)) {
      logError("GetUsersShippingDetails::Invalid", error);
      return respondInvalidEntries(res, error);
    }

    logError("GetUsersShippingDetails::Unexpected", error);
    return respondInternalError(res);
  }
};

export const updateUserShippingDetails = async (req, res) => {
  console.log("[UpdateUserShippingDetails] Request", {
    params: req.params,
    body: req.body
  });

  try {
    const { userId } = req.params;

    if (!userId || typeof userId !== "string" || !userId.trim()) {
      return respondInvalidEntries(res);
    }

    const body = req.body || {};
    const updateData = {};

    const address1 = pickValue(body, FIELD_KEYS.address1);
    const address2 = pickValue(body, FIELD_KEYS.address2);
    const city = pickValue(body, FIELD_KEYS.city);
    const province = pickValue(body, FIELD_KEYS.province);
    const post_code = pickValue(body, FIELD_KEYS.postCode);
    const country = pickValue(body, FIELD_KEYS.country);

    if (address1 !== undefined)
      updateData.address1 = parseRequiredString(address1, "address1");

    if (address2 !== undefined)
      updateData.address2 = parseRequiredString(address2, "address2");

    if (city !== undefined)
      updateData.city = parseRequiredString(city, "city");

    if (province !== undefined)
      updateData.province = parseRequiredString(province, "province");

    if (post_code !== undefined)
      updateData.post_code = parseRequiredString(post_code, "postCode");

    if (country !== undefined) {
      const parsedCountry = parseCountry(country, "country");
      updateData.country = parsedCountry.country;
      updateData.country_code = parsedCountry.country_code;
    }

    if (!Object.keys(updateData).length) {
      return respondInvalidEntries(res);
    }

    const [updatedCount] = await UserShippingDetails.update(
      encryptPayload(updateData),
      { where: { user_id: userId } }
    );

    if (!updatedCount) {
      return respondNoSuchUser(res);
    }

    const updatedRecord = await UserShippingDetails.findOne({
      where: { user_id: userId }
    });

    return res.status(200).json(decryptRecord(updatedRecord));

  } catch (error) {

    if (isInvalidEntryError(error)) {
      logError("UpdateUserShippingDetails::Invalid", error);
      return respondInvalidEntries(res, error);
    }

    logError("UpdateUserShippingDetails::Unexpected", error);
    return respondInternalError(res);
  }
};

export const deleteUserShippingDetails = async (req, res) => {
  console.log("[DeleteUserShippingDetails] Request", {
    params: req.params
  });

  try {
    const { userId } = req.params;

    if (!userId || typeof userId !== "string" || !userId.trim()) {
      return respondInvalidEntries(res);
    }

    const record = await UserShippingDetails.findOne({
      where: { user_id: userId }
    });

    if (!record) {
      return respondNoSuchUser(res);
    }

    await UserShippingDetails.destroy({
      where: { user_id: userId }
    });

    return res.status(200).json(decryptRecord(record));

  } catch (error) {
    logError("DeleteUserShippingDetails::Unexpected", error);
    return respondInternalError(res);
  }
};
