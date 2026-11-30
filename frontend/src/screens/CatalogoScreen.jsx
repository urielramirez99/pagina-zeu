import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/useCart.js';
import { obtenerStock } from '../context/cart-context.js';
import { CONFIG } from '../config/config.js';
import { toast } from 'react-toastify';
import '../styles/catalogo.css';
import Pagination from '../components/Pagination.jsx';
import Footer from '../components/Footer.jsx';

const ITEMS_POR_PAGINA = 8; 

const Catalogo = () => {
  const navigate = useNavigate()
  const [currentPage, setCurrentPage] = useState(1);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');

  const {
    cart,
    agregarAlCarrito,
    aumentarCantidad,
    disminuirCantidad
  } = useCart();

  const API_URL = `${CONFIG.API_URL}/products`;

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Opcional: sube al inicio al cambiar de página
  };

  const handleBusquedaChange = (event) => {
    setBusqueda(event.target.value);
    setCurrentPage(1);
  };

  useEffect(() => {
    const obtenerProductos = async () => {
      try {
        setError(null);
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Error al conectar con el servidor');
        const data = await response.json();
        setProductos(data);
      } catch (err) {
        console.error('Error al traer los perfumes:', err);
        setError('No se pudieron cargar los productos. Intenta nuevamente.');
      } finally {
        setCargando(false);
      }
    };
    obtenerProductos();
  }, [API_URL]);

  // 1. Filtrar productos según búsqueda
  const productosFiltrados = useMemo(() => {
    const termino = busqueda.toLowerCase().trim();
    if (!termino) return productos;

    return productos.filter((producto) =>
      producto.nombre?.toLowerCase().includes(termino) ||
      producto.marca?.toLowerCase().includes(termino)
    );
  }, [productos, busqueda]);

  // 2. Calcular páginas totales basadas en los productos filtrados
  const totalPages = Math.ceil(productosFiltrados.length / ITEMS_POR_PAGINA);

  // 3. Cortar el array para mostrar solo la página actual
  const productosPaginados = useMemo(() => {
    const inicio = (currentPage - 1) * ITEMS_POR_PAGINA;
    return productosFiltrados.slice(inicio, inicio + ITEMS_POR_PAGINA);
  }, [productosFiltrados, currentPage]);

  const agregarProducto = (perfume) => {
    const resultado = agregarAlCarrito(perfume);

    if (!resultado.ok) {
      toast.warn(resultado.mensaje);
      return;
    }

    toast.success(`${perfume.nombre} agregado al carrito`);
  };

  const manejarAumentar = (perfume) => {
    const resultado = aumentarCantidad(perfume._id);

    if (!resultado.ok) {
      toast.warn(resultado.mensaje);
    }
  };

  const manejarDisminuir = (perfume) => {
    const resultado = disminuirCantidad(perfume._id);

    if (!resultado.ok) {
      toast.warn(resultado.mensaje);
    }
  };

  if (cargando) {
    return (
      <div className="catalogo-state-container">
        <div className="spinner"></div>
        <p>Cargando fragancias...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="catalogo-state-container">
        <p className="error-message">{error}</p>
      </div>
    );
  }

  return (
    <div className="catalogo-container">
      <header className="catalogo-header">
        <span className="catalogo-eyebrow">Zeu Import</span>
        <h2 className="catalogo-title">Nuestro Catálogo</h2>
        <p className="catalogo-subtitle">Perfumes importados originales.</p>
      </header>

      <div className="search-wrapper">
        <span className="search-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Buscar por nombre o marca..."
          value={busqueda}
          onChange={handleBusquedaChange}
          className="search-input"
        />
      </div>

      {productosFiltrados.length === 0 ? (
        <div className="no-results">
          <p>No se encontraron perfumes que coincidan con "{busqueda}".</p>
        </div>
      ) : (
        <div className="catalogo-grid">
          {productosPaginados.map((perfume) => {
            const productoEnCarrito = cart.find(
              (item) => item._id === perfume._id
            );
            const stock = obtenerStock(perfume);
            const estaAgotado = stock <= 0;
            const alcanzoLimiteStock = productoEnCarrito && productoEnCarrito.cantidad >= stock;

            return (
              <div 
                key={perfume._id} 
                className="product-card"
                onClick={() => navigate(`/producto/${perfume._id}`)}
                style={{cursor: "pointer"}}
              >
                <div className="product-image-container">
                  <img
                    src={perfume.imagenUrl}
                    alt={perfume.nombre}
                    className="product-image"
                    loading="lazy"
                  />
                  {estaAgotado && <span className="badge-out">Agotado</span>}
                </div>

                <div className="product-info">
                  <span className="product-brand">{perfume.marca}</span>
                  <h4 className="product-name" title={perfume.nombre}>
                    {perfume.nombre}
                  </h4>
                  <p className="product-description">{perfume.descripcion}</p>

                  <div className="product-footer">
                    <span className="product-price">
                      ${perfume.precio?.toLocaleString('es-AR')}
                    </span>

                    <span className={`stock-status ${estaAgotado ? 'stock-out' : 'stock-in'}`}>
                      {estaAgotado ? 'Sin Stock' : `${stock} disp.`}
                    </span>
                  </div>

                  {productoEnCarrito ? (
                    <div 
                      className="quantity-controls"
                      onClick={(e)=> e.stopPropagation()}
                    >
                      <button
                        onClick={() => manejarDisminuir(perfume)}
                        className="btn-qty"
                      >
                        -
                      </button>

                      <span className="qty-number">
                        {productoEnCarrito.cantidad}
                      </span>

                      <button
                        onClick={() => manejarAumentar(perfume)}
                        disabled={alcanzoLimiteStock}
                        className="btn-qty"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        agregarProducto(perfume)}}
                      disabled={estaAgotado}
                      className="add-cart-btn"
                    >
                      {estaAgotado ? 'Sin stock' : 'Agregar al carrito'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Pagination 
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange} 
      />

      <Footer />
    </div>
  );
};

export default Catalogo;