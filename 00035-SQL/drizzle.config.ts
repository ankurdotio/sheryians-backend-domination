import ENV from "./src/config/env.js";
import { defineConfig } from "drizzle-kit"


export default defineConfig({
    schema: "./src/models/notes.model.ts",
    out: "./drizzle",
    dialect: "postgresql",
    dbCredentials: {
        url: ENV.DB_URL
    }
})