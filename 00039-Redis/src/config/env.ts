import dotenv from "dotenv"

dotenv.config()


function requireEnv(keyName: string): string {
    if(!process.env[keyName]) {
        throw new Error(`Environment variable ${keyName} is required`)
    }
    return process.env[keyName] as string
}

export default Object.freeze({
    MONGO_URI: requireEnv("MONGO_URI"),
    REDIS_URI: requireEnv("REDIS_URI")
})