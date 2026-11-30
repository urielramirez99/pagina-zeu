import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Footer from "../components/Footer.jsx";
import { CONFIG } from "../config/config.js";
import { obtenerStock } from "../context/cart-context.js";
import { useCart } from "../context/useCart.js";
import "../styles/cart.css";

const formatearPrecio = (valor) => `$${Number(valor || 0).toLocaleString('es-AR')}`;

const obtenerFirma = (items) =>
  JSON.stringify(items.map(item => [item._id, item.cantidad, item.precio, item.stock]));

const esProductoValido = (producto) =>
  producto &&
  typeof producto._id === "string" &&
  Number.isFinite(Number(producto.precio)) &&
  Number.isFinite(Number(producto.stock));

const construirMensaje = (productos) => {
  const lineas = productos.map((producto, indice) => {
    const precio = Number(producto.precio) || 0;
    const cantidad = Number(producto.cantidad) || 0;

    return [
      `${indice + 1}. ${producto.nombre}`,
      `   Cantidad: ${cantidad}`,
      `   Precio unitario: ${formatearPrecio(precio)}`,
      `   Subtotal: ${formatearPrecio(precio * cantidad)}`
    ].join("\n");
  });

  const total = productos.reduce(
    (acumulado, producto) =>
      acumulado + (Number(producto.precio) || 0) * (Number(producto.cantidad) || 0),
    0
  );

  return [
    "Hola, quiero consultar por este pedido de Zeu Import:",
    "",
    lineas.join("\n\n"),
    "",
    `Total: ${formatearPrecio(total)}`,
    "",
    "La compra queda sujeta a confirmación de disponibilidad, precio y condiciones de entrega. Quedo a la espera de tu confirmación."
  ].join("\n");
};

