import express from 'express'

import { responderChat } from '../controllers/chat.controller.js'
import { limiteChat } from '../middlewares/chatRateLimit.js'

const chatRouter = express.Router()

chatRouter.post('/', limiteChat, responderChat)

export default chatRouter
