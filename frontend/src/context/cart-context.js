import { createContext } from 'react';

export const CartContext = createContext(null);

export const obtenerStock = (producto) => {
  const stock = Number(producto?.stock);

  return Number.isFinite(stock) && stock > 0 ? Math.floor(stock) : 0;
};

export const limitarCantidad = (cantidad, stock) => {
  const valor = Number(cantidad);
  const cantidadSegura = Number.isFinite(valor) ? Math.floor(valor) : 1;
  const tope = Number.isFinite(Number(stock)) ? Math.max(0, Math.floor(Number(stock))) : 0;

  return Math.max(1, Math.min(cantidadSegura, tope));
};

export const mensajeSinStock = (nombre) =>
  `${nombre || 'Este perfume'} está agotado.`;

export const mensajeLimiteStock = (nombre, stock) =>
  `No hay más unidades disponibles de ${nombre || 'este perfume'} (stock: ${stock}).`;
