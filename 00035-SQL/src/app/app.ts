import express from "express";
import noteRoutes from "../routes/note.routes.js"
import morgan from "morgan";


const app = express();

app.use(express.json())
app.use(morgan("dev"))


app.get("/", (req, res) => {
    res.send("Hello, world!");
});

app.use("/api/notes", noteRoutes)

export default app