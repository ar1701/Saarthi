const path = require("path");
const dotenv = require("dotenv");

// Load root .env first, then backend/.env if present
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 5001,
  ATLASDB_URL: process.env.ATLASDB_URL || "",
  JWT_SECRET:
    process.env.JWT_SECRET ||
    process.env.SECRET ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "dev-only-saarthi-secret-change-in-production"),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || "",
  OPENROUTER_MODEL: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
  OPENROUTER_VISION_MODEL:
    process.env.OPENROUTER_VISION_MODEL ||
    process.env.OPENROUTER_MODEL ||
    "openai/gpt-4o-mini",
  OPENROUTER_SITE_URL: process.env.OPENROUTER_SITE_URL || "https://saarthi.vercel.app",
  OPENROUTER_APP_NAME: process.env.OPENROUTER_APP_NAME || "Saarthi",
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
};

function getConfigWarnings() {
  const warnings = [];
  if (!env.ATLASDB_URL) warnings.push("ATLASDB_URL is not set");
  if (!env.JWT_SECRET) warnings.push("JWT_SECRET is not set");
  if (!env.OPENROUTER_API_KEY) warnings.push("OPENROUTER_API_KEY is not set");
  return warnings;
}

module.exports = { env, getConfigWarnings };
