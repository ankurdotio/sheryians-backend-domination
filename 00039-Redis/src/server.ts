import app from "./app/app.js"
import { connectDB } from "./config/db.js"
import "./config/redis.js"




await connectDB()

app.listen(3000, () => {
    console.log("Server is running on http://localhost:3000")
})