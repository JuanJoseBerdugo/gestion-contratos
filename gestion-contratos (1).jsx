import { useState, useMemo } from "react";
import * as XLSX from "xlsx";

const PLATAFORMAS = [
  "Bases de datos", "Almacenamiento", "Virtualización", "Backups",
  "Aplicaciones", "Monitoreo", "Redes y Telecomunicaciones",
  "Microsoft", "Linux", "Capa Media", "Office 365"
];

const ZONAS = ["Norte", "Sur", "Oriente", "Occidente", "Centro", "Nacional", "Antioquia"];

const TIPOS_INCREMENTO = [
  "IPC",
  "SMLV",
  "IPC + Porcentaje adicional",
  "SMLV + Porcentaje adicional",
  "Combinado IPC + SMLV"
];

const IPC_VIGENTE = 5.20;
const SMLV_VIGENTE = 9.33;

function calcularPct(tipo, p1, p2) {
  const a = parseFloat(p1) || 0;
  const b = parseFloat(p2) || 0;
  if (tipo === "IPC") return IPC_VIGENTE;
  if (tipo === "SMLV") return SMLV_VIGENTE;
  if (tipo === "IPC + Porcentaje adicional") return IPC_VIGENTE + a;
  if (tipo === "SMLV + Porcentaje adicional") return SMLV_VIGENTE + a;
  if (tipo === "Combinado IPC + SMLV") {
    const wI = a || 50; const wS = b || 50;
    return ((IPC_VIGENTE * wI) + (SMLV_VIGENTE * wS)) / (wI + wS);
  }
  return null;
}

function fmtCOP(n) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return "$" + Math.round(n).toLocaleString("es-CO");
}

function descripcion(tipo, p1, p2, pct) {
  if (!tipo) return "—";
  const r = pct != null ? ` = ${pct.toFixed(2)}%` : "";
  if (tipo === "IPC") return `IPC vigente ${IPC_VIGENTE}%${r}`;
  if (tipo === "SMLV") return `SMLV vigente ${SMLV_VIGENTE}%${r}`;
  if (tipo === "IPC + Porcentaje adicional") return `IPC (${IPC_VIGENTE}%) + ${p1||0}% adicional${r}`;
  if (tipo === "SMLV + Porcentaje adicional") return `SMLV (${SMLV_VIGENTE}%) + ${p1||0}% adicional${r}`;
  if (tipo === "Combinado IPC + SMLV") return `Ponderado IPC ${p1||50}% / SMLV ${p2||50}%${r}`;
  return tipo;
}

const emptyForm = {
  nombreContrato: "", zona: "", direccion: "", oi: "", cp: "", srv: "",
  tipoIncremento: "", pctExtra1: "", pctExtra2: "",
  valorMensual: "",
  fechaInicio: "", fechaFin: "",
  alcance: "", plataformas: [], nombreComercial: ""
};

