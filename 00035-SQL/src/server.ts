import app from "./app/app.js";
import db from "./config/db.js";
import {notes} from "./models/notes.model.js";


app.listen(3000, () =>
    console.log("Server is running on port 3000")
)