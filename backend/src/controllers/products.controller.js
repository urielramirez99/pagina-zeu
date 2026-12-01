import mongoose from 'mongoose'
import Producto from '../models/products.model.js';
import { responderConError } from '../middlewares/errorHandler.js';

const CATEGORIAS_PERMITIDAS = new Set(['Femenino', 'Masculino']);

const normalizarCategoria = (valor) => {
    if (valor === undefined) return { presente: false };
    if (valor === null) return { presente: true, vacia: true, valor: '' };
    if (typeof valor !== 'string') return { presente: true, invalida: true };

    const categoria = valor.trim();

    if (categoria === '') return { presente: true, vacia: true, valor: '' };
    if (CATEGORIAS_PERMITIDAS.has(categoria)) return { presente: true, valor: categoria };

    return { presente: true, invalida: true };
};

const prepararDatosProducto = (body, { parcial = false } = {}) => {
    const datos = body && typeof body === 'object' && !Array.isArray(body) ? { ...body } : {};
    const categoria = normalizarCategoria(datos.categoria);

    if (categoria.invalida) {
        return {
            error: 'La categoría debe ser Femenino, Masculino o quedar vacía.'
        };
    }

    if (!categoria.presente) {
        if (!parcial) delete datos.categoria;
        return { datos };
    }

    if (categoria.vacia) {
        if (parcial) {
            datos.categoria = '';
        } else {
            delete datos.categoria;
        }
        return { datos };
    }

    datos.categoria = categoria.valor;
    return { datos };
};

// 1. CREAR un nuevo perfume (POST)
export const crearProducto = async (req, res) => {
    const { datos, error: errorCategoria } = prepararDatosProducto(req.body);

    if (errorCategoria) {
        return res.status(400).json({ mensaje: errorCategoria });
    }

    try {
        const nuevoProducto = new Producto(datos);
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
    const { datos, error: errorCategoria } = prepararDatosProducto(req.body, { parcial: true });

    if (errorCategoria) {
        return res.status(400).json({ mensaje: errorCategoria });
    }

    try {
        const productoActualizado = await Producto.findByIdAndUpdate(
            id,
            datos,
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
