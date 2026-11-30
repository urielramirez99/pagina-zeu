# AGENTS.md

## Estructura y comandos

- No hay `package.json` raíz ni workspace tooling: `backend/` y `frontend/` son proyectos npm independientes. Ejecutá los comandos dentro de cada carpeta.
- Frontend: `npm run dev` (Vite, puerto **5173**), `npm run build`, `npm run preview`, `npm run lint`.
- Backend: `npm run dev` = `node --watch server.js`. No hay script `start` y `npm test` es un placeholder que falla.
- No hay CI, pre-commit hooks ni tests reales. Verificación backend disponible:
  `Get-ChildItem -Recurse -File -Filter *.js -Path server.js,src | ForEach-Object { node --check $_.FullName }`
- `npm run build` escribe `frontend/dist` (gitignored). Para investigar sin escribir: `npx vite build --outDir <temp> --emptyOutDir`.

## Entorno

- Backend carga `backend/.env` con dotenv. Claves: `PORT`, `URL_BACKEND`, `MONGO_DB_URL`, `JWT_SECRET`, `CORS_ORIGINS`. `URL_BACKEND` está declarada pero **no se usa** en el código.
- dotenv no sobrescribe variables ya presentes en `process.env`: se puede testear con `CORS_ORIGINS=... node server.js` sin tocar el `.env`.
- Frontend solo expone variables `VITE_*` (`VITE_API_URL`, `VITE_WHATSAPP_NUMBER`) mediante `src/config/config.js`.
- `.env` están gitignored. No commitearlos ni imprimir sus valores.
- No hay MongoDB local: se usa Atlas. Si la conexión inicial falla, el backend hace `process.exit(1)` y no abre el puerto. Los tests en vivo requieren esa URI accesible.

## Topología de deploy (verificada en producción)

- Frontend en **Vercel**, SPA estática. `frontend/vercel.json` solo tiene el rewrite catch-all a `/index.html`.
- Backend en **Render**, Express escuchando en `process.env.PORT`. API pública: `https://pagina-zeu.onrender.com/api`.
- No hay serverless functions ni carpeta `api/`. En Vercel, `/api/*` devuelve `index.html`; no agregar rewrites de API allí.
- `VITE_API_URL` local apunta a localhost; en Vercel se overridea con la URL de Render (ese valor no está en el repo).
- CORS se configura en **Render**, nunca en Vercel: variable `CORS_ORIGINS`. Producción: `https://pagina-zeu.vercel.app`; desarrollo: `http://localhost:5173`. Requests sin header `Origin` (Postman/curl) están permitidos.

## Backend: convenciones no obvias

- `GET /api/products` y `GET /api/products/:id` son públicos; `POST/PUT/DELETE /api/products` exigen `Authorization: Bearer <JWT>`.
- Login: `POST /api/auth/login`, JWT de 2 h. El frontend lo guarda en `localStorage.token_zeus`. La ruta pública `registro-inicial` fue eliminada.
- Rate limit solo en login: 5 intentos fallidos / 15 min por IP, `skipSuccessfulRequests`; devuelve `429` con `{ mensaje }`.
- Todo error responde `{ "mensaje": "..." }`. Nunca devolver `error.message`, stacks ni detalles de Mongo: `responderConError` en `src/middlewares/errorHandler.js` centraliza esto.
- `auth.controller.js` y `authMiddleware.js` leen el JWT secret desde `src/config/enviroment.js`, no desde `process.env` directo.
- `obtenerProductosSimilares` filtra por `familiaOlfativa`, campo que no existe en el schema; en la práctica solo coincide por `marca`.
- Existe `PUT /api/products/:id`, pero el panel admin no tiene UI de edición (solo alta y baja).

## Frontend: gotchas

- `npm run lint` **falla actualmente** con 7 errores / 1 warning preexistentes (React 19 hooks, imports de `React` sin usar y `react-refresh` en `CartContext.jsx`). No asumir que es un regression recién introducido.
- Carrito: `src/context/CartContext.jsx`, persistido en `localStorage.zeus_cart`; el badge del header se calcula en `App.jsx`.
- CSS global colisiona: `.stock-status`, `.stock-in` y `.stock-out` están definidos en `catalogo.css` **y** `detalle.css`; en el bundle se combinan. Tenerlo en cuenta antes de tocar estilos de stock.
- `Footer.jsx` importa sus estilos desde `inicio.css` (acoplamiento real).

## Operación

- No desplegar automáticamente: pedir autorización.
- No modificar variables de Vercel ni datos/índices de MongoDB sin autorización.
- No cambiar URLs de producción ni credenciales; están solo en `.env` local / dashboard de Render.
