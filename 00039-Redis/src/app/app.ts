import express from "express"
import morgan from "morgan"
import mongoose from "mongoose"
import redis from "../config/redis.js"


const PostCollection = mongoose.connection.collection("posts")


const app = express()
app.use(morgan("dev"))
app.use(express.json())



app.get("/posts", async (req, res) => {
    try {
        const posts = await PostCollection.find().toArray()
        res.json(posts)
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch posts" })
    }
})

app.get("/posts/:id", async (req, res) => {
    try {

        const cachedPost = await redis.get(`${req.params.id}`)

        if (cachedPost) {
            return res.json(JSON.parse(cachedPost))
        }

        const post = await PostCollection.findOne({ _id: new mongoose.Types.ObjectId(req.params.id) })
        if (!post) {
            return res.status(404).json({ error: "Post not found" })
        }
        await redis.set(`${req.params.id}`, JSON.stringify(post), "EX", 10)

        res.json(post)
    } catch (error) {
        console.log(error)
        res.status(500).json({ error: "Failed to fetch post" })
    }
})


app.patch("/posts/:id", async (req, res) => {
    const { id } = req.params
    const { title, content } = req.body

    const updateData: { title?: string; content?: string } = {}
    if (title) updateData.title = title
    if (content) updateData.content = content

    await PostCollection.updateOne({ _id: new mongoose.Types.ObjectId(id) }, { $set: updateData })

    await redis.del(`${id}`)

    res.json({ message: "Post updated successfully" })
})

export default app