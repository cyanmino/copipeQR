import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { copyToClipboard } from "../utils/clipboard.js";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

const messageVariants = {
  error: "message message-error",
  success: "message message-success",
  info: "message",
};

function TransferView() {
  const { value: encodedValue } = useParams();
  const [searchParams] = useSearchParams();
  const [payload, setPayload] = useState(() => ({
    value: encodedValue ? decodeURIComponent(encodedValue) : "",
    type: searchParams.get("type") || "alias/CBU",
    message:
      "Abre Mercado Pago, ve a 'Transferir dinero' y pega este alias/CBU en el campo correspondiente.",
  }));
  const [status, setStatus] = useState(null);

  const transferValue = useMemo(() => payload.value?.trim() ?? "", [payload.value]);

  useEffect(() => {
    if (!encodedValue) return;
    const controller = new AbortController();
    const typeParam = searchParams.get("type");

    const fetchData = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/transfer/${encodeURIComponent(encodedValue)}${
            typeParam ? `?type=${encodeURIComponent(typeParam)}` : ""
          }`,
          { signal: controller.signal }
        );

        if (!res.ok) return;
        const data = await res.json();
        setPayload((prev) => ({
          ...prev,
          ...data,
          type: data.type || prev.type,
          value: data.value || prev.value,
        }));
      } catch (error) {
        // Silenciar: no es crítico si el backend no responde mientras haya valor local.
        console.warn("No se pudo obtener datos desde el backend", error);
      }
    };

    fetchData();
    return () => controller.abort();
  }, [encodedValue, searchParams]);

  const handleCopy = async () => {
    if (!transferValue) {
      setStatus({ type: "error", text: "No hay valor para copiar." });
      return;
    }

    try {
      await copyToClipboard(transferValue);
      setStatus({ type: "success", text: "Copiado. Pega el valor en Mercado Pago." });
    } catch (_error) {
      setStatus({
        type: "error",
        text: "No se pudo copiar automáticamente. Copia manualmente el texto de arriba.",
      });
    }
  };

  if (!transferValue) {
    return (
      <main className="page">
        <section className="card">
          <p className="message message-error">
            QR inválido o sin datos. Vuelve a generar uno desde la página principal.
          </p>
          <Link to="/" className="ghost-btn">
            Ir a generar un QR
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="card">
        <p className="eyebrow">Datos escaneados</p>
        <h1>{payload.type ? `Tu ${payload.type}` : "Alias/CBU para transferir"}</h1>
        <p className="transfer-value" aria-label="Alias o CBU">
          {transferValue}
        </p>
        <button className="primary-btn" onClick={handleCopy}>
          Copiar alias/CBU
        </button>
        <p className="hint">
          {payload.message ||
            "Abre Mercado Pago, ve a 'Transferir dinero' y pega este alias/CBU en el campo correspondiente."}
        </p>
        {status && (
          <div className={messageVariants[status.type] ?? messageVariants.info}>
            {status.text}
          </div>
        )}
        <Link to="/" className="ghost-link">
          ¿Necesitas generar otro QR? Volver al inicio
        </Link>
      </section>
    </main>
  );
}

export default TransferView;
