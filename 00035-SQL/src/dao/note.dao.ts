import db from "../config/db.js"
import { notes } from "../models/notes.model.js"
import type { InputNote, INote } from "../types/note.type.js"

class NoteDao {

    private db = db
    private notes = notes


    /**
     * create a new note
     */
    async createNote({ description, content, user }: InputNote): Promise<INote> {
        const result = await this.db.insert(this.notes)
            .values({
                description,
                content,
                user
            }).returning()
       return result[0]
    }

}

const noteDao = new NoteDao()

export default noteDao