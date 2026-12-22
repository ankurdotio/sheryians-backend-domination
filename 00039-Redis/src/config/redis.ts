import { Redis } from "ioredis"
import ENV from "./env.js"


const redis = new Redis(ENV.REDIS_URI)


redis.once("connect", () => {
    console.log("Connected to Redis")
})


export default redis