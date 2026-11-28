import express from 'express';
import { login } from '../controllers/auth.controller.js';
import { limiteLogin } from '../middlewares/rateLimit.js';

const router = express.Router();

// Ruta para loguearse: POST /api/auth/login
router.post('/login', limiteLogin, login);

export default router;
