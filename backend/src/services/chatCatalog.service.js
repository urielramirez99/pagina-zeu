/**
 * Estructura preparada para una etapa posterior.
 * La futura integración de IA solo podrá usar estos campos públicos del catálogo.
 * No incluye credenciales, usuarios, pedidos, ni operaciones de escritura.
 */
export const CAMPOS_PUBLICOS_PRODUCTO = [
  'nombre',
  'marca',
  'precio',
  'descripcion',
  'categoria',
  'stock'
]

export const aProductoPublico = (producto) => ({
  nombre: producto?.nombre ?? '',
  marca: producto?.marca ?? '',
  precio: producto?.precio ?? null,
  descripcion: producto?.descripcion ?? '',
  categoria: producto?.categoria ?? '',
  stock: producto?.stock ?? 0
})
