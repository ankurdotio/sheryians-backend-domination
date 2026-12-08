import { Router } from "express"
import { createNoteController } from "../controller/note.controller.js"

const router  = Router()



/**
 * POST /api/notes
 */
router.post('/', createNoteController)


export default router