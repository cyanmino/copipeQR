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
2. Ingresa tu alias o CBU, elige el tipo y el modo de QR:
   - QR web: genera un link a `/t/<valor>` para compartir y copiar.
   - QR interoperable (Transferencias 3.0): genera un payload EMV para CBU/CVU que las billeteras leen con su escáner de QR (monto variable).
3. Presiona **Generar QR**. Se muestra el QR, el valor en texto plano y un botón **Copiar alias/CBU**.
4. Otra persona:
   - Si usas QR web: al escanear abre `/t/<valor>?type=<tipo>`, ve el alias/CBU y copia.
   - Si usas QR interoperable: escanea desde la app de su billetera/banco (Mercado Pago, Ualá, MODO, etc.) y debería abrir la transferencia con el destinatario cargado; solo ingresa el monto.

## Personalización del contenido del QR

- QR web: contiene la URL de la ruta `/t/:valor` con un query `type` para mantener el tipo de dato.
- QR interoperable: usa un payload EMV básico (sin monto) con el CBU/CVU y un identificador de PSP genérico. Si en el futuro Mercado Pago u otra billetera publica un esquema de deep link o un formato específico de EMV, ajusta `buildEmvPayload` en `frontend/src/utils/emvQr.js` y el selector en `frontend/src/pages/Home.jsx`.

## Endpoints principales (backend)

- `GET /health`: chequeo rápido.
- `GET /api/transfer/:valor?type=alias|cbu`: devuelve `{ type, value, message, deeplinkTemplate }`. Sirve para centralizar el formato si quieres que el front consulte al backend al leer un QR.

## Notas sobre copiar al portapapeles

- Se usa `navigator.clipboard.writeText` con un fallback clásico si el navegador no lo soporta.
- Si falla la copia automática, la UI muestra un mensaje para copiar manualmente.

## Pruebas rápidas

- Genera un QR con `mi.alias.mp`, escanea con el celular y verifica que se abra la ruta `/t/mi.alias.mp` mostrando el botón de copiar.
- Prueba con un CBU largo para revisar que el texto se mantenga legible en la vista `/t/:valor`.
- Prueba el modo “QR interoperable” con un CBU/CVU de 22 dígitos y escanea desde la app de tu billetera; debería cargar el destinatario y pedir monto.
