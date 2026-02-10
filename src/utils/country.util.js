const COUNTRY_MAP = {
  colombia: "CO",
  mexico: "MX",
  peru: "PE",
  argentina: "AR",
  usa: "US",
  "united states": "US",
  "united states of america": "US",
  spain: "ES"
};

const isCountryCode = (value) => /^[A-Za-z]{2}$/.test(value);

export const validateAndGetCountryCode = (country) => {
  if (typeof country !== "string") throw new Error("INVALID_COUNTRY");
  const normalized = country.trim();
  if (!normalized) throw new Error("INVALID_COUNTRY");
  if (isCountryCode(normalized)) return normalized.toUpperCase();

  const code = COUNTRY_MAP[normalized.toLowerCase()];
  if (!code) throw new Error("INVALID_COUNTRY");
  return code;
};
