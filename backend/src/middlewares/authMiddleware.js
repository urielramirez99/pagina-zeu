import jwt from 'jsonwebtoken';
import ENVIROMENT from '../config/enviroment.js';

const protegerRuta = async (req, res, next) => {
    let token;

    // El token se envía en el header como: "Bearer eyJhbGciOi..."
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];

            const decodificado = jwt.verify(token, ENVIROMENT.JWT_SECRET);

            req.usuarioId = decodificado.id;

            return next();
        } catch (error) {
            return res.status(401).json({ mensaje: 'Token no válido o expirado, acceso denegado' });
        }
    }

    if (!token) {
        return res.status(401).json({ mensaje: 'No hay token, autorización denegada' });
    }
};

export default protegerRuta;
