import mongoose from 'mongoose'
import Producto from '../models/products.model.js';
import { responderConError } from '../middlewares/errorHandler.js';

// 1. CREAR un nuevo perfume (POST)
export const crearProducto = async (req, res) => {
    try {
        const nuevoProducto = new Producto(req.body);
        const productoGuardado = await nuevoProducto.save();
        res.status(201).json(productoGuardado);
    } catch (error) {
        responderConError(res, error, {
            status: 400,
            mensaje: 'Error al crear el producto'
        })
    }
};

// 2. OBTENER todos los perfumes (GET)
export const obtenerProductos = async (req, res) => {
    try {
        const productos = await Producto.find().sort({ createdAt: -1 });
        res.status(200).json(productos);
    } catch (error) {
        responderConError(res, error, {
            mensaje: 'Error al obtener los productos'
        })
    }
};

export const obtenerProductoPorId = async (req, res) => {
    const { id } = req.params;
    try {
        const producto = await Producto.findById(id);

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.status(200).json(producto);
    } catch (error) {
        responderConError(res, error, {
            mensaje: 'Error al buscar la fragancia'
        })
    }
};

export const obtenerProductosSimilares = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ mensaje: 'ID de producto no válido' });
    }

    try {
        const productoBase = await Producto.findById(id);

        if (!productoBase) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        const similares = await Producto.find({
            _id: { $ne: id },
            $or: [
                { marca: productoBase.marca },
                { familiaOlfativa: productoBase.familiaOlfativa }
            ]
        })
        .limit(2);

        res.status(200).json(similares);
    } catch (error) {
        responderConError(res, error, {
            mensaje: 'Error al obtener productos similares'
        })
    }
};

// 3. ACTUALIZAR un perfume por ID (PUT)
export const actualizarProducto = async (req, res) => {
    const { id } = req.params;
    try {
        const productoActualizado = await Producto.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!productoActualizado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.status(200).json(productoActualizado);
    } catch (error) {
        responderConError(res, error, {
            status: 400,
            mensaje: 'Error al actualizar el producto'
        })
    }
};

// 4. ELIMINAR un perfume por ID (DELETE)
export const eliminarProducto = async (req, res) => {
    const { id } = req.params;
    try {
        const productoEliminado = await Producto.findByIdAndDelete(id);

        if (!productoEliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.status(200).json({ mensaje: 'Producto eliminado correctamente' });
    } catch (error) {
        responderConError(res, error, {
            mensaje: 'Error al eliminar el producto'
        })
    }
};
