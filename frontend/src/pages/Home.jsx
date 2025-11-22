import { useMemo, useState } from "react";
import QRCode from "qrcode";
import { copyToClipboard } from "../utils/clipboard.js";
import { buildEmvPayload } from "../utils/emvQr.js";

const MAX_PREVIEW_CHARS = 120;

const messageVariants = {
  error: "message message-error",
  success: "message message-success",
  info: "message",
};

function Home() {
  const [inputValue, setInputValue] = useState("");
  const [inputType, setInputType] = useState("alias");
  const [qrMode, setQrMode] = useState("web"); // "web" | "emv"
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrPayload, setQrPayload] = useState("");
  const [displayValue, setDisplayValue] = useState("");
  const [message, setMessage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const previewPayload = useMemo(() => {
    if (!qrPayload) return "";
    return qrPayload.length > MAX_PREVIEW_CHARS
      ? `${qrPayload.slice(0, MAX_PREVIEW_CHARS)}...`
      : qrPayload;
  }, [qrPayload]);

  const buildPayloadUrl = (value) => {
    const trimmed = value.trim();
    const baseUrl = window.location.origin;
    const url = new URL(`/t/${encodeURIComponent(trimmed)}`, baseUrl);
    url.searchParams.set("type", inputType);
    return url.toString();
  };

  const handleGenerateQr = async () => {
    if (!inputValue.trim()) {
      setMessage({ type: "error", text: "Ingresa un alias o CBU antes de continuar." });
      return;
    }

    setIsGenerating(true);
    setMessage(null);

    try {
      const payload =
        qrMode === "emv"
          ? buildEmvPayload({
              cbu: inputValue,
              merchantName: "TRANSFERENCIA",
              merchantCity: "AR",
            })
          : buildPayloadUrl(inputValue);
      const dataUrl = await QRCode.toDataURL(payload, {
        margin: 2,
        width: 320,
        color: {
          dark: "#0f172a",
          light: "#ffffff",
        },
      });

      setQrDataUrl(dataUrl);
      setQrPayload(payload);
      setDisplayValue(inputValue.trim());
      setMessage({
        type: "success",
        text:
          qrMode === "emv"
            ? "QR interoperable generado. Escanéalo desde tu billetera."
            : "QR generado. Escanéalo o compártelo.",
      });
    } catch (error) {
      console.error("QR generation failed", error);
      setMessage({
        type: "error",
        text: "No se pudo generar el QR. Intenta nuevamente.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyAlias = async () => {
    if (!displayValue) {
      setMessage({ type: "info", text: "Genera un QR primero para poder copiar." });
      return;
    }

    try {
      await copyToClipboard(displayValue);
      setMessage({ type: "success", text: "Alias/CBU copiado al portapapeles." });
    } catch (error) {
      setMessage({
        type: "error",
        text:
          "No se pudo copiar automáticamente. Copia manualmente el valor mostrado debajo del QR.",
      });
    }
  };

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Transferencias rápidas</p>
        <h1>Crea y comparte tu QR de alias/CBU</h1>
        <p className="subhead">
          Genera un QR que abre una vista con tu alias o CBU para que alguien más lo copie y
          pague desde Mercado Pago sin errores.
        </p>
      </header>

      <section className="card">
        <div className="form-grid">
          <label className="field">
            <span className="field-label">Tipo de dato</span>
            <select
              value={inputType}
              onChange={(e) => setInputType(e.target.value)}
              className="input"
            >
              <option value="alias">Alias</option>
              <option value="cbu">CBU</option>
            </select>
          </label>

          <label className="field">
            <span className="field-label">Modo de QR</span>
            <select
              value={qrMode}
              onChange={(e) => {
                setQrMode(e.target.value);
                setMessage(null);
              }}
              className="input"
            >
              <option value="web">QR web (abre página de copia)</option>
              <option value="emv">QR interoperable (Transferencias 3.0)</option>
            </select>
          </label>

          <label className="field wide">
            <span className="field-label">Alias o CBU</span>
            <input
              className="input"
              placeholder="mi.alias.mp o 0000000000000000000000"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleGenerateQr();
              }}
            />
          </label>

          <button className="primary-btn" onClick={handleGenerateQr} disabled={isGenerating}>
            {isGenerating ? "Generando..." : "Generar QR"}
          </button>
        </div>

        {message && (
          <div className={messageVariants[message.type] ?? messageVariants.info}>
            {message.text}
          </div>
        )}

        {qrDataUrl ? (
          <div className="qr-panel">
            <img src={qrDataUrl} alt={`QR para ${displayValue}`} className="qr-image" />
            <div className="qr-meta">
              <p className="value-label">Valor a compartir:</p>
              <p className="value">{displayValue}</p>
              <button className="ghost-btn" onClick={handleCopyAlias}>
                Copiar alias/CBU
              </button>
              <p className="hint">
                {qrMode === "emv"
                  ? "Escanéalo desde tu billetera (Mercado Pago, Ualá, MODO, banco) usando el lector de QR."
                  : "El QR contiene esta URL: "}
                {qrMode === "web" && (
                  <span className="payload" title={qrPayload}>
                    {previewPayload}
                  </span>
                )}
              </p>
            </div>
          </div>
        ) : (
          <div className="placeholder">
            <p>
              Genera tu QR y aparecerá aquí listo para escanear. Para mejor compatibilidad de pago,
              usa el modo “QR interoperable”.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

export default Home;
