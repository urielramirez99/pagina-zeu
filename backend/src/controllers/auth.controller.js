import Usuario from '../models/user.model.js';
import jwt from 'jsonwebtoken';
import ENVIROMENT from '../config/enviroment.js';
import { responderConError } from '../middlewares/errorHandler.js';

// Iniciar Sesión (POST)
export const login = async (req, res) => {
    const { usuario, password } = req.body;

    try {
        // 1. Verificar si el usuario existe
        const user = await Usuario.findOne({ usuario });
        if (!user) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas (Usuario incorrecto)' });
        }

        // 2. Verificar si la contraseña coincide
        const esCorrecto = await user.compararPassword(password);
        if (!esCorrecto) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas (Contraseña incorrecta)' });
        }

        // 3. Generar el Token JWT (misma expiración de 2 horas)
        const token = jwt.sign(
            { id: user._id },
            ENVIROMENT.JWT_SECRET,
            { expiresIn: '2h' }
        );

        // 4. Responder con el token
        res.status(200).json({
            mensaje: 'Login exitoso',
            token,
            usuario: user.usuario
        });

    } catch (error) {
        responderConError(res, error, { mensaje: 'Error en el servidor' })
    }
};
