import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

import Inicio from './screens/InicioScreen.jsx';
import Catalogo from './screens/CatalogoScreen.jsx';
import AdminPanel from './screens/AdminPanelScreen.jsx';
import Login from './screens/LoginScreen.jsx';
import ProductDetailScreen from './screens/ProductDetailScreen.jsx';
import { useState } from 'react';
import CartScreen from './screens/CartScreen.jsx';
import { useCart } from './context/useCart.js';
import { ToastContainer } from 'react-toastify';
import { ZeusLogo } from './components/ZeusLogo.jsx';
import ChatAssistant from './components/ChatAssistant.jsx';
import 'react-toastify/dist/ReactToastify.css';
import './styles/header.css';

function App() {
  // Estado para guardar el token del administrador (leído de forma diferida)
  const [token, setToken] = useState(() => localStorage.getItem('token_zeus'));
  const [avisoSesion, setAvisoSesion] = useState('');

  // estado para el header ; celu y pc
  const [menuAbierto, setMenuAbierto] = useState(false);

  // Función para cerrar sesión
  const cerrarSesion = () => {
    localStorage.removeItem('token_zeus');
    localStorage.removeItem('usuario_zeus');
    setToken(null);
  };

  // El panel llama a esta función cuando la API responde 401.
  const cerrarSesionExpirada = () => {
    cerrarSesion();
    setAvisoSesion('Tu sesión expiró. Iniciá sesión nuevamente para continuar.');
  };

  const alLoguearse = (nuevoToken) => {
    setAvisoSesion('');
    setToken(nuevoToken);
  };

const { cart } = useCart();

const cantidadProductos = cart.reduce(
  (acc, item) => acc + item.cantidad,
  0
);

  return (
    <Router>
      <div /* style={{ backgroundColor: '#fafafa', minHeight: '100vh', margin: 0 }} */>
        
        {/* HEADER */}
        <header className="header">
          <Link to="/" className="logo-link">
            <ZeusLogo width={34} height={34} color="#E9E4DC" />
            <span className="logo-text">Zeu Import</span>
          </Link>

        <button
          type="button"
          className="menu-button"
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-controls="nav-principal"
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          <span className="menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>

      <nav
        id="nav-principal"
        aria-label="Navegación principal"
        className={`nav ${menuAbierto ? 'nav-open' : ''}`}
      >

      <Link
        to="/"
        className="nav-link"
        onClick={() => setMenuAbierto(false)}
      >
        Inicio
      </Link>

      <Link
        to="/catalogo"
        className="nav-link"
        onClick={() => setMenuAbierto(false)}
      >
        Catálogo
      </Link>

    {/* <Link
      to="/admin"
      className="nav-link"
      onClick={() => setMenuAbierto(false)}
    >
      Admin ⚙️
    </Link> */}

    <Link
      to="/carrito"
      className="cart-link"
      aria-label={`Carrito, ${cantidadProductos} ${cantidadProductos === 1 ? 'producto' : 'productos'}`}
      onClick={() => setMenuAbierto(false)}
    >
      <svg
        className="cart-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 8h12l-1 12H7L6 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>

      {cantidadProductos > 0 && (
        <span className="cart-badge">
          {cantidadProductos}
        </span>
      )}
    </Link>

    {token && (
      <button
        onClick={cerrarSesion}
        className="logout-btn"
      >
        Salir
      </button>
    )}

  </nav>

        </header>

        {/* CONTENEDOR DE RUTAS */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/producto/:id" element={<ProductDetailScreen />} />
            <Route path="/carrito" element={<CartScreen />} />
            
            {/* Si tiene token ve el panel, si no, ve el login */}
            <Route path="/admin" element={
              token ? (
                <AdminPanel alSesionExpirada={cerrarSesionExpirada} />
              ) : (
                <>
                  {avisoSesion && (
                    <div role="alert" style={{ maxWidth: '400px', margin: '20px auto', padding: '10px', color: 'white', backgroundColor: '#e74c3c', borderRadius: '4px', textAlign: 'center' }}>
                      {avisoSesion}
                    </div>
                  )}
                  <Login alLoguearse={alLoguearse} />
                </>
              )
            } />
          </Routes>
        </main>
        <ToastContainer
          position="bottom-right"
          autoClose={2000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          />
        <ChatAssistant />

      </div>
    </Router>
  );
}

export default App;