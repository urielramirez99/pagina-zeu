import { useContext } from 'react';
import { CartContext } from './cart-context.js';

export function useCart() {
    const contexto = useContext(CartContext);

    if (!contexto) {
        throw new Error('useCart debe usarse dentro de <CartProvider>');
    }

    return contexto;
}
