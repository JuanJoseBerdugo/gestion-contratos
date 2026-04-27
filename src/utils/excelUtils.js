import * as XLSX from "xlsx";
import { normalizeDate, parseValorMensual } from "./formatting";
import { calcularPct, derivarFinancieros } from "./calculations";

export function exportarExcel(contratos) {
  const data = contratos.map((c) => {
    const pct = calcularPct(c.tipoIncremento, c.pctExtra1, c.pctExtra2);
    const val = parseValorMensual(c.valorMensual);
    const fin = derivarFinancieros(pct, val);
    return {
      "Nombre Contrato": c.nombreContrato,
      Zona: c.zona,
      "Dirección": c.direccion,
      OI: c.oi,
      CP: c.cp,
      SRV: c.srv,
      "Tipo Incremento": c.tipoIncremento,
      "% Incremento": pct != null ? `${pct.toFixed(2)}%` : "",
      "Valor Mensual Actual": val,
      "Valor Anual Actual": fin.valorAnualActual,
      "Incremento Mensual ($)": fin.incrementoMensual,
      "Incremento Anual ($)": fin.incrementoAnualPesos,
      "Nuevo Valor Mensual": fin.nuevoValorMensual,
      "Nuevo Valor Anual": fin.nuevoValorAnual,
      "Fecha Inicio": c.fechaInicio,
      "Fecha Fin": c.fechaFin,
      Alcance: c.alcance,
      Plataformas: (c.plataformas || []).join(", "),
      Comercial: c.nombreComercial,
    };
  });
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Contratos");
  XLSX.writeFile(wb, "contratos.xlsx");
}

export function importarExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const wb = XLSX.read(ev.target.result, { type: "binary" });
        const raw = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
        const contratos = raw.map((r) => ({
          id: crypto.randomUUID ? crypto.randomUUID() : Date.now() + Math.random(),
          nombreContrato: r["Nombre Contrato"] || "",
          zona: r["Zona"] || "",
          direccion: r["Dirección"] || r["Direccion"] || "",
          oi: r["OI"] || "",
          cp: r["CP"] || "",
          srv: r["SRV"] || "",
          tipoIncremento: r["Tipo Incremento"] || "",
          pctExtra1: "",
          pctExtra2: "",
          valorMensual: r["Valor Mensual Actual"] ? String(r["Valor Mensual Actual"]) : "",
          fechaInicio: normalizeDate(r["Fecha Inicio"]),
          fechaFin: normalizeDate(r["Fecha Fin"]),
          alcance: r["Alcance"] || "",
          plataformas: r["Plataformas"] ? String(r["Plataformas"]).split(", ") : [],
          nombreComercial: r["Comercial"] || "",
        }));
        resolve(contratos);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsBinaryString(file);
  });
}
