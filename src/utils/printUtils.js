import { fmtCOP, parseValorMensual, escapeHtml } from "./formatting";
import { calcularPct, derivarFinancieros } from "./calculations";

export function imprimirContrato(c) {
  const val = parseValorMensual(c.valorMensual);
  const pct = calcularPct(c.tipoIncremento, c.pctExtra1, c.pctExtra2);
  const fin = derivarFinancieros(pct, val);

  const name = escapeHtml(c.nombreContrato);
  const tipoInc = escapeHtml(c.tipoIncremento);

  const v = window.open("", "_blank");
  if (!v) return;

  v.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>${name}</title>
  <style>
    body{font-family:'Georgia',serif;padding:40px;color:#1a1a2e;max-width:900px;margin:auto;}
    h1{color:#16213e;border-bottom:3px solid #0f3460;padding-bottom:10px;font-size:22px;}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:18px 0;}
    .campo{background:#f8f9fa;padding:12px;border-left:3px solid #0f3460;}
    .lbl{font-size:10px;color:#666;text-transform:uppercase;letter-spacing:1px;}
    .val{font-size:14px;font-weight:bold;margin-top:3px;}
    .inc-box{background:#e8f5e9;border:2px solid #2e7d32;padding:18px;margin:18px 0;border-radius:6px;}
    .inc-title{font-size:13px;color:#1b5e20;font-weight:bold;margin-bottom:14px;letter-spacing:1px;}
    .inc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;}
    .inc-item{background:white;padding:10px;border-radius:4px;text-align:center;}
    .inc-num{font-size:18px;font-weight:bold;color:#1b5e20;}
    .inc-sub{font-size:10px;color:#666;margin-top:3px;}
    .pct-badge{background:#1b5e20;color:white;padding:4px 14px;border-radius:20px;font-size:14px;font-weight:bold;display:inline-block;margin-bottom:10px;}
    .plats{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}
    .plat{background:#0f3460;color:white;padding:3px 10px;font-size:12px;border-radius:20px;}
    .alcance{background:#f8f9fa;padding:14px;border-left:3px solid #0f3460;margin:14px 0;}
    .footer{margin-top:40px;border-top:1px solid #ccc;padding-top:14px;font-size:11px;color:#888;}
  </style></head><body>
  <h1>📋 ${name}</h1>
  ${pct != null && val ? `
  <div class="inc-box">
    <div class="inc-title">📈 INCREMENTO ANUAL CALCULADO</div>
    <div class="pct-badge">${pct.toFixed(2)}% — ${tipoInc}</div>
    <div class="inc-grid">
      <div class="inc-item"><div class="lbl">Valor Mensual Actual</div><div class="inc-num">${fmtCOP(val)}</div></div>
      <div class="inc-item"><div class="lbl">Incremento Mensual</div><div class="inc-num" style="color:#e65100;">${fmtCOP(fin.incrementoMensual)}</div></div>
      <div class="inc-item"><div class="lbl">Nuevo Valor Mensual</div><div class="inc-num">${fmtCOP(fin.nuevoValorMensual)}</div></div>
      <div class="inc-item"><div class="lbl">Valor Anual Actual</div><div class="inc-num">${fmtCOP(fin.valorAnualActual)}</div></div>
      <div class="inc-item"><div class="lbl">Incremento Anual ($)</div><div class="inc-num" style="color:#e65100;">${fmtCOP(fin.incrementoAnualPesos)}</div></div>
      <div class="inc-item"><div class="lbl">Nuevo Valor Anual</div><div class="inc-num">${fmtCOP(fin.nuevoValorAnual)}</div></div>
    </div>
  </div>` : ""}
  <div class="grid">
    <div class="campo"><div class="lbl">Zona</div><div class="val">${escapeHtml(c.zona) || "—"}</div></div>
    <div class="campo"><div class="lbl">Dirección</div><div class="val">${escapeHtml(c.direccion) || "—"}</div></div>
    <div class="campo"><div class="lbl">OI</div><div class="val">${escapeHtml(c.oi) || "—"}</div></div>
    <div class="campo"><div class="lbl">CP</div><div class="val">${escapeHtml(c.cp) || "—"}</div></div>
    <div class="campo"><div class="lbl">SRV</div><div class="val">${escapeHtml(c.srv) || "—"}</div></div>
    <div class="campo"><div class="lbl">Fecha Inicio</div><div class="val">${escapeHtml(c.fechaInicio) || "—"}</div></div>
    <div class="campo"><div class="lbl">Fecha Fin</div><div class="val">${escapeHtml(c.fechaFin) || "—"}</div></div>
    <div class="campo"><div class="lbl">Comercial</div><div class="val">${escapeHtml(c.nombreComercial) || "—"}</div></div>
  </div>
  <div class="alcance"><div class="lbl">Alcance</div><div style="margin-top:8px;line-height:1.6;">${escapeHtml(c.alcance) || "—"}</div></div>
  <div class="lbl" style="margin-top:14px;">Plataformas</div>
  <div class="plats">${(c.plataformas || []).map((p) => `<span class="plat">${escapeHtml(p)}</span>`).join("") || "—"}</div>
  <div class="footer">Generado el ${new Date().toLocaleDateString("es-CO")} · Sistema de Gestión de Contratos</div>
  </body></html>`);
  v.document.close();
  v.print();
}
