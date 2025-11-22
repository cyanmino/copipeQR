/**
 * Copia texto al portapapeles usando la API nativa con un fallback.
 * Retorna un mensaje de éxito o lanza el error para que la UI lo maneje.
 */
export async function copyToClipboard(text) {
  if (!text) {
    throw new Error("No hay texto para copiar");
  }

  if (navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return "Copiado al portapapeles";
  }

  // Fallback para navegadores más antiguos.
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "absolute";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();

  const success = document.execCommand("copy");
  document.body.removeChild(textarea);

  if (!success) {
    throw new Error("No se pudo copiar automáticamente");
  }

  return "Copiado al portapapeles";
}
