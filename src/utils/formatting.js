export function fmtCOP(n) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return "$" + Math.round(n).toLocaleString("es-CO");
}

export function parseValorMensual(raw) {
  if (typeof raw === "number") return raw;
  return parseFloat(String(raw).replace(/[^0-9.]/g, "")) || 0;
}

/** Normalize various date representations to "YYYY-MM-DD" or "" */
export function normalizeDate(val) {
  if (!val && val !== 0) return "";
  // Excel serial number (number)
  if (typeof val === "number") {
    // Excel epoch is Jan 1 1900, with leap-year bug (serial 60 doesn't exist)
    const excelEpoch = new Date(Date.UTC(1899, 11, 30));
    const d = new Date(excelEpoch.getTime() + val * 86400000);
    return d.toISOString().slice(0, 10);
  }
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  // Already a string – try to parse and reformat
  const parsed = new Date(val);
  if (!isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  return String(val);
}

/** Escape HTML entities for safe insertion into print window */
export function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
