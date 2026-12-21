import { once } from "node:events";
import { app } from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";

try {
  await connectDb();
  await once(app.listen(env.port), "listening");
  console.log(`Auth API listening on port ${env.port}`);
} catch (error) {
  console.error("Failed to start auth API", error);
  process.exit(1);
}
