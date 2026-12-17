import express from "express"
import cors from "cors"

import ENVIROMENT from "./src/config/enviroment.js"
import { connectToMongoDB } from "./src/config/mongoDB.config.js"
import productsRouter from "./src/routes/products.router.js"
import authRoutes from "./src/routes/authRoutes.js"
import chatRouter from "./src/routes/chat.router.js"
import {
    rutaNoEncontrada,
    manejadorErrores
} from "./src/middlewares/errorHandler.js"

const app = express()

const origenesPermitidos = (ENVIROMENT.CORS_ORIGINS || '')
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean)

// El backend corre detrás de un proxy inverso: usamos la IP real del cliente.
app.set('trust proxy', 1)

app.use(cors({
    origin: (origin, callback) => {
        // Postman, curl y llamadas servidor-servidor no envían Origin.
        // Esto NO habilita otros orígenes en el navegador (que siempre lo envían).
        if (!origin || origenesPermitidos.includes(origin)) {
            return callback(null, true)
        }

        const error = new Error('Origen no permitido por CORS')
        error.statusCode = 403
        error.mensajePublico = 'Origen no permitido'
        return callback(error)
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json())

app.use('/api/products', productsRouter)
app.use('/api/auth', authRoutes)
app.use('/api/chat', chatRouter)

app.use(rutaNoEncontrada)
app.use(manejadorErrores)

const iniciarServidor = async () => {
    try {
        await connectToMongoDB()
        console.log("conexion exitosa con MongoDB")

        app.listen(ENVIROMENT.PORT, () => {
            console.log(`el servidor se escucha en http://localhost:${ENVIROMENT.PORT}`)
        })
    } catch (error) {
        console.error("No se pudo conectar con MongoDB. El servidor no se iniciará.", error)
        process.exit(1)
    }
}

iniciarServidor()
