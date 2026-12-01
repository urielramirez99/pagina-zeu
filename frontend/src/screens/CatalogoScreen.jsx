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
const FILTROS_CATEGORIA = ['Todos', 'Femenino', 'Masculino'];

const Catalogo = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todos');
  const [marcaFiltro, setMarcaFiltro] = useState('Todas');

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

  const handleCategoriaChange = (categoria) => {
    setCategoriaFiltro(categoria);
    setCurrentPage(1);
  };

  const handleMarcaChange = (event) => {
    setMarcaFiltro(event.target.value);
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

  const marcasDisponibles = useMemo(() => {
    const marcasPorClave = new Map();

    productos.forEach((producto) => {
      const marca = String(producto?.marca ?? '').trim();
      if (!marca) return;

      const clave = marca.toLowerCase();
      if (!marcasPorClave.has(clave)) {
        marcasPorClave.set(clave, marca);
      }
    });

    return Array.from(marcasPorClave.values()).sort((a, b) =>
      a.localeCompare(b, 'es', { sensitivity: 'base' })
    );
  }, [productos]);

  // 1. Filtrar productos por categoría, marca y búsqueda
  const productosFiltrados = useMemo(() => {
    const termino = busqueda.toLowerCase().trim();
    const marcaSeleccionada = marcaFiltro.toLowerCase().trim();

    return productos.filter((producto) => {
      const categoria = String(producto?.categoria ?? '').trim();
      const coincideCategoria =
        categoriaFiltro === 'Todos' || categoria === categoriaFiltro;

      if (!coincideCategoria) return false;

      const marcaProducto = String(producto?.marca ?? '').trim().toLowerCase();
      const coincideMarca =
        marcaFiltro === 'Todas' || marcaProducto === marcaSeleccionada;

      if (!coincideMarca) return false;
      if (!termino) return true;

      return (
        producto.nombre?.toLowerCase().includes(termino) ||
        producto.marca?.toLowerCase().includes(termino)
      );
    });
  }, [productos, busqueda, categoriaFiltro, marcaFiltro]);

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

      <div className="catalogo-filtros" role="group" aria-label="Filtrar por categoría">
        {FILTROS_CATEGORIA.map((filtro) => {
          const activo = categoriaFiltro === filtro;
          const etiqueta = filtro === 'Todos' ? 'Todos' : filtro === 'Femenino' ? 'Perfumes femeninos' : 'Perfumes masculinos';

          return (
            <button
              key={filtro}
              type="button"
              className={`catalogo-filtro-btn${activo ? ' activo' : ''}`}
              aria-pressed={activo}
              onClick={() => handleCategoriaChange(filtro)}
            >
              {etiqueta}
            </button>
          );
        })}
      </div>

      <div className="catalogo-controles">
        <div className="catalogo-marca-filtro">
          <label htmlFor="catalogo-marca" className="catalogo-marca-label">
            Marca
          </label>
          <select
            id="catalogo-marca"
            className="catalogo-marca-select"
            value={marcaFiltro}
            onChange={handleMarcaChange}
          >
            <option value="Todas">Todas las marcas</option>
            {marcasDisponibles.map((marca) => (
              <option key={marca.toLowerCase()} value={marca}>
                {marca}
              </option>
            ))}
          </select>
        </div>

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
      </div>

      {productosFiltrados.length === 0 ? (
        <div className="no-results">
          <p>
            {busqueda.trim()
              ? `No se encontraron perfumes que coincidan con "${busqueda}".`
              : 'No se encontraron perfumes con los filtros seleccionados.'}
          </p>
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