import dotenv from "dotenv"

dotenv.config()

const ENVIROMENT = {
    PORT: process.env.PORT,
    URL_BACKEND: process.env.URL_BACKEND,
    MONGO_DB_URL: process.env.MONGO_DB_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    CORS_ORIGINS: process.env.CORS_ORIGINS,
    CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
    CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
    CLOUDFLARE_AI_MODEL: process.env.CLOUDFLARE_AI_MODEL,
    CHAT_AI_ENABLED: process.env.CHAT_AI_ENABLED
}

export default ENVIROMENT
