const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

/**
 * Simple health check to verify the server is alive.
 */
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

/**
 * Returns a normalized payload for an alias/CBU value.
 * This keeps the contract flexible for future deep links.
 */
app.get("/api/transfer/:value", (req, res) => {
  const rawValue = req.params.value;
  const typeParam = req.query.type;
  const type =
    typeParam === "alias" || typeParam === "cbu" ? typeParam : "alias/cbu";

  if (!rawValue || !rawValue.trim()) {
    return res.status(400).json({ error: "El alias/CBU no puede estar vacío" });
  }

  const value = decodeURIComponent(rawValue.trim());

  res.json({
    type,
    value,
    message:
      "Utiliza este alias/CBU en tu app de Mercado Pago en la sección de transferencias.",
    deeplinkTemplate: null, // Placeholder for a futuro deep link if Mercado Pago publica un esquema
  });
});

app.listen(PORT, () => {
  console.log(`Backend escuchando en http://localhost:${PORT}`);
});
