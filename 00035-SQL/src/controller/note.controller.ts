import noteDao from "../dao/note.dao.js"
import type { Request, Response, NextFunction } from "express"




export async function createNoteController(req: Request, res: Response, next: NextFunction) {
    const data = req.body

    if(!data.content){
        throw new Error("Content is required")
    }
    if(!data.description){
        throw new Error("Description is required")
    }

    if(!data.user){
        throw new Error("User is required")
    }
    
    const note = await noteDao.createNote(data)

    res.status(201).json(note)
}