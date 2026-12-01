import { useCallback, useEffect, useRef, useState } from 'react';
import '../styles/admin.css';
import { CONFIG } from '../config/config.js';
import { fetchAdmin, mensajeErrorApi } from '../utils/apiAdmin.js';

const fetchListaProductos = async (url) => {
  const productos = await fetchAdmin(url);

  if (!Array.isArray(productos)) {
    throw new Error('La respuesta del servidor no contiene una lista de productos.');
  }

  return productos;
};

const CATEGORIAS_PERMITIDAS = ['Femenino', 'Masculino'];

const normalizarCategoriaFormulario = (valor) => {
  const categoria = String(valor ?? '').trim();
  return CATEGORIAS_PERMITIDAS.includes(categoria) ? categoria : '';
};

// Únicos campos editables: coinciden con el schema de products.model.js.
const datosFormulario = (producto) => ({
  nombre: producto?.nombre ?? '',
  marca: producto?.marca ?? '',
  precio: producto?.precio ?? '',
  descripcion: producto?.descripcion ?? '',
  stock: producto?.stock ?? '',
  imagenUrl: producto?.imagenUrl ?? '',
  categoria: normalizarCategoriaFormulario(producto?.categoria)
});

const FORMULARIO_VACIO = datosFormulario({});

// Alta y edición usan exactamente las mismas reglas. Se valida el texto antes
// de convertirlo a número para evitar NaN, infinitos y conversiones parciales.
const NUMERO_DECIMAL = /^-?\d+(?:\.\d+)?$/;
const NUMERO_ENTERO = /^-?\d+$/;

const esUrlImagen = (valor) => {
  try {
    const url = new URL(valor);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const validarProducto = (producto) => {
  const errores = {};
  const nombre = String(producto?.nombre ?? '');
  const marca = String(producto?.marca ?? '');
  const descripcion = String(producto?.descripcion ?? '');
  const imagenUrl = String(producto?.imagenUrl ?? '');
  const categoria = String(producto?.categoria ?? '');

  if (!nombre.trim()) {
    errores.nombre = 'El nombre del perfume es obligatorio.';
  } else if (nombre !== nombre.trim()) {
    errores.nombre = 'El nombre no puede tener espacios al inicio ni al final.';
  }

  if (!marca.trim()) {
    errores.marca = 'La marca es obligatoria.';
  }

  const precioTexto = String(producto?.precio ?? '').trim();
  let precio = null;

  if (!precioTexto) {
    errores.precio = 'El precio es obligatorio.';
  } else if (!NUMERO_DECIMAL.test(precioTexto)) {
    errores.precio = 'El precio debe ser un número válido.';
  } else {
    precio = Number(precioTexto);
    if (!Number.isFinite(precio)) {
      errores.precio = 'El precio debe ser un número finito.';
      precio = null;
    } else if (precio <= 0) {
      errores.precio = 'El precio debe ser mayor que cero.';
    }
  }

  const stockTexto = String(producto?.stock ?? '').trim();
  let stock = null;

  if (!stockTexto) {
    errores.stock = 'El stock es obligatorio.';
  } else if (!NUMERO_ENTERO.test(stockTexto)) {
    errores.stock = 'El stock debe ser un número entero.';
  } else {
    stock = Number(stockTexto);
    if (!Number.isFinite(stock)) {
      errores.stock = 'El stock debe ser un número finito.';
      stock = null;
    } else if (stock < 0) {
      errores.stock = 'El stock no puede ser negativo.';
    }
  }

  if (!imagenUrl.trim()) {
    errores.imagenUrl = 'La URL de la imagen es obligatoria.';
  } else if (!esUrlImagen(imagenUrl.trim())) {
    errores.imagenUrl = 'Ingresá una URL válida (http o https) para la imagen.';
  }

  return {
    errores,
    valores: {
      nombre: nombre.trim(),
      marca: marca.trim(),
      precio,
      descripcion: descripcion.trim(),
      stock,
      imagenUrl: imagenUrl.trim(),
      categoria: categoria.trim()
    }
  };
};

const AdminPanel = ({ alSesionExpirada }) => {
  // Estado para el formulario (alta o edición)
  const [producto, setProducto] = useState(FORMULARIO_VACIO);
  const [editando, setEditando] = useState(null);

  // Estado para listar los productos en el panel
  const [listaProductos, setListaProductos] = useState([]);
  const [cargandoLista, setCargandoLista] = useState(true);
  const [errorLista, setErrorLista] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });
  const [errores, setErrores] = useState({});
  // Se guarda la URL que falló, no un booleano, para reintentar si cambia.
  const [errorPreviewUrl, setErrorPreviewUrl] = useState('');
  const [miniaturasFallidas, setMiniaturasFallidas] = useState({});

  const API_URL = `${CONFIG.API_URL}/products`;
  const activoRef = useRef(true);

  const aplicarError = useCallback((error, destino) => {
    const texto = mensajeErrorApi(error, alSesionExpirada);

    if (!texto) return;

    if (destino === 'lista') {
      setErrorLista(texto);
    } else {
      setMensaje({ texto, tipo: 'error' });
    }
  }, [alSesionExpirada]);

  // Traer productos para el panel de administración (única fuente del listado)
  const obtenerProductosAdmin = useCallback(async () => {
    if (activoRef.current) {
      setCargandoLista(true);
      setErrorLista('');
    }

    try {
      const productos = await fetchListaProductos(API_URL);

      if (activoRef.current) {
        setListaProductos(productos);
      }

      return productos;
    } catch (error) {
      console.error("Error obteniendo productos:", error);

      if (activoRef.current) {
        aplicarError(error, 'lista');
      }

      return null;
    } finally {
      if (activoRef.current) {
        setCargandoLista(false);
      }
    }
  }, [API_URL, aplicarError]);

  useEffect(() => {
    activoRef.current = true;

    // La carga se dispara como continuación de promesa: los cambios de estado
    // ocurren dentro de la operación asíncrona, no en el cuerpo del effect.
    Promise.resolve().then(obtenerProductosAdmin);

    return () => {
      activoRef.current = false;
    };
  }, [obtenerProductosAdmin]);

  // Manejar cambios en los inputs: se limpia el error del campo corregido.
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProducto({ ...producto, [name]: value });
    setErrores((actuales) => {
      if (!actuales[name]) return actuales;

      const siguientes = { ...actuales };
      delete siguientes[name];
      return siguientes;
    });

    if (name === 'imagenUrl') {
      setErrorPreviewUrl('');
    }
  };

  const urlImagen = String(producto.imagenUrl ?? '').trim();
  const previewFallida = Boolean(urlImagen) && errorPreviewUrl === urlImagen;

  const marcarMiniaturaFallida = (url) => setMiniaturasFallidas((actuales) => (
    actuales[url] ? actuales : { ...actuales, [url]: true }
  ));

  const idError = (campo) => `admin-error-${campo}`;
  const descritoPor = (campo) => (errores[campo] ? idError(campo) : undefined);

  const errorDe = (campo) => errores[campo] && (
    <span id={idError(campo)} role="alert" className="admin-error">
      {errores[campo]}
    </span>
  );

  const iniciarEdicion = (prod) => {
    setProducto(datosFormulario(prod));
    setEditando({ _id: prod._id });
    setMensaje({ texto: '', tipo: '' });
    setErrores({});
    setErrorPreviewUrl('');
  };

  const cancelarEdicion = () => {
    setEditando(null);
    setProducto(FORMULARIO_VACIO);
    setMensaje({ texto: '', tipo: '' });
    setErrores({});
    setErrorPreviewUrl('');
  };

  // Crear un producto (POST) o guardar la edición (PUT)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cargando) return;

    const { errores: erroresValidacion, valores } = validarProducto(producto);

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      setMensaje({ texto: 'Revisá los campos marcados antes de continuar.', tipo: 'error' });
      return;
    }

    setErrores({});

    const esEdicion = Boolean(editando);
    const url = esEdicion ? `${API_URL}/${editando._id}` : API_URL;

    setCargando(true);
    setMensaje({ texto: '', tipo: '' });

    try {
      const data = await fetchAdmin(url, {
        method: esEdicion ? 'PUT' : 'POST',
        autenticada: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(valores)
      });

      setMensaje({
        texto: esEdicion
          ? `¡Perfume "${data.nombre}" actualizado!`
          : `¡Perfume "${data.nombre}" agregado!`,
        tipo: 'exito'
      });

      setProducto(FORMULARIO_VACIO);
      setEditando(null);
      setErrores({});
      setErrorPreviewUrl('');

      // Recargar la lista inmediatamente
      obtenerProductosAdmin();
    } catch (error) {
      // No se resetea el formulario: el administrador conserva lo ingresado.
      aplicarError(error, 'formulario');
    } finally {
      setCargando(false);
    }
  };

  // Eliminar un producto (DELETE)
  const handleEliminar = async (id) => {
    if (!window.confirm('¿Seguro que quieres eliminar este perfume del catálogo?')) return;

    try {
      await fetchAdmin(`${API_URL}/${id}`, {
        method: 'DELETE',
        autenticada: true
      });

      setMensaje({ texto: 'Producto eliminado correctamente', tipo: 'exito' });
      // Refrescar lista filtrando el eliminado del estado para que sea instantáneo
      setListaProductos(listaProductos.filter(prod => prod._id !== id));

      if (editando?._id === id) {
        setEditando(null);
        setProducto(FORMULARIO_VACIO);
        setErrores({});
        setErrorPreviewUrl('');
      }
    } catch (error) {
      aplicarError(error, 'formulario');
    }
  };

  return (
    <div className="admin-page">
      
      {/* SECCIÓN DEL FORMULARIO */}
      <div className="admin-container">
        <h2 className="admin-title">{editando ? 'Editar perfume' : 'Panel Admin'}</h2>

        {editando && (
          <p className="admin-editando">Editando: {producto.nombre}</p>
        )}

        {mensaje.texto && (
          <div
            role={mensaje.tipo === 'error' ? 'alert' : 'status'}
            className={`admin-mensaje ${mensaje.tipo === 'exito' ? 'admin-mensaje-exito' : 'admin-mensaje-error'}`}
          >
            {mensaje.texto}
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-form" noValidate>
          <div className="admin-campo">
            <label htmlFor="admin-nombre" className="admin-label">Nombre:</label>
            <input id="admin-nombre" type="text" name="nombre" value={producto.nombre} onChange={handleChange} required aria-invalid={errores.nombre ? 'true' : undefined} aria-describedby={descritoPor('nombre')} className="admin-input" />
            {errorDe('nombre')}
          </div>
          <div className="admin-campo">
            <label htmlFor="admin-marca" className="admin-label">Marca:</label>
            <input id="admin-marca" type="text" name="marca" value={producto.marca} onChange={handleChange} required aria-invalid={errores.marca ? 'true' : undefined} aria-describedby={descritoPor('marca')} className="admin-input" />
            {errorDe('marca')}
          </div>
          <div className="admin-campos-doble">
            <div className="admin-campo">
              <label htmlFor="admin-precio" className="admin-label">Precio ($):</label>
              <input id="admin-precio" type="number" name="precio" value={producto.precio} onChange={handleChange} required min="0" step="0.01" aria-invalid={errores.precio ? 'true' : undefined} aria-describedby={descritoPor('precio')} className="admin-input" />
              {errorDe('precio')}
            </div>
            <div className="admin-campo">
              <label htmlFor="admin-stock" className="admin-label">Stock:</label>
              <input id="admin-stock" type="number" name="stock" value={producto.stock} onChange={handleChange} required min="0" aria-invalid={errores.stock ? 'true' : undefined} aria-describedby={descritoPor('stock')} className="admin-input" />
              {errorDe('stock')}
            </div>
          </div>
          <div className="admin-campo">
            <label htmlFor="admin-categoria" className="admin-label">Categoría:</label>
            <select
              id="admin-categoria"
              name="categoria"
              value={producto.categoria}
              onChange={handleChange}
              className="admin-input admin-select"
            >
              <option value="">Sin categoría</option>
              <option value="Femenino">Femenino</option>
              <option value="Masculino">Masculino</option>
            </select>
          </div>
          <div className="admin-campo">
            <label htmlFor="admin-imagenUrl" className="admin-label">URL Imagen:</label>
            <input id="admin-imagenUrl" type="url" name="imagenUrl" value={producto.imagenUrl} onChange={handleChange} required aria-invalid={errores.imagenUrl ? 'true' : undefined} aria-describedby={descritoPor('imagenUrl')} className="admin-input" />
            {errorDe('imagenUrl')}
          </div>
          <div className="admin-preview">
            {!urlImagen ? (
              <span className="admin-preview-mensaje">Sin imagen para mostrar</span>
            ) : !esUrlImagen(urlImagen) ? (
              <span className="admin-preview-mensaje">Ingresá una URL válida para ver la vista previa.</span>
            ) : previewFallida ? (
              <span role="alert" className="admin-preview-error">
                No se pudo cargar la imagen. Podés guardar la URL igualmente.
              </span>
            ) : (
              <img
                src={urlImagen}
                alt={`Vista previa de ${producto.nombre || 'la imagen'}`}
                onError={() => setErrorPreviewUrl(urlImagen)}
                className="admin-preview-img"
              />
            )}
          </div>
          <div className="admin-campo">
            <label htmlFor="admin-descripcion" className="admin-label">Descripción:</label>
            <textarea id="admin-descripcion" name="descripcion" value={producto.descripcion} onChange={handleChange} rows="3" className="admin-textarea"></textarea>
          </div>
          <div className="admin-acciones">
            <button type="submit" disabled={cargando} className="admin-button admin-button-primario">
              {cargando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Agregar Producto'}
            </button>

            {editando && (
              <button
                type="button"
                onClick={cancelarEdicion}
                disabled={cargando}
                className="admin-button admin-button-secundario"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      {/* SECCIÓN DE LA TABLA / GESTIÓN */}
      <div className="admin-inventario">
        <h3 className="admin-inventario-titulo">Inventario Actual</h3>
        
        {cargandoLista ? (
          <p role="status" className="admin-estado">Cargando inventario...</p>
        ) : errorLista ? (
          <div role="alert" className="admin-error-lista">
            <p>{errorLista}</p>
            <button
              type="button"
              onClick={obtenerProductosAdmin}
              className="admin-action admin-action-editar"
            >
              Reintentar
            </button>
          </div>
        ) : listaProductos.length === 0 ? (
          <p className="admin-estado">No tienes productos registrados en la base de datos.</p>
        ) : (
          <div className="admin-tabla-scroll" role="region" aria-label="Inventario de productos" tabIndex={0}>
            <table className="admin-tabla">
              <thead>
                <tr>
                  <th scope="col" className="admin-col-imagen">Imagen</th>
                  <th scope="col">Producto</th>
                  <th scope="col" className="admin-col-numero">Precio</th>
                  <th scope="col" className="admin-col-numero">Stock</th>
                  <th scope="col" className="admin-col-acciones">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {listaProductos.map((prod) => (
                  <tr key={prod._id}>
                    <td className="admin-celda-imagen">
                      {prod.imagenUrl && !miniaturasFallidas[prod.imagenUrl] ? (
                        <img
                          src={prod.imagenUrl}
                          alt={prod.nombre}
                          onError={() => marcarMiniaturaFallida(prod.imagenUrl)}
                          className="admin-thumb"
                        />
                      ) : (
                        <div
                          title="Imagen no disponible"
                          role="img"
                          aria-label="Imagen no disponible"
                          className="admin-thumb admin-thumb-vacio"
                        >
                          <span aria-hidden="true">N/A</span>
                        </div>
                      )}
                    </td>
                    <td className="admin-celda-producto">
                      <strong>{prod.nombre}</strong>
                      <span className="admin-producto-marca">{prod.marca}</span>
                    </td>
                    <td className="admin-celda-numero">${prod.precio}</td>
                    <td className="admin-celda-numero">{prod.stock} u.</td>
                    <td className="admin-celda-acciones">
                      <div className="admin-botones-fila">
                        <button
                          type="button"
                          onClick={() => iniciarEdicion(prod)}
                          disabled={cargando}
                          aria-label={`Editar ${prod.nombre}`}
                          className="admin-action admin-action-editar"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEliminar(prod._id)}
                          aria-label={`Eliminar ${prod.nombre}`}
                          className="admin-action admin-action-eliminar"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default AdminPanel;