import { IPC_VIGENTE, SMLV_VIGENTE } from "../constants";

/**
 * Returns the annual increment percentage given a type and optional weight params.
 * Fixed: distinguishes "" from 0 so that 0/100 SMLV split is valid.
 */
export function calcularPct(tipo, p1, p2) {
  const a = p1 !== "" && p1 !== null && p1 !== undefined ? parseFloat(p1) : null;
  const b = p2 !== "" && p2 !== null && p2 !== undefined ? parseFloat(p2) : null;

  if (tipo === "IPC") return IPC_VIGENTE;
  if (tipo === "SMLV") return SMLV_VIGENTE;
  if (tipo === "IPC + Porcentaje adicional") return IPC_VIGENTE + (isFinite(a) ? a : 0);
  if (tipo === "SMLV + Porcentaje adicional") return SMLV_VIGENTE + (isFinite(a) ? a : 0);
  if (tipo === "Combinado IPC + SMLV") {
    const wI = isFinite(a) ? a : 50;
    const wS = isFinite(b) ? b : 50;
    const total = wI + wS;
    if (total === 0) return (IPC_VIGENTE + SMLV_VIGENTE) / 2;
    return (IPC_VIGENTE * wI + SMLV_VIGENTE * wS) / total;
  }
  return null;
}

/** Compute all derived financial values from raw inputs. */
export function derivarFinancieros(pctAnual, valorMensualNum) {
  if (pctAnual == null || !valorMensualNum) {
    return {
      incrementoMensual: null,
      nuevoValorMensual: null,
      nuevoValorAnual: null,
      incrementoAnualPesos: null,
      valorAnualActual: valorMensualNum ? valorMensualNum * 12 : null,
    };
  }
  const incrementoMensual = valorMensualNum * (pctAnual / 100);
  const nuevoValorMensual = valorMensualNum + incrementoMensual;
  return {
    valorAnualActual: valorMensualNum * 12,
    incrementoMensual,
    nuevoValorMensual,
    nuevoValorAnual: nuevoValorMensual * 12,
    incrementoAnualPesos: incrementoMensual * 12,
  };
}

export function descripcionIncremento(tipo, p1, p2, pct) {
  if (!tipo) return "—";
  const r = pct != null ? ` = ${pct.toFixed(2)}%` : "";
  if (tipo === "IPC") return `IPC vigente ${IPC_VIGENTE}%${r}`;
  if (tipo === "SMLV") return `SMLV vigente ${SMLV_VIGENTE}%${r}`;
  if (tipo === "IPC + Porcentaje adicional") return `IPC (${IPC_VIGENTE}%) + ${p1 || 0}% adicional${r}`;
  if (tipo === "SMLV + Porcentaje adicional") return `SMLV (${SMLV_VIGENTE}%) + ${p1 || 0}% adicional${r}`;
  if (tipo === "Combinado IPC + SMLV") return `Ponderado IPC ${p1 !== "" ? p1 : 50}% / SMLV ${p2 !== "" ? p2 : 50}%${r}`;
  return tipo;
}
