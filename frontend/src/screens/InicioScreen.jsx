import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CONFIG } from '../config/config.js';
import '../styles/inicio.css';
import Footer from '../components/Footer.jsx';

const Inicio = () => {
  const [destacados, setDestacados] = useState([]);

  useEffect(() => {
    const obtenerDestacados = async () => {
      try {
        const response = await fetch(`${CONFIG.API_URL}/products`);
        const data = await response.json();

        setDestacados(data.slice(0, 4));
      } catch (error) {
        console.error('Error al cargar destacados:', error);
      }
    };

    obtenerDestacados();
  }, []);

  const mensajeWhatsApp = encodeURIComponent(
    'Hola Zeus Import, quiero consultar por una fragancia.'
  );

  return (
    <div className="inicio-page">

      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">Perfumes importados originales</span>

          <h1 className="hero-title">
            Elegí una fragancia que hable por vos
          </h1>

          <p className="hero-text">
            Perfumes originales, aromas intensos y marcas seleccionadas para
            cada estilo. Comprá fácil, rápido y con atención personalizada.
          </p>

          <div className="hero-buttons">
            <Link to="/catalogo" className="hero-btn">
              Ver catálogo
            </Link>

            <a
              href={`https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${mensajeWhatsApp}`}
              target="_blank"
              rel="noreferrer"
              className="hero-btn-secondary"
            >
              Consultar por WhatsApp
            </a>
          </div>

          <div className="hero-info">
            <span>100% originales</span>
            <span>Envíos al país</span>
            <span>Compra rápida</span>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          {destacados[0]?.imagenUrl && (
            <img src={destacados[0].imagenUrl} alt="" />
          )}
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <span className="feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7h11v9H3z" />
              <path d="M14 10h3.5L20 13v3h-6z" />
              <circle cx="7" cy="18" r="1.6" />
              <circle cx="17.5" cy="18" r="1.6" />
            </svg>
          </span>
          <h3>Envíos a todo el país</h3>
          <p>Recibí tus fragancias donde estés.</p>
        </div>

        <div className="feature-card">
          <span className="feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l7 3v5c0 4.6-3.1 8.3-7 10-3.9-1.7-7-5.4-7-10V6z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </span>
          <h3>Productos originales</h3>
          <p>Garantía de autenticidad en cada compra.</p>
        </div>

        <div className="feature-card">
          <span className="feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 5h16v11H9l-5 4V5z" />
              <path d="M8 10h8M8 13h5" />
            </svg>
          </span>
          <h3>Atención personalizada</h3>
          <p>Te ayudamos a elegir el perfume ideal.</p>
        </div>
      </section>

      {destacados.length > 0 && (
        <section className="featured-products">
          <div className="section-header">
            <span>Selección Zeus Import</span>
            <h2>Fragancias destacadas</h2>
          </div>

          <div className="featured-grid">
            {destacados.map((perfume) => (
              <Link
                to="/catalogo"
                key={perfume._id}
                className="featured-card"
              >
                <img src={perfume.imagenUrl} alt={perfume.nombre} />

                <div>
                  <span>{perfume.marca}</span>
                  <h3>{perfume.nombre}</h3>
                  <p>${perfume.precio}</p>
                  <span className="featured-card-action">Ver perfume</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="brands">
        <div className="section-header">
          <span>Marcas reconocidas</span>
          <h2>Marcas destacadas</h2>
        </div>

        <div className="brand-grid">
          <span>Dior</span>
          <span>Versace</span>
          <span>Jean Paul Gaultier</span>
          <span>Paco Rabanne</span>
          <span>Armaf</span>
          <span>Lattafa</span>
        </div>
      </section>

      <section className="home-cta">
        <h2>¿Buscás una fragancia especial?</h2>
        <p>
          Explorá el catálogo completo o escribinos para recibir una recomendación.
        </p>

        <Link to="/catalogo">
          Ir al catálogo
        </Link>
      </section>

      <Footer />

    </div>
  );
};

export default Inicio;