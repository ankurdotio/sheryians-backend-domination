const mongoUri = process.env.MONGODB_URI;
const port = Number(process.env.PORT ?? 3000);

if (!mongoUri) {
  throw new Error("MONGODB_URI is required. Set it in .env");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

export const env = { mongoUri, port };
