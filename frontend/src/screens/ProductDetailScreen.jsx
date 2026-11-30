import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/useCart.js';
import { obtenerStock } from '../context/cart-context.js';
import { CONFIG } from '../config/config.js';
import { toast } from 'react-toastify';
import Footer from '../components/Footer.jsx';
import '../styles/detalle.css';
import ProductosSimilares from '../components/ProductosSimilares.jsx';

const ProductDetailScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cart, agregarAlCarrito, aumentarCantidad, disminuirCantidad } = useCart();

  const [perfume, setPerfume] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const obtenerDetalle = async () => {
      try {
        setCargando(true);
        setError(null);
        const response = await fetch(`${CONFIG.API_URL}/products/${id}`);
        if (!response.ok) throw new Error('No se encontró la fragancia');
        const data = await response.json();
        setPerfume(data);
      } catch (err) {
        console.error('Error al cargar detalle:', err);
        setError('No se pudo obtener la información de esta fragancia.');
      } finally {
        setCargando(false);
      }
    };

    obtenerDetalle();
  }, [id]);

  if (cargando) {
    return (
      <div className="detail-state-page">
        <div className="detail-state-panel">
          <div className="detail-spinner"></div>
          <p>Cargando información del perfume...</p>
        </div>
      </div>
    );
  }

  if (error || !perfume) {
    return (
      <div className="detail-state-page">
        <div className="detail-state-panel">
          <p className="detail-error-message">{error || 'Producto no encontrado'}</p>
          <button onClick={() => navigate('/catalogo')} className="btn-back">
            ← Volver al catálogo
          </button>
        </div>
      </div>
    );
  }

  const productoEnCarrito = cart.find((item) => item._id === perfume._id);
  const stock = obtenerStock(perfume);
  const estaAgotado = stock <= 0;
  const alcanzoLimiteStock = productoEnCarrito && productoEnCarrito.cantidad >= stock;

  const handleAgregar = () => {
    const resultado = agregarAlCarrito(perfume);

    if (!resultado.ok) {
      toast.warn(resultado.mensaje);
      return;
    }

    toast.success(`${perfume.nombre} agregado al carrito`);
  };

  const manejarAumentar = () => {
    const resultado = aumentarCantidad(perfume._id);

    if (!resultado.ok) {
      toast.warn(resultado.mensaje);
    }
  };

  const manejarDisminuir = () => {
    const resultado = disminuirCantidad(perfume._id);

    if (!resultado.ok) {
      toast.warn(resultado.mensaje);
    }
  };

  return (
    <div className="detail-page-wrapper">
      <div className="detail-page-container">
        <button onClick={() => navigate(-1)} className="btn-back">
          ← Volver al catálogo
        </button>

        <div className="detail-card">
          <div className="detail-image-wrapper">
            <div className="detail-image-stage">
              <img src={perfume.imagenUrl} alt={perfume.nombre} className="detail-image" />
            </div>
            {estaAgotado && <span className="badge-out">Agotado</span>}
          </div>

          <div className="detail-info">
            <span className="product-brand-tag">{perfume.marca}</span>
            <h1 className="detail-title">{perfume.nombre}</h1>
            
            <div className="detail-price-row">
              <span className="detail-price">
                ${perfume.precio?.toLocaleString('es-AR')}
              </span>
              <span className={`stock-status ${estaAgotado ? 'stock-out' : 'stock-in'}`}>
                {estaAgotado ? 'Sin Stock' : `${stock} disp.`}
              </span>
            </div>

            <div className="detail-section">
              <h3 className="section-subtitle">Descripción</h3>
              <p className="detail-description">{perfume.descripcion}</p>
            </div>

            <div className="detail-actions">
              {productoEnCarrito ? (
                <div className="quantity-controls-detail">
                  <button onClick={manejarDisminuir} className="btn-qty-detail">
                    -
                  </button>
                  <span className="qty-number-detail">{productoEnCarrito.cantidad}</span>
                  <button 
                    onClick={manejarAumentar} 
                    disabled={alcanzoLimiteStock} 
                    className="btn-qty-detail"
                  >
                    +
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleAgregar}
                  disabled={estaAgotado}
                  className="add-cart-btn-detail"
                >
                  {estaAgotado ? 'Sin stock' : 'Agregar al carrito'}
                </button>
              )}
            </div>
          </div>
        </div>
        <ProductosSimilares productoActualId={perfume._id} />
      </div>

      <Footer />
    </div>
  );
};

export default ProductDetailScreen;