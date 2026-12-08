import { pgTable, serial, text, integer } from "drizzle-orm/pg-core"
import { users } from "./user.model.js"

export const notes = pgTable("notes", {
    id: serial("id").primaryKey(),
    content: text("content").notNull(),
    description: text("description").notNull(),
    user: integer("user")
        .notNull()
        .references(() => users.id)
})