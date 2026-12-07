import dotenv from "dotenv";
dotenv.config();


function requireEnv(variable: string): string | never{
    if(!process.env[variable]){
        throw new Error(`Environment variable ${variable} is required`);
    }
    return process.env[variable];
}

interface Config {
    DB_URL: string;
}

 const ENV: Readonly<Config> = {
    DB_URL: requireEnv("DB_URL")
}

export default ENV;