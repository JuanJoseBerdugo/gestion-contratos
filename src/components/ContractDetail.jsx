import { useMemo } from "react";
import { fmtCOP, parseValorMensual, escapeHtml } from "../utils/formatting";
import { calcularPct, derivarFinancieros } from "../utils/calculations";
import { IPC_VIGENTE, SMLV_VIGENTE } from "../constants";
import "./ContractDetail.css";
import "../components/Header.css";

export default function ContractDetail({ contrato, onVolver, onEditar, onImprimir }) {
  const c = contrato;

  const val = useMemo(() => parseValorMensual(c.valorMensual), [c.valorMensual]);
  const pct = useMemo(
    () => calcularPct(c.tipoIncremento, c.pctExtra1, c.pctExtra2),
    [c.tipoIncremento, c.pctExtra1, c.pctExtra2]
  );
  const fin = useMemo(() => derivarFinancieros(pct, val), [pct, val]);

  return (
    <div className="detail">
      <div className="detail__header">
        <div className="detail__title">◈ {c.nombreContrato}</div>
        <div className="detail__actions">
          <button className="btn btn--outline btn--orange" onClick={() => onImprimir(c.id)}>🖨 IMPRIMIR</button>
          <button className="btn btn--outline btn--green"  onClick={() => onEditar(c.id)}>✎ EDITAR</button>
          <button className="btn btn--outline btn--muted"  onClick={onVolver}>← VOLVER</button>
        </div>
      </div>

      {val > 0 && (
        <div className="detail__financials">
          <div className="detail__val-grid">
            <div className="detail__val-card detail__val-card--blue">
              <div className="detail__val-label">VALOR MENSUAL ACTUAL</div>
              <div className="detail__val-num">{fmtCOP(val)}</div>
            </div>
            <div className="detail__val-card detail__val-card--blue">
              <div className="detail__val-label">VALOR ANUAL ACTUAL</div>
              <div className="detail__val-num">{fmtCOP(fin.valorAnualActual)}</div>
            </div>
            <div className="detail__val-card detail__val-card--dark">
              <div className="detail__val-label">TIPO INCREMENTO</div>
              <div className="detail__val-tipo">{c.tipoIncremento || "—"}</div>
              {pct != null && <div className="detail__val-pct">{pct.toFixed(2)}%</div>}
            </div>
          </div>

          {pct != null && (
            <div className="detail__inc-box">
              <div className="detail__inc-title">📈 INCREMENTO ANUAL CALCULADO</div>
              <div className="detail__inc-grid">
                {[
                  { l: "INCREMENTO MENSUAL",   v: fmtCOP(fin.incrementoMensual),    c: "#f0883e" },
                  { l: "INCREMENTO ANUAL ($)", v: fmtCOP(fin.incrementoAnualPesos),  c: "#f0883e" },
                  { l: "NUEVO VALOR MENSUAL",  v: fmtCOP(fin.nuevoValorMensual),     c: "#3fb950" },
                  { l: "VALOR ANUAL ACTUAL",   v: fmtCOP(fin.valorAnualActual),      c: "#58a6ff" },
                  { l: "NUEVO VALOR ANUAL",    v: fmtCOP(fin.nuevoValorAnual),       c: "#3fb950" },
                  { l: "DIFERENCIA ANUAL",     v: fmtCOP(fin.incrementoAnualPesos),  c: "#f0883e" },
                ].map((x) => (
                  <div key={x.l} className="detail__inc-item" style={{ borderLeftColor: x.c }}>
                    <div className="detail__inc-item-label">{x.l}</div>
                    <div className="detail__inc-item-value" style={{ color: x.c }}>{x.v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="detail__meta-grid">
        {[
          { l: "ZONA",       v: c.zona       },
          { l: "DIRECCIÓN",  v: c.direccion  },
          { l: "OI",         v: c.oi         },
          { l: "CP",         v: c.cp         },
          { l: "SRV",        v: c.srv        },
          { l: "FECHA INICIO", v: c.fechaInicio },
          { l: "FECHA FIN",    v: c.fechaFin    },
          { l: "COMERCIAL",  v: c.nombreComercial },
        ].map((f) => (
          <div key={f.l} className="detail__meta-card">
            <div className="detail__meta-label">{f.l}</div>
            <div className="detail__meta-value">{f.v || "—"}</div>
          </div>
        ))}
      </div>

      <div className="detail__alcance">
        <div className="detail__alcance-label">ALCANCE</div>
        <div className="detail__alcance-body">{c.alcance || "—"}</div>
      </div>

      <div className="detail__plats-section">
        <div className="detail__alcance-label">PLATAFORMAS</div>
        <div className="detail__plats">
          {(c.plataformas || []).length === 0 ? (
            <span className="detail__plats-empty">—</span>
          ) : (
            c.plataformas.map((p) => (
              <span key={p} className="detail__plat-tag">{p}</span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
