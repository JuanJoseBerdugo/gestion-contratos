import { useMemo } from "react";
import { PLATAFORMAS, ZONAS, TIPOS_INCREMENTO, IPC_VIGENTE, SMLV_VIGENTE, EMPTY_FORM } from "../constants";
import { calcularPct, derivarFinancieros, descripcionIncremento } from "../utils/calculations";
import { fmtCOP, parseValorMensual } from "../utils/formatting";
import "./ContractForm.css";

export default function ContractForm({ form, setForm, editId, onGuardar, onCancelar }) {
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const togglePlat = (p) =>
    setForm((f) => ({
      ...f,
      plataformas: f.plataformas.includes(p)
        ? f.plataformas.filter((x) => x !== p)
        : [...f.plataformas, p],
    }));

  const pctAnual = useMemo(
    () => calcularPct(form.tipoIncremento, form.pctExtra1, form.pctExtra2),
    [form.tipoIncremento, form.pctExtra1, form.pctExtra2]
  );
  const valorMensualNum = useMemo(() => parseValorMensual(form.valorMensual), [form.valorMensual]);
  const fin = useMemo(() => derivarFinancieros(pctAnual, valorMensualNum), [pctAnual, valorMensualNum]);

  const needsPct1 = ["IPC + Porcentaje adicional", "SMLV + Porcentaje adicional", "Combinado IPC + SMLV"].includes(form.tipoIncremento);
  const needsPct2 = form.tipoIncremento === "Combinado IPC + SMLV";
  const showCalc = form.tipoIncremento && pctAnual != null && valorMensualNum > 0;

  const inp = "form__input";

  return (
    <div className="contract-form">
      <div className="contract-form__header">
        {editId ? "✎ EDITAR CONTRATO" : "+ NUEVO CONTRATO"}
      </div>

      <div className="contract-form__grid">
        {[
          { l: "NOMBRE CONTRATO *", n: "nombreContrato" },
          { l: "NOMBRE COMERCIAL *", n: "nombreComercial" },
          { l: "OI", n: "oi" },
          { l: "CP", n: "cp" },
          { l: "SRV", n: "srv" },
        ].map((f) => (
          <div key={f.n} className="form__field">
            <label className="form__label">{f.l}</label>
            <input name={f.n} value={form[f.n]} onChange={handleChange} className={inp} />
          </div>
        ))}

        {/* Valor del contrato */}
        <div className="form__field form__field--full">
          <div className="form__section">
            <div className="form__section-title">💰 VALOR DEL CONTRATO</div>
            <div className="form__value-grid">
              <div className="form__field">
                <label className="form__label">VALOR MENSUAL (COP) *</label>
                <input
                  name="valorMensual"
                  type="number"
                  min="0"
                  value={form.valorMensual}
                  onChange={handleChange}
                  placeholder="Ej: 5000000"
                  className={inp}
                />
              </div>
              <div className="form__calc-box">
                <div className="form__calc-label">VALOR ANUAL ACTUAL</div>
                <div className="form__calc-value">{fmtCOP(fin.valorAnualActual || valorMensualNum * 12)}</div>
              </div>
              <div className="form__calc-box">
                <div className="form__calc-label">VALOR MENSUAL</div>
                <div className="form__calc-value">{fmtCOP(valorMensualNum)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Variable de incremento */}
        <div className="form__field form__field--full">
          <div className="form__section form__section--blue">
            <div className="form__section-title">⬡ VARIABLE DE INCREMENTO</div>
            <div className={`form__inc-grid ${needsPct2 ? "form__inc-grid--3" : needsPct1 ? "form__inc-grid--2" : "form__inc-grid--1"}`}>
              <div className="form__field">
                <label className="form__label">TIPO DE INCREMENTO</label>
                <select name="tipoIncremento" value={form.tipoIncremento} onChange={handleChange} className={inp}>
                  <option value="">Seleccionar tipo...</option>
                  {TIPOS_INCREMENTO.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              {needsPct1 && (
                <div className="form__field">
                  <label className="form__label">{needsPct2 ? "PESO IPC (%)" : "% ADICIONAL"}</label>
                  <input
                    name="pctExtra1"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={form.pctExtra1}
                    onChange={handleChange}
                    placeholder={needsPct2 ? "50" : "0"}
                    className={inp}
                  />
                </div>
              )}
              {needsPct2 && (
                <div className="form__field">
                  <label className="form__label">PESO SMLV (%)</label>
                  <input
                    name="pctExtra2"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={form.pctExtra2}
                    onChange={handleChange}
                    placeholder="50"
                    className={inp}
                  />
                </div>
              )}
            </div>

            {showCalc && (
              <div className="form__calc-result">
                <div className="form__calc-header">
                  <div>
                    <div className="form__calc-pct-label">% INCREMENTO ANUAL</div>
                    <div className="form__calc-pct">{pctAnual.toFixed(2)}%</div>
                  </div>
                  <div className="form__calc-info">
                    <div>IPC 2025: <span style={{ color: "#58a6ff" }}>{IPC_VIGENTE}%</span></div>
                    <div>SMLV 2025: <span style={{ color: "#bc8cff" }}>{SMLV_VIGENTE}%</span></div>
                    <div style={{ color: "#3fb950", marginTop: 4 }}>
                      {descripcionIncremento(form.tipoIncremento, form.pctExtra1, form.pctExtra2, pctAnual)}
                    </div>
                  </div>
                </div>
                <div className="form__calc-boxes">
                  {[
                    { l: "INCREMENTO MENSUAL",   v: fmtCOP(fin.incrementoMensual),    c: "#f0883e" },
                    { l: "INCREMENTO ANUAL ($)", v: fmtCOP(fin.incrementoAnualPesos),  c: "#f0883e" },
                    { l: "NUEVO VALOR MENSUAL",  v: fmtCOP(fin.nuevoValorMensual),     c: "#3fb950" },
                    { l: "VALOR ANUAL ACTUAL",   v: fmtCOP(fin.valorAnualActual),      c: "#58a6ff" },
                    { l: "NUEVO VALOR ANUAL",    v: fmtCOP(fin.nuevoValorAnual),       c: "#3fb950" },
                    { l: "DIFERENCIA ANUAL",     v: fmtCOP(fin.incrementoAnualPesos),  c: "#f0883e" },
                  ].map((x) => (
                    <div key={x.l} className="form__calc-item" style={{ borderLeftColor: x.c }}>
                      <div className="form__calc-item-label">{x.l}</div>
                      <div className="form__calc-item-value" style={{ color: x.c }}>{x.v}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {form.tipoIncremento && pctAnual != null && valorMensualNum === 0 && (
              <div className="form__warn">
                ⚠ Ingresa el valor mensual del contrato para calcular el incremento en pesos.
              </div>
            )}
          </div>
        </div>

        <div className="form__field">
          <label className="form__label">FECHA INICIO *</label>
          <input name="fechaInicio" type="date" value={form.fechaInicio} onChange={handleChange} className={inp} />
        </div>
        <div className="form__field">
          <label className="form__label">FECHA FIN</label>
          <input name="fechaFin" type="date" value={form.fechaFin} onChange={handleChange} className={inp} />
        </div>
        <div className="form__field">
          <label className="form__label">ZONA</label>
          <select name="zona" value={form.zona} onChange={handleChange} className={inp}>
            <option value="">Seleccionar...</option>
            {ZONAS.map((z) => <option key={z}>{z}</option>)}
          </select>
        </div>
        <div className="form__field">
          <label className="form__label">DIRECCIÓN CLIENTE</label>
          <input name="direccion" value={form.direccion} onChange={handleChange} className={inp} />
        </div>
        <div className="form__field form__field--full">
          <label className="form__label">ALCANCE DEL CONTRATO</label>
          <textarea name="alcance" value={form.alcance} onChange={handleChange} rows={3} className={`${inp} form__textarea`} />
        </div>
        <div className="form__field form__field--full">
          <label className="form__label">PLATAFORMAS</label>
          <div className="form__plats">
            {PLATAFORMAS.map((p) => (
              <span
                key={p}
                className={`form__plat-tag ${form.plataformas.includes(p) ? "form__plat-tag--active" : ""}`}
                onClick={() => togglePlat(p)}
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="contract-form__footer">
        <button className="btn btn--solid" onClick={onGuardar}>
          {editId ? "ACTUALIZAR" : "GUARDAR"}
        </button>
        <button className="btn btn--outline btn--muted" onClick={onCancelar}>
          CANCELAR
        </button>
      </div>
    </div>
  );
}
