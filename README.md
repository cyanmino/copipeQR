# copipeQR

App sencilla para generar un código QR a partir de un alias o CBU y mostrarlo en una vista dedicada para que otra persona lo copie y haga una transferencia en Mercado Pago sin tipearlo a mano.

## Estructura

- `backend/`: API en Node.js + Express. Expone un endpoint de normalización de datos (`/api/transfer/:valor`) y CORS habilitado para el front.
- `frontend/`: SPA en React (Vite). Genera el QR (usando la URL de la app), muestra el alias/CBU y permite copiar al portapapeles. Incluye la ruta `/t/:valor` que es la que abre el QR al ser escaneado.

## Requisitos

- Node.js 18+

## Instalación

En la raíz del repositorio:

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

## Correr en desarrollo

En dos terminales separadas:

```bash
# Terminal 1 - backend
cd backend
npm run dev   # Arranca en http://localhost:4000

# Terminal 2 - frontend
cd frontend
npm run dev   # Abre Vite en http://localhost:5173
```

Si el backend usa otro host/puerto, crea un archivo `frontend/.env` con `VITE_API_URL=http://tu-backend:puerto`.

## Flujo de uso

1. Abre `http://localhost:5173`.
2. Ingresa tu alias o CBU, elige el tipo y presiona **Generar QR**.
3. Se muestra el QR, el valor en texto plano y un botón **Copiar alias/CBU**.
4. Otra persona escanea el QR y se abre `http://localhost:5173/t/<valor>?type=<tipo>`:
   - Ve el alias/CBU en grande.
   - Puede copiarlo con el botón **Copiar alias/CBU**.
   - Sigue la instrucción: “Abre Mercado Pago, ve a ‘Transferir dinero’ y pega este alias/CBU en el campo correspondiente”.

## Personalización del contenido del QR

Actualmente el QR contiene la URL de la ruta `/t/:valor` con un query `type` para mantener el tipo de dato. Si en el futuro Mercado Pago publica un esquema de deep link para abrir la pantalla de transferencia con un alias/CBU prellenado, reemplaza el `payload` en `frontend/src/pages/Home.jsx` por ese deep link y la vista seguirá funcionando para mostrar el valor.

## Endpoints principales (backend)

- `GET /health`: chequeo rápido.
- `GET /api/transfer/:valor?type=alias|cbu`: devuelve `{ type, value, message, deeplinkTemplate }`. Sirve para centralizar el formato si quieres que el front consulte al backend al leer un QR.

## Notas sobre copiar al portapapeles

- Se usa `navigator.clipboard.writeText` con un fallback clásico si el navegador no lo soporta.
- Si falla la copia automática, la UI muestra un mensaje para copiar manualmente.

## Pruebas rápidas

- Genera un QR con `mi.alias.mp`, escanea con el celular y verifica que se abra la ruta `/t/mi.alias.mp` mostrando el botón de copiar.
- Prueba con un CBU largo para revisar que el texto se mantenga legible en la vista `/t/:valor`.