export default function GestionContratos() {
  const [contratos, setContratos] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [vista, setVista] = useState("lista");
  const [detalle, setDetalle] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [toast, setToast] = useState(null);
  const [filtroZona, setFiltroZona] = useState("");
  const [fileKey, setFileKey] = useState(0);

  const showToast = (msg, tipo = "ok") => { setToast({ msg, tipo }); setTimeout(() => setToast(null), 2800); };
  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const togglePlat = (p) => setForm(f => ({ ...f, plataformas: f.plataformas.includes(p) ? f.plataformas.filter(x => x !== p) : [...f.plataformas, p] }));

  // Cálculos en tiempo real
  const pctAnual = useMemo(() => calcularPct(form.tipoIncremento, form.pctExtra1, form.pctExtra2), [form.tipoIncremento, form.pctExtra1, form.pctExtra2]);
  const valorMensualNum = useMemo(() => parseFloat(String(form.valorMensual).replace(/[^0-9.]/g, "")) || 0, [form.valorMensual]);
  const valorAnualActual = useMemo(() => valorMensualNum * 12, [valorMensualNum]);
  const incrementoMensual = useMemo(() => pctAnual != null ? valorMensualNum * (pctAnual / 100) : null, [pctAnual, valorMensualNum]);
  const nuevoValorMensual = useMemo(() => incrementoMensual != null ? valorMensualNum + incrementoMensual : null, [valorMensualNum, incrementoMensual]);
  const nuevoValorAnual = useMemo(() => nuevoValorMensual != null ? nuevoValorMensual * 12 : null, [nuevoValorMensual]);
  const incrementoAnualPesos = useMemo(() => incrementoMensual != null ? incrementoMensual * 12 : null, [incrementoMensual]);

  const handleGuardar = () => {
    if (!form.nombreContrato || !form.nombreComercial || !form.fechaInicio) {
      showToast("Nombre, comercial y fecha inicio son obligatorios.", "error");
      return;
    }
    const entry = {
      ...form,
      pctAnual,
      valorMensualNum,
      valorAnualActual,
      incrementoMensual,
      nuevoValorMensual,
      nuevoValorAnual,
      incrementoAnualPesos,
      id: editId || Date.now()
    };
    if (editId !== null) {
      setContratos(cs => cs.map(c => c.id === editId ? entry : c));
      showToast("Contrato actualizado.");
    } else {
      setContratos(cs => [...cs, entry]);
      showToast("Contrato registrado.");
    }
    setForm(emptyForm); setEditId(null); setVista("lista");
  };

  const handleEditar = (c) => { setForm({ ...c }); setEditId(c.id); setVista("form"); };
  const handleEliminar = (id) => { setContratos(cs => cs.filter(c => c.id !== id)); showToast("Eliminado.", "error"); };
  const handleDetalle = (c) => { setDetalle(c); setVista("detalle"); };

  const exportarExcel = () => {
    const data = contratos.map(c => ({
      "Nombre Contrato": c.nombreContrato, "Zona": c.zona,
      "Dirección": c.direccion, "OI": c.oi, "CP": c.cp, "SRV": c.srv,
      "Tipo Incremento": c.tipoIncremento, "% Incremento": c.pctAnual ? `${c.pctAnual.toFixed(2)}%` : "",
      "Valor Mensual Actual": c.valorMensualNum, "Valor Anual Actual": c.valorAnualActual,
      "Incremento Mensual ($)": c.incrementoMensual, "Incremento Anual ($)": c.incrementoAnualPesos,
      "Nuevo Valor Mensual": c.nuevoValorMensual, "Nuevo Valor Anual": c.nuevoValorAnual,
      "Fecha Inicio": c.fechaInicio, "Fecha Fin": c.fechaFin,
      "Alcance": c.alcance, "Plataformas": (c.plataformas || []).join(", "),
      "Comercial": c.nombreComercial,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Contratos");
    XLSX.writeFile(wb, "contratos.xlsx");
    showToast("Excel exportado.");
  };

  const importarExcel = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const wb = XLSX.read(ev.target.result, { type: "binary" });
      const data = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      const imp = data.map((r, i) => ({
        id: Date.now() + i,
        nombreContrato: r["Nombre Contrato"] || "", zona: r["Zona"] || "",
        direccion: r["Dirección"] || "", oi: r["OI"] || "", cp: r["CP"] || "", srv: r["SRV"] || "",
        tipoIncremento: r["Tipo Incremento"] || "", pctExtra1: "", pctExtra2: "",
        pctAnual: parseFloat(r["% Incremento"]) || null,
        valorMensual: r["Valor Mensual Actual"] || "", valorMensualNum: parseFloat(r["Valor Mensual Actual"]) || 0,
        valorAnualActual: parseFloat(r["Valor Anual Actual"]) || null,
        incrementoMensual: parseFloat(r["Incremento Mensual ($)"]) || null,
        incrementoAnualPesos: parseFloat(r["Incremento Anual ($)"]) || null,
        nuevoValorMensual: parseFloat(r["Nuevo Valor Mensual"]) || null,
        nuevoValorAnual: parseFloat(r["Nuevo Valor Anual"]) || null,
        fechaInicio: r["Fecha Inicio"] || "", fechaFin: r["Fecha Fin"] || "",
        alcance: r["Alcance"] || "",
        plataformas: r["Plataformas"] ? r["Plataformas"].split(", ") : [],
        nombreComercial: r["Comercial"] || "",
      }));
      setContratos(cs => [...cs, ...imp]);
      showToast(`${imp.length} contratos importados.`);
    };
    reader.readAsBinaryString(file);
    setFileKey(k => k + 1);
  };

  const imprimirContrato = (c) => {
    const v = window.open("", "_blank");
    v.document.write(`<html><head><title>${c.nombreContrato}</title>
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
    <h1>📋 ${c.nombreContrato}</h1>
    ${c.pctAnual != null && c.valorMensualNum ? `
    <div class="inc-box">
      <div class="inc-title">📈 INCREMENTO ANUAL CALCULADO</div>
      <div class="pct-badge">${c.pctAnual.toFixed(2)}% — ${c.tipoIncremento}</div>
      <div class="inc-grid">
        <div class="inc-item"><div class="lbl">Valor Mensual Actual</div><div class="inc-num">${fmtCOP(c.valorMensualNum)}</div></div>
        <div class="inc-item"><div class="lbl">Incremento Mensual</div><div class="inc-num" style="color:#e65100;">${fmtCOP(c.incrementoMensual)}</div></div>
        <div class="inc-item"><div class="lbl">Nuevo Valor Mensual</div><div class="inc-num">${fmtCOP(c.nuevoValorMensual)}</div></div>
        <div class="inc-item"><div class="lbl">Valor Anual Actual</div><div class="inc-num">${fmtCOP(c.valorAnualActual)}</div></div>
        <div class="inc-item"><div class="lbl">Incremento Anual ($)</div><div class="inc-num" style="color:#e65100;">${fmtCOP(c.incrementoAnualPesos)}</div></div>
        <div class="inc-item"><div class="lbl">Nuevo Valor Anual</div><div class="inc-num">${fmtCOP(c.nuevoValorAnual)}</div></div>
      </div>
    </div>` : ""}
    <div class="grid">
      <div class="campo"><div class="lbl">Zona</div><div class="val">${c.zona||"—"}</div></div>
      <div class="campo"><div class="lbl">Dirección</div><div class="val">${c.direccion||"—"}</div></div>
      <div class="campo"><div class="lbl">OI</div><div class="val">${c.oi||"—"}</div></div>
      <div class="campo"><div class="lbl">CP</div><div class="val">${c.cp||"—"}</div></div>
      <div class="campo"><div class="lbl">SRV</div><div class="val">${c.srv||"—"}</div></div>
      <div class="campo"><div class="lbl">Fecha Inicio</div><div class="val">${c.fechaInicio||"—"}</div></div>
      <div class="campo"><div class="lbl">Fecha Fin</div><div class="val">${c.fechaFin||"—"}</div></div>
      <div class="campo"><div class="lbl">Comercial</div><div class="val">${c.nombreComercial||"—"}</div></div>
    </div>
    <div class="alcance"><div class="lbl">Alcance</div><div style="margin-top:8px;line-height:1.6;">${c.alcance||"—"}</div></div>
    <div class="lbl" style="margin-top:14px;">Plataformas</div>
    <div class="plats">${(c.plataformas||[]).map(p=>`<span class="plat">${p}</span>`).join("")||"—"}</div>
    <div class="footer">Generado el ${new Date().toLocaleDateString("es-CO")} · Sistema de Gestión de Contratos</div>
    </body></html>`);
    v.document.close(); v.print();
  };

  const filtrados = useMemo(() => contratos.filter(c => {
    const q = busqueda.toLowerCase();
    const mb = !q || c.nombreContrato.toLowerCase().includes(q) || c.nombreComercial.toLowerCase().includes(q) || c.zona.toLowerCase().includes(q) || c.oi.toLowerCase().includes(q);
    return mb && (!filtroZona || c.zona === filtroZona);
  }), [contratos, busqueda, filtroZona]);

  const stats = useMemo(() => {
    const hoy = new Date();
    const pv = contratos.filter(c => { if (!c.fechaFin) return false; const d = (new Date(c.fechaFin) - hoy) / 86400000; return d >= 0 && d <= 30; }).length;
    const totalMensual = contratos.reduce((a, c) => a + (c.valorMensualNum || 0), 0);
    return { total: contratos.length, proxVencer: pv, totalMensual };
  }, [contratos]);

  const S = {
    app: { minHeight: "100vh", background: "#080c14", fontFamily: "'Courier New', monospace", color: "#c9d1d9" },
    hdr: { background: "linear-gradient(90deg,#0d1b2a,#1b2838)", borderBottom: "1px solid #30363d", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
    btn: (color = "#58a6ff") => ({ background: "transparent", color, border: `1px solid ${color}`, padding: "7px 14px", fontFamily: "inherit", fontSize: 11, cursor: "pointer", letterSpacing: 1, fontWeight: 700 }),
    solid: (color = "#58a6ff") => ({ background: color, color: "#080c14", border: "none", padding: "8px 16px", fontFamily: "inherit", fontSize: 11, cursor: "pointer", letterSpacing: 1, fontWeight: 700 }),
    lbl: { fontSize: 9, color: "#484f58", letterSpacing: 2, marginBottom: 3, display: "block" },
    inp: { width: "100%", background: "#161b22", border: "1px solid #30363d", color: "#c9d1d9", padding: "8px 10px", fontFamily: "inherit", fontSize: 12, outline: "none", boxSizing: "border-box" },
    tag: (a) => ({ padding: "4px 10px", fontSize: 11, cursor: "pointer", border: `1px solid ${a ? "#58a6ff" : "#30363d"}`, background: a ? "#1f3a5f" : "transparent", color: a ? "#58a6ff" : "#484f58", margin: "3px", display: "inline-block" }),
    card: (color = "#21262d") => ({ background: "#0d1117", border: `1px solid ${color}`, padding: "12px 14px" }),
  };

  const needsPct1 = ["IPC + Porcentaje adicional", "SMLV + Porcentaje adicional", "Combinado IPC + SMLV"].includes(form.tipoIncremento);
  const needsPct2 = form.tipoIncremento === "Combinado IPC + SMLV";
  const showCalc = form.tipoIncremento && pctAnual != null && valorMensualNum > 0;

  return (
    <div style={S.app}>
      {toast && <div style={{ position: "fixed", top: 16, right: 16, zIndex: 999, background: toast.tipo === "error" ? "#1f0a0a" : "#0a1f0f", border: `1px solid ${toast.tipo === "error" ? "#f85149" : "#3fb950"}`, color: toast.tipo === "error" ? "#f85149" : "#3fb950", padding: "10px 18px", fontSize: 12, fontFamily: "inherit", letterSpacing: 1 }}>{toast.tipo === "error" ? "✕ " : "✓ "}{toast.msg}</div>}

      <div style={S.hdr}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#58a6ff", letterSpacing: 2 }}>◈ GESTIÓN DE CONTRATOS</div>
          <div style={{ fontSize: 10, color: "#484f58", letterSpacing: 3, marginTop: 2 }}>SISTEMA DE ADMINISTRACIÓN · v3.0</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button style={S.solid()} onClick={() => { setForm(emptyForm); setEditId(null); setVista("form"); }}>+ NUEVO</button>
          <button style={S.btn("#3fb950")} onClick={exportarExcel}>↓ EXCEL</button>
          <label style={{ ...S.btn("#484f58"), display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
            ↑ IMPORTAR <input key={fileKey} type="file" accept=".xlsx,.xls" style={{ display: "none" }} onChange={importarExcel} />
          </label>
        </div>
      </div>

      <div style={{ padding: "20px 24px" }}>
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
          {[
            { l: "CONTRATOS", v: stats.total, c: "#58a6ff" },
            { l: "POR VENCER (30d)", v: stats.proxVencer, c: "#f0883e" },
            { l: "VALOR MENSUAL TOTAL", v: fmtCOP(stats.totalMensual), c: "#3fb950" },
            { l: "VALOR ANUAL TOTAL", v: fmtCOP(stats.totalMensual * 12), c: "#bc8cff" },
          ].map(x => (
            <div key={x.l} style={S.card()}>
              <div style={{ fontSize: 9, color: "#484f58", letterSpacing: 2 }}>{x.l}</div>
              <div style={{ fontSize: typeof x.v === "string" && x.v.length > 8 ? 16 : 26, fontWeight: 700, color: x.c, marginTop: 4 }}>{x.v}</div>
            </div>
          ))}
        </div>

        {/* FORM */}
        {vista === "form" && (
          <div style={{ background: "#0d1117", border: "1px solid #58a6ff", padding: 20, marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: "#58a6ff", letterSpacing: 2, marginBottom: 16 }}>{editId ? "✎ EDITAR CONTRATO" : "+ NUEVO CONTRATO"}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { l: "NOMBRE CONTRATO *", n: "nombreContrato" },
                { l: "NOMBRE COMERCIAL *", n: "nombreComercial" },
                { l: "OI", n: "oi" }, { l: "CP", n: "cp" }, { l: "SRV", n: "srv" },
              ].map(f => (
                <div key={f.n}><label style={S.lbl}>{f.l}</label><input name={f.n} value={form[f.n]} onChange={handleChange} style={S.inp} /></div>
              ))}

              {/* VALOR MENSUAL */}
              <div style={{ gridColumn: "1/-1" }}>
                <div style={{ background: "#0a1a2a", border: "1px solid #1e4a7a", padding: 14 }}>
                  <div style={{ fontSize: 10, color: "#58a6ff", letterSpacing: 2, marginBottom: 10 }}>💰 VALOR DEL CONTRATO</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                    <div>
                      <label style={S.lbl}>VALOR MENSUAL (COP) *</label>
                      <input name="valorMensual" type="number" min="0" value={form.valorMensual}
                        onChange={handleChange} placeholder="Ej: 5000000" style={S.inp} />
                    </div>
                    <div style={{ background: "#161b22", padding: "8px 12px", borderLeft: "2px solid #30363d" }}>
                      <div style={{ fontSize: 9, color: "#484f58", letterSpacing: 2 }}>VALOR ANUAL ACTUAL</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: "#58a6ff", marginTop: 4 }}>{fmtCOP(valorAnualActual)}</div>
                    </div>
                    <div style={{ background: "#161b22", padding: "8px 12px", borderLeft: "2px solid #30363d" }}>
                      <div style={{ fontSize: 9, color: "#484f58", letterSpacing: 2 }}>VALOR MENSUAL</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: "#58a6ff", marginTop: 4 }}>{fmtCOP(valorMensualNum)}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* VARIABLE INCREMENTO */}
              <div style={{ gridColumn: "1/-1" }}>
                <div style={{ background: "#0a1628", border: "1px solid #1f3a5f", padding: 14 }}>
                  <div style={{ fontSize: 10, color: "#58a6ff", letterSpacing: 2, marginBottom: 10 }}>⬡ VARIABLE DE INCREMENTO</div>
                  <div style={{ display: "grid", gridTemplateColumns: needsPct2 ? "2fr 1fr 1fr" : needsPct1 ? "2fr 1fr" : "1fr", gap: 10, marginBottom: 12 }}>
                    <div>
                      <label style={S.lbl}>TIPO DE INCREMENTO</label>
                      <select name="tipoIncremento" value={form.tipoIncremento} onChange={handleChange} style={S.inp}>
                        <option value="">Seleccionar tipo...</option>
                        {TIPOS_INCREMENTO.map(t => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    {needsPct1 && (
                      <div>
                        <label style={S.lbl}>{needsPct2 ? "PESO IPC (%)" : "% ADICIONAL"}</label>
                        <input name="pctExtra1" type="number" min="0" max="100" step="0.1"
                          value={form.pctExtra1} onChange={handleChange}
                          placeholder={needsPct2 ? "50" : "0"} style={S.inp} />
                      </div>
                    )}
                    {needsPct2 && (
                      <div>
                        <label style={S.lbl}>PESO SMLV (%)</label>
                        <input name="pctExtra2" type="number" min="0" max="100" step="0.1"
                          value={form.pctExtra2} onChange={handleChange} placeholder="50" style={S.inp} />
                      </div>
                    )}
                  </div>

                  {/* Resultado calculado */}
                  {showCalc && (
                    <div style={{ background: "#051a0a", border: "1px solid #3fb950", padding: 14 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                        <div>
                          <div style={{ fontSize: 9, color: "#3fb950", letterSpacing: 2 }}>% INCREMENTO ANUAL</div>
                          <div style={{ fontSize: 32, fontWeight: 700, color: "#3fb950" }}>{pctAnual.toFixed(2)}%</div>
                        </div>
                        <div style={{ fontSize: 11, color: "#484f58", borderLeft: "1px solid #21262d", paddingLeft: 12 }}>
                          <div>IPC 2025: <span style={{ color: "#58a6ff" }}>{IPC_VIGENTE}%</span></div>
                          <div>SMLV 2025: <span style={{ color: "#bc8cff" }}>{SMLV_VIGENTE}%</span></div>
                          <div style={{ color: "#3fb950", marginTop: 4 }}>{descripcion(form.tipoIncremento, form.pctExtra1, form.pctExtra2, pctAnual)}</div>
                        </div>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
                        {[
                          { l: "INCREMENTO MENSUAL", v: fmtCOP(incrementoMensual), c: "#f0883e" },
                          { l: "INCREMENTO ANUAL ($)", v: fmtCOP(incrementoAnualPesos), c: "#f0883e" },
                          { l: "NUEVO VALOR MENSUAL", v: fmtCOP(nuevoValorMensual), c: "#3fb950" },
                          { l: "VALOR ANUAL ACTUAL", v: fmtCOP(valorAnualActual), c: "#58a6ff" },
                          { l: "NUEVO VALOR ANUAL", v: fmtCOP(nuevoValorAnual), c: "#3fb950" },
                          { l: "DIFERENCIA ANUAL", v: fmtCOP(incrementoAnualPesos), c: "#f0883e" },
                        ].map(x => (
                          <div key={x.l} style={{ background: "#0d1117", padding: "8px 10px", borderLeft: `2px solid ${x.c}` }}>
                            <div style={{ fontSize: 9, color: "#484f58", letterSpacing: 1 }}>{x.l}</div>
                            <div style={{ fontSize: 14, fontWeight: 700, color: x.c, marginTop: 3 }}>{x.v}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {form.tipoIncremento && pctAnual != null && valorMensualNum === 0 && (
                    <div style={{ background: "#1a1000", border: "1px solid #f0883e", padding: "8px 12px", marginTop: 8, fontSize: 11, color: "#f0883e" }}>
                      ⚠ Ingresa el valor mensual del contrato para calcular el incremento en pesos.
                    </div>
                  )}
                </div>
              </div>

              <div><label style={S.lbl}>FECHA INICIO *</label><input name="fechaInicio" type="date" value={form.fechaInicio} onChange={handleChange} style={S.inp} /></div>
              <div><label style={S.lbl}>FECHA FIN</label><input name="fechaFin" type="date" value={form.fechaFin} onChange={handleChange} style={S.inp} /></div>
              <div>
                <label style={S.lbl}>ZONA</label>
                <select name="zona" value={form.zona} onChange={handleChange} style={S.inp}>
                  <option value="">Seleccionar...</option>
                  {ZONAS.map(z => <option key={z}>{z}</option>)}
                </select>
              </div>
              <div><label style={S.lbl}>DIRECCIÓN CLIENTE</label><input name="direccion" value={form.direccion} onChange={handleChange} style={S.inp} /></div>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={S.lbl}>ALCANCE DEL CONTRATO</label>
                <textarea name="alcance" value={form.alcance} onChange={handleChange} rows={3} style={{ ...S.inp, resize: "vertical" }} />
              </div>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={S.lbl}>PLATAFORMAS</label>
                <div style={{ marginTop: 6 }}>{PLATAFORMAS.map(p => <span key={p} style={S.tag(form.plataformas.includes(p))} onClick={() => togglePlat(p)}>{p}</span>)}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button style={S.solid()} onClick={handleGuardar}>{editId ? "ACTUALIZAR" : "GUARDAR"}</button>
              <button style={S.btn("#484f58")} onClick={() => { setVista("lista"); setEditId(null); setForm(emptyForm); }}>CANCELAR</button>
            </div>
          </div>
        )}

        {/* DETALLE */}
        {vista === "detalle" && detalle && (
          <div style={{ background: "#0d1117", border: "1px solid #30363d", padding: 24, marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 16, color: "#58a6ff", fontWeight: 700 }}>◈ {detalle.nombreContrato}</div>
              <div style={{ display: "flex", gap: 6 }}>
                <button style={S.btn("#f0883e")} onClick={() => imprimirContrato(detalle)}>🖨 IMPRIMIR</button>
                <button style={S.btn("#3fb950")} onClick={() => handleEditar(detalle)}>✎ EDITAR</button>
                <button style={S.btn("#484f58")} onClick={() => setVista("lista")}>← VOLVER</button>
              </div>
            </div>

            {/* Panel de valores e incremento */}
            {detalle.valorMensualNum > 0 && (
              <div style={{ marginBottom: 16 }}>
                {/* Valores actuales */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 10 }}>
                  <div style={{ background: "#0a1a2a", border: "1px solid #1e4a7a", padding: "12px 14px" }}>
                    <div style={{ fontSize: 9, color: "#484f58", letterSpacing: 2 }}>VALOR MENSUAL ACTUAL</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: "#58a6ff", marginTop: 4 }}>{fmtCOP(detalle.valorMensualNum)}</div>
                  </div>
                  <div style={{ background: "#0a1a2a", border: "1px solid #1e4a7a", padding: "12px 14px" }}>
                    <div style={{ fontSize: 9, color: "#484f58", letterSpacing: 2 }}>VALOR ANUAL ACTUAL</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: "#58a6ff", marginTop: 4 }}>{fmtCOP(detalle.valorAnualActual)}</div>
                  </div>
                  <div style={{ background: "#0a1628", border: "1px solid #1f3a5f", padding: "12px 14px" }}>
                    <div style={{ fontSize: 9, color: "#484f58", letterSpacing: 2 }}>TIPO INCREMENTO</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#c9d1d9", marginTop: 4 }}>{detalle.tipoIncremento || "—"}</div>
                    {detalle.pctAnual != null && <div style={{ fontSize: 20, fontWeight: 700, color: "#3fb950" }}>{detalle.pctAnual.toFixed(2)}%</div>}
                  </div>
                </div>

                {/* Incremento calculado */}
                {detalle.pctAnual != null && (
                  <div style={{ background: "#051a0a", border: "1px solid #3fb950", padding: 14 }}>
                    <div style={{ fontSize: 10, color: "#3fb950", letterSpacing: 2, marginBottom: 10 }}>📈 INCREMENTO ANUAL CALCULADO</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
                      {[
                        { l: "INCREMENTO MENSUAL", v: fmtCOP(detalle.incrementoMensual), c: "#f0883e" },
                        { l: "INCREMENTO ANUAL ($)", v: fmtCOP(detalle.incrementoAnualPesos), c: "#f0883e" },
                        { l: "NUEVO VALOR MENSUAL", v: fmtCOP(detalle.nuevoValorMensual), c: "#3fb950" },
                        { l: "VALOR ANUAL ACTUAL", v: fmtCOP(detalle.valorAnualActual), c: "#58a6ff" },
                        { l: "NUEVO VALOR ANUAL", v: fmtCOP(detalle.nuevoValorAnual), c: "#3fb950" },
                        { l: "DIFERENCIA ANUAL", v: fmtCOP(detalle.incrementoAnualPesos), c: "#f0883e" },
                      ].map(x => (
                        <div key={x.l} style={{ background: "#0d1117", padding: "10px 12px", borderLeft: `3px solid ${x.c}` }}>
                          <div style={{ fontSize: 9, color: "#484f58", letterSpacing: 1 }}>{x.l}</div>
                          <div style={{ fontSize: 16, fontWeight: 700, color: x.c, marginTop: 4 }}>{x.v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginTop: 12 }}>
              {[
                { l: "ZONA", v: detalle.zona }, { l: "DIRECCIÓN", v: detalle.direccion },
                { l: "OI", v: detalle.oi }, { l: "CP", v: detalle.cp }, { l: "SRV", v: detalle.srv },
                { l: "FECHA INICIO", v: detalle.fechaInicio }, { l: "FECHA FIN", v: detalle.fechaFin },
                { l: "COMERCIAL", v: detalle.nombreComercial },
              ].map(f => (
                <div key={f.l} style={{ background: "#161b22", padding: "10px 12px", borderLeft: "2px solid #21262d" }}>
                  <div style={{ fontSize: 9, color: "#484f58", letterSpacing: 2 }}>{f.l}</div>
                  <div style={{ fontSize: 13, color: "#c9d1d9", marginTop: 4, fontWeight: 600 }}>{f.v || "—"}</div>
                </div>
              ))}
            </div>
            <div style={{ background: "#161b22", padding: "12px 14px", borderLeft: "2px solid #21262d", marginTop: 12 }}>
              <div style={{ fontSize: 9, color: "#484f58", letterSpacing: 2 }}>ALCANCE</div>
              <div style={{ fontSize: 13, color: "#c9d1d9", marginTop: 6, lineHeight: 1.6 }}>{detalle.alcance || "—"}</div>
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 9, color: "#484f58", letterSpacing: 2, marginBottom: 6 }}>PLATAFORMAS</div>
              {(detalle.plataformas || []).length === 0 ? <span style={{ color: "#484f58" }}>—</span> :
                detalle.plataformas.map(p => <span key={p} style={{ background: "#1f3a5f", color: "#58a6ff", border: "1px solid #1f6feb", padding: "3px 10px", fontSize: 11, margin: "3px", display: "inline-block" }}>{p}</span>)}
            </div>
          </div>
        )}

        {/* LISTA */}
        {vista === "lista" && (
          <>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <input placeholder="🔍 Buscar..." value={busqueda} onChange={e => setBusqueda(e.target.value)} style={{ ...S.inp, flex: 1 }} />
              <select value={filtroZona} onChange={e => setFiltroZona(e.target.value)} style={{ ...S.inp, width: 150 }}>
                <option value="">Todas las zonas</option>
                {ZONAS.map(z => <option key={z}>{z}</option>)}
              </select>
            </div>
            {filtrados.length === 0 ? (
              <div style={{ textAlign: "center", padding: 60, color: "#30363d", fontSize: 13, letterSpacing: 2 }}>
                {contratos.length === 0 ? "◈ SIN CONTRATOS REGISTRADOS" : "SIN RESULTADOS"}
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                  <thead>
                    <tr style={{ background: "#0d1117", borderBottom: "2px solid #58a6ff" }}>
                      {["CONTRATO", "ZONA", "OI", "VALOR MENSUAL", "TIPO INCREMENTO", "% ANUAL", "NUEVO MENSUAL", "FIN", "COMERCIAL", "ACCIONES"].map(h => (
                        <th key={h} style={{ padding: "9px 12px", textAlign: "left", color: "#58a6ff", letterSpacing: 1, fontSize: 9, fontWeight: 700, whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtrados.map((c, i) => {
                      const hoy = new Date();
                      const fin = c.fechaFin ? new Date(c.fechaFin) : null;
                      const dias = fin ? (fin - hoy) / 86400000 : 999;
                      const vencido = fin && dias < 0;
                      const prox = fin && dias >= 0 && dias <= 30;
                      return (
                        <tr key={c.id} style={{ borderBottom: "1px solid #21262d", background: i % 2 === 0 ? "transparent" : "#0d1117" }}>
                          <td style={{ padding: "9px 12px", color: "#58a6ff", fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }} onClick={() => handleDetalle(c)}>{c.nombreContrato}</td>
                          <td style={{ padding: "9px 12px", color: "#8b949e" }}>{c.zona || "—"}</td>
                          <td style={{ padding: "9px 12px", color: "#8b949e" }}>{c.oi || "—"}</td>
                          <td style={{ padding: "9px 12px", color: "#58a6ff", fontWeight: 700, whiteSpace: "nowrap" }}>{fmtCOP(c.valorMensualNum)}</td>
                          <td style={{ padding: "9px 12px", color: "#c9d1d9", whiteSpace: "nowrap" }}>{c.tipoIncremento || "—"}</td>
                          <td style={{ padding: "9px 12px" }}>
                            {c.pctAnual != null ? <span style={{ color: "#3fb950", fontWeight: 700 }}>{c.pctAnual.toFixed(2)}%</span> : <span style={{ color: "#484f58" }}>—</span>}
                          </td>
                          <td style={{ padding: "9px 12px", whiteSpace: "nowrap" }}>
                            {c.nuevoValorMensual != null ? <span style={{ color: "#3fb950", fontWeight: 700 }}>{fmtCOP(c.nuevoValorMensual)}</span> : <span style={{ color: "#484f58" }}>—</span>}
                          </td>
                          <td style={{ padding: "9px 12px", whiteSpace: "nowrap" }}>
                            <span style={{ color: vencido ? "#f85149" : prox ? "#f0883e" : "#8b949e" }}>
                              {c.fechaFin || "—"}{prox && " ⚠"}{vencido && " ✕"}
                            </span>
                          </td>
                          <td style={{ padding: "9px 12px", color: "#bc8cff", whiteSpace: "nowrap" }}>{c.nombreComercial || "—"}</td>
                          <td style={{ padding: "9px 12px", whiteSpace: "nowrap" }}>
                            <button style={{ ...S.btn("#58a6ff"), padding: "4px 8px", marginRight: 4 }} onClick={() => handleDetalle(c)}>👁</button>
                            <button style={{ ...S.btn("#3fb950"), padding: "4px 8px", marginRight: 4 }} onClick={() => imprimirContrato(c)}>🖨</button>
                            <button style={{ ...S.btn("#f0883e"), padding: "4px 8px", marginRight: 4 }} onClick={() => handleEditar(c)}>✎</button>
                            <button style={{ ...S.btn("#f85149"), padding: "4px 8px" }} onClick={() => handleEliminar(c.id)}>✕</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div style={{ marginTop: 8, fontSize: 10, color: "#30363d", letterSpacing: 1 }}>{filtrados.length} DE {contratos.length} CONTRATOS</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
