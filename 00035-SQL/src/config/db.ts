import ENV from "./env.js";
import { drizzle } from "drizzle-orm/node-postgres"


const db = drizzle(ENV.DB_URL, { logger: true });


export default db;