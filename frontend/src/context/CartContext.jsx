import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    CartContext,
    limitarCantidad,
    mensajeLimiteStock,
    mensajeSinStock,
    obtenerStock
} from "./cart-context.js";

const cargarCarrito = () => {
    const guardado = localStorage.getItem('zeus_cart');

    if (!guardado) {
        return [];
    }

    try {
        const productos = JSON.parse(guardado);

        if (!Array.isArray(productos)) {
            return [];
        }

        return productos.map(item => ({
            ...item,
            cantidad: limitarCantidad(item?.cantidad, obtenerStock(item))
        }));
    } catch {
        return [];
    }
};

export function CartProvider({ children }) {
    const [cart, setCart] = useState(cargarCarrito);
    const cartRef = useRef(cart);

    useEffect(() => {
        localStorage.setItem(
        'zeus_cart',
        JSON.stringify(cart)
        );
    }, [cart]);

    const actualizarCart = useCallback((nuevoCart) => {
        cartRef.current = nuevoCart;
        setCart(nuevoCart);
    }, []);

    const agregarAlCarrito = useCallback((producto) => {
        const stock = obtenerStock(producto);

        if (stock <= 0) {
            return { ok: false, mensaje: mensajeSinStock(producto?.nombre) };
        }

        const cartActual = cartRef.current;
        const existente = cartActual.find(item => item._id === producto._id);

        if (!existente) {
            actualizarCart([
                ...cartActual,
                { ...producto, stock, cantidad: 1 }
            ]);

            return { ok: true, mensaje: `${producto.nombre} agregado al carrito` };
        }

        const cantidadActual = limitarCantidad(existente.cantidad, stock);

        if (cantidadActual >= stock) {
            actualizarCart(cartActual.map(item =>
                item._id === producto._id
                ? { ...item, ...producto, stock, cantidad: cantidadActual }
                : item
            ));

            return { ok: false, mensaje: mensajeLimiteStock(producto?.nombre, stock) };
        }

        actualizarCart(cartActual.map(item =>
            item._id === producto._id
            ? { ...item, ...producto, stock, cantidad: cantidadActual + 1 }
            : item
        ));

        return { ok: true, mensaje: `${producto.nombre} actualizado en el carrito` };
    }, [actualizarCart]);

    const eliminarDelCarrito = useCallback((id) => {
        actualizarCart(cartRef.current.filter(producto => producto._id !== id));

        return { ok: true };
    }, [actualizarCart]);

    const aumentarCantidad = useCallback((id) => {
        const cartActual = cartRef.current;
        const producto = cartActual.find(item => item._id === id);

        if (!producto) {
            return { ok: false, mensaje: 'El producto ya no está en el carrito.' };
        }

        const stock = obtenerStock(producto);

        if (stock <= 0) {
            return { ok: false, mensaje: mensajeSinStock(producto.nombre) };
        }

        const cantidadActual = limitarCantidad(producto.cantidad, stock);

        if (cantidadActual >= stock) {
            return { ok: false, mensaje: mensajeLimiteStock(producto.nombre, stock) };
        }

        actualizarCart(cartActual.map(item =>
            item._id === id
            ? { ...item, stock, cantidad: cantidadActual + 1 }
            : item
        ));

        return { ok: true };
    }, [actualizarCart]);

    const disminuirCantidad = useCallback((id) => {
        const cartActual = cartRef.current;
        const producto = cartActual.find(item => item._id === id);

        if (!producto) {
            return { ok: false, mensaje: 'El producto ya no está en el carrito.' };
        }

        if (producto.cantidad <= 1) {
            actualizarCart(cartActual.filter(item => item._id !== id));

            return { ok: true, mensaje: 'Producto quitado del carrito' };
        }

        actualizarCart(cartActual.map(item =>
            item._id === id
            ? { ...item, cantidad: item.cantidad - 1 }
            : item
        ));

        return { ok: true };
    }, [actualizarCart]);

    const sincronizarProductos = useCallback((actualizaciones) => {
        if (!Array.isArray(actualizaciones) || actualizaciones.length === 0) {
            return { ok: false };
        }

        actualizarCart(cartRef.current.map(item => {
            const cambio = actualizaciones.find(actualizacion => actualizacion._id === item._id);

            if (!cambio) {
                return item;
            }

            const stock = obtenerStock(cambio);
            const cantidad = stock > 0
                ? limitarCantidad(cambio.cantidad ?? item.cantidad, stock)
                : Math.max(1, Math.floor(Number(item.cantidad)) || 1);

            return {
                ...item,
                ...cambio,
                stock,
                cantidad
            };
        }));

        return { ok: true };
    }, [actualizarCart]);

    const vaciarCarrito = useCallback(() => {
        actualizarCart([]);
    }, [actualizarCart]);

    const value = useMemo(() => ({
        cart,
        agregarAlCarrito,
        eliminarDelCarrito,
        aumentarCantidad,
        disminuirCantidad,
        sincronizarProductos,
        vaciarCarrito
    }), [
        cart,
        agregarAlCarrito,
        eliminarDelCarrito,
        aumentarCantidad,
        disminuirCantidad,
        sincronizarProductos,
        vaciarCarrito
    ]);

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}
