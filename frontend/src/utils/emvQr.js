// Construcción mínima de un payload EMV (Transferencias 3.0) para CBU/CVU con CRC16.
// Nota: Este builder usa un GUI genérico y asume flujo de monto variable.
// A falta de specs públicas completas de cada PSP, esto es un payload base que
// suele ser aceptado por billeteras al escanear para transferencias.

const CURRENCY_ARS = "032";
const COUNTRY_AR = "AR";

const formatTlv = (id, value) => {
  const len = String(value.length).padStart(2, "0");
  return `${id}${len}${value}`;
};

// CRC16/CCITT-FALSE con polinomio 0x1021, init 0xFFFF.
const crc16 = (input) => {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc <<= 1;
      }
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
};

/**
 * Genera un payload EMV básico para CBU/CVU sin monto.
 * @param {Object} opts
 * @param {string} opts.cbu 22 dígitos del CBU/CVU destino.
 * @param {string} [opts.psp="MERCADOPAGOAR"] Identificador del PSP.
 * @param {string} [opts.merchantCity="CABA"]
 * @param {string} [opts.merchantName="TRANSFERENCIA"]
 */
export function buildEmvPayload({ cbu, psp = "MERCADOPAGOAR", merchantCity = "CABA", merchantName = "TRANSFERENCIA" }) {
  const cleanCbu = (cbu || "").replace(/\s+/g, "");
  if (!/^\d{22}$/.test(cleanCbu)) {
    throw new Error("El CBU/CVU debe tener 22 dígitos para el QR interoperable.");
  }

  // Tags obligatorios mínimos
  const payloadFormatIndicator = formatTlv("00", "01"); // EMV QR versión 1
  const pointOfInitiation = formatTlv("01", "12"); // 12 = QR estático (monto variable)

  // Merchant Account Information (Tag 26) con GUI del PSP y cuenta destino
  const mai = formatTlv("00", psp) + formatTlv("01", cleanCbu);
  const merchantAccountInfo = formatTlv("26", mai);

  const merchantCategoryCode = formatTlv("52", "0000");
  const transactionCurrency = formatTlv("53", CURRENCY_ARS);
  const countryCode = formatTlv("58", COUNTRY_AR);
  const merchantNameTag = formatTlv("59", merchantName);
  const merchantCityTag = formatTlv("60", merchantCity);

  const base = [
    payloadFormatIndicator,
    pointOfInitiation,
    merchantAccountInfo,
    merchantCategoryCode,
    transactionCurrency,
    countryCode,
    merchantNameTag,
    merchantCityTag,
  ].join("");

  // Agregar ID de checksum (63) sin valor para calcular CRC
  const toCrc = `${base}6304`;
  const crc = crc16(toCrc);

  return `${toCrc}${crc}`;
}