function CartScreen() {
  const {
    cart,
    eliminarDelCarrito,
    aumentarCantidad,
    disminuirCantidad,
    sincronizarProductos
  } = useCart();

  const [verificando, setVerificando] = useState(false);
  const [errorRevision, setErrorRevision] = useState("");
  const [revision, setRevision] = useState(null);

  const total = cart.reduce(
    (acumulado, producto) =>
      acumulado + (Number(producto.precio) || 0) * (Number(producto.cantidad) || 0),
    0
  );

  const verificarPedido = async () => {
    if (cart.length === 0) return;

    setVerificando(true);
    setErrorRevision("");
    setRevision(null);

    try {
      const response = await fetch(`${CONFIG.API_URL}/products`);

      if (!response.ok) {
        throw new Error("No se pudo verificar el pedido");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Respuesta inesperada del servidor");
      }

      const productosPorId = new Map(
        data.filter(esProductoValido).map(producto => [producto._id, producto])
      );

      const cambios = [];
      const invalidos = [];
      const actualizaciones = [];
      const carritoActualizado = [];

      cart.forEach((item) => {
        const productoActual = productosPorId.get(item._id);

        if (!productoActual) {
          invalidos.push({
            _id: item._id,
            nombre: item.nombre,
            motivo: "Ya no está disponible en el catálogo."
          });
          carritoActualizado.push(item);
          return;
        }

        const stock = obtenerStock(productoActual);

        if (stock <= 0) {
          invalidos.push({
            _id: item._id,
            nombre: productoActual.nombre || item.nombre,
            motivo: "Está agotado."
          });

          const agotado = { ...item, ...productoActual, stock: 0 };
          actualizaciones.push(agotado);
          carritoActualizado.push(agotado);
          return;
        }

        const precioAnterior = Number(item.precio) || 0;
        const precioActual = Number(productoActual.precio);
        const cantidadAnterior = Number(item.cantidad) || 0;
        const cantidadAjustada = Math.min(cantidadAnterior, stock);
        const stockAnterior = Number(item.stock) || 0;

        if (precioAnterior !== precioActual) {
          cambios.push({
            _id: item._id,
            texto: `${productoActual.nombre}: precio actualizado de ${formatearPrecio(precioAnterior)} a ${formatearPrecio(precioActual)}.`
          });
        }

        if (cantidadAjustada !== cantidadAnterior) {
          cambios.push({
            _id: item._id,
            texto: `${productoActual.nombre}: cantidad ajustada de ${cantidadAnterior} a ${cantidadAjustada} por stock disponible.`
          });
        } else if (stockAnterior !== stock) {
          cambios.push({
            _id: item._id,
            texto: `${productoActual.nombre}: stock actualizado a ${stock} unidades.`
          });
        }

        const itemActualizado = {
          ...item,
          ...productoActual,
          stock,
          precio: precioActual,
          cantidad: cantidadAjustada
        };

        actualizaciones.push(itemActualizado);
        carritoActualizado.push(itemActualizado);
      });

      if (actualizaciones.length > 0) {
        sincronizarProductos(actualizaciones);
      }

      setRevision({
        cambios,
        invalidos,
        puedeComprar: invalidos.length === 0 && carritoActualizado.length > 0,
        firma: obtenerFirma(carritoActualizado)
      });
    } catch (error) {
      console.error("Error al verificar el pedido:", error);
      setErrorRevision("No pudimos verificar precios y stock. Revisá tu conexión e intentá nuevamente.");
    } finally {
      setVerificando(false);
    }
  };

  const confirmarPedido = () => {
    if (!revision?.puedeComprar) return;

    if (obtenerFirma(cart) !== revision.firma) {
      setRevision(null);
      setErrorRevision("El carrito cambió después de la verificación. Revisá el pedido nuevamente.");
      return;
    }

    const mensaje = construirMensaje(cart);
    const url = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;

    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.click();

    setRevision(null);
  };

  const manejarAumentar = (id) => {
    const resultado = aumentarCantidad(id);

    if (!resultado.ok) {
      toast.warn(resultado.mensaje);
      return;
    }

    setRevision(null);
  };

  const manejarDisminuir = (id) => {
    const resultado = disminuirCantidad(id);

    if (!resultado.ok) {
      toast.warn(resultado.mensaje);
      return;
    }

    setRevision(null);
  };

  const manejarEliminar = (id) => {
    eliminarDelCarrito(id);
    setRevision(null);
  };

  const puedeConfirmar = Boolean(revision?.puedeComprar);

  return (
    <div className="cart-container">
      <h1 className="cart-title">
        Mi carrito
      </h1>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-cart-panel">
            <h2 className="empty-cart-icon">🛒</h2>
            <p className="empty-cart-message">No hay productos agregados todavía.</p>
            <Link to="/catalogo" className="cart-continue">Ver catálogo</Link>
          </div>
        </div>
      ) : (
        <>
          {cart.map((producto) => {
            const stock = obtenerStock(producto);
            const alcanzoLimiteStock = producto.cantidad >= stock;

            return (
              <div
                key={producto._id}
                className="cart-item"
              >
                <h3 className="cart-item-title">{producto.nombre}</h3>

                <div className="cart-actions">
                  <button
                    className="cart-qty-btn"
                    onClick={() => manejarDisminuir(producto._id)}
                    aria-label={`Quitar una unidad de ${producto.nombre}`}
                  >
                    -
                  </button>

                  <span className="cart-quantity">
                    {producto.cantidad}
                  </span>

                  <button
                    className="cart-qty-btn"
                    onClick={() => manejarAumentar(producto._id)}
                    disabled={alcanzoLimiteStock}
                    aria-label={`Agregar una unidad de ${producto.nombre}`}
                  >
                    +
                  </button>
                </div>

                <p className="cart-stock">
                  Stock disponible: {stock}
                </p>

                <p className="cart-unit-price">
                  Precio unitario: {formatearPrecio(producto.precio)}
                </p>

                <p className="cart-subtotal">
                  Subtotal: {formatearPrecio((Number(producto.precio) || 0) * producto.cantidad)}
                </p>

                <button
                  className="remove-btn"
                  onClick={() => manejarEliminar(producto._id)}
                >
                  Eliminar
                </button>
              </div>
            );
          })}

          <div className="cart-total">
            <h2>
              Total: {formatearPrecio(total)}
            </h2>
          </div>

          {revision && (
            <div className="cart-review" role="status">
              <h3>Revisión del pedido</h3>

              {revision.cambios.length > 0 ? (
                <ul>
                  {revision.cambios.map((cambio) => (
                    <li key={cambio._id} className="cart-change">{cambio.texto}</li>
                  ))}
                </ul>
              ) : (
                <p>Precios y stock confirmados. No hubo cambios.</p>
              )}

              {revision.invalidos.length > 0 && (
                <div className="cart-review-invalidos">
                  <p>Algunos productos no se pueden incluir en el pedido:</p>
                  <ul>
                    {revision.invalidos.map((producto) => (
                      <li key={producto._id}>
                        <span className="cart-invalid">
                          {producto.nombre}: {producto.motivo}
                        </span>
                        {" "}
                        <button
                          type="button"
                          className="cart-quitar-btn"
                          onClick={() => manejarEliminar(producto._id)}
                        >
                          Quitar
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {!puedeConfirmar && (
                <p className="cart-review-error">
                  Revisá los productos marcados y volvé a verificar el pedido.
                </p>
              )}

              {puedeConfirmar && (
                <p>
                  Revisá el detalle y confirmá para abrir WhatsApp con el pedido listo.
                </p>
              )}
            </div>
          )}

          {errorRevision && (
            <p className="cart-review-error" role="alert">{errorRevision}</p>
          )}

          <button
            className="checkout-btn"
            onClick={puedeConfirmar ? confirmarPedido : verificarPedido}
            disabled={verificando}
          >
            {verificando && <span className="cart-spinner" aria-hidden="true"></span>}
            {verificando
              ? "Verificando pedido..."
              : puedeConfirmar
                ? "Confirmar y abrir WhatsApp"
                : "Revisar pedido por WhatsApp"}
          </button>

          <div className="cart-continue-wrapper">
            <Link to="/catalogo" className="cart-continue">Seguir comprando</Link>
          </div>
        </>
      )}
      <Footer />
    </div>
  );
}

export default CartScreen;
