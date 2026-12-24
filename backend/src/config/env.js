const dotenv = require("dotenv");

dotenv.config();

const requiredEnvVars = ["MONGODB_URI", "JWT_SECRET"];

for (const key of requiredEnvVars) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

// A known or short secret lets anyone sign their own login tokens
const secret = process.env.JWT_SECRET;
if (/^replace[-_]with/i.test(secret) || secret.length < 32) {
  throw new Error(
    "JWT_SECRET must be a random value of at least 32 characters. Generate one with: " +
      "node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\"",
  );
}

module.exports = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434",
  ollamaModel: process.env.OLLAMA_MODEL || "llama3.2:3b",
  trustProxy: process.env.TRUST_PROXY || "",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
};
