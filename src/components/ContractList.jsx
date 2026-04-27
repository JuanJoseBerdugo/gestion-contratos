import { useMemo, useState } from "react";
import { ZONAS } from "../constants";
import { fmtCOP, parseValorMensual } from "../utils/formatting";
import { calcularPct, derivarFinancieros } from "../utils/calculations";
import "./ContractList.css";
import "../components/Header.css";

const COLUMNS = [
  { key: "nombreContrato", label: "CONTRATO" },
  { key: "zona",           label: "ZONA" },
  { key: "oi",             label: "OI" },
  { key: "valorMensual",   label: "VALOR MENSUAL" },
  { key: "tipoIncremento", label: "TIPO INCREMENTO" },
  { key: "pctAnual",       label: "% ANUAL" },
  { key: "nuevoMensual",   label: "NUEVO MENSUAL" },
  { key: "fechaFin",       label: "FIN" },
  { key: "nombreComercial",label: "COMERCIAL" },
];

function getSort(c) {
  const val = parseValorMensual(c.valorMensual);
  const pct = calcularPct(c.tipoIncremento, c.pctExtra1, c.pctExtra2);
  const fin = derivarFinancieros(pct, val);
  return {
    nombreContrato:  (c.nombreContrato || "").toLowerCase(),
    zona:            (c.zona || "").toLowerCase(),
    oi:              (c.oi || "").toLowerCase(),
    valorMensual:    val,
    tipoIncremento:  (c.tipoIncremento || "").toLowerCase(),
    pctAnual:        pct ?? -Infinity,
    nuevoMensual:    fin.nuevoValorMensual ?? -Infinity,
    fechaFin:        c.fechaFin ? new Date(c.fechaFin).getTime() : -Infinity,
    nombreComercial: (c.nombreComercial || "").toLowerCase(),
  };
}

export default function ContractList({ contratos, onDetalle, onEditar, onEliminar, onImprimir }) {
  const [busqueda, setBusqueda] = useState("");
  const [filtroZona, setFiltroZona] = useState("");
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const filtrados = useMemo(() => {
    const q = busqueda.toLowerCase();
    let list = contratos.filter((c) => {
      const mb =
        !q ||
        (c.nombreContrato || "").toLowerCase().includes(q) ||
        (c.nombreComercial || "").toLowerCase().includes(q) ||
        (c.zona || "").toLowerCase().includes(q) ||
        (c.oi || "").toLowerCase().includes(q);
      return mb && (!filtroZona || c.zona === filtroZona);
    });

    if (sortKey) {
      list = [...list].sort((a, b) => {
        const sa = getSort(a)[sortKey];
        const sb = getSort(b)[sortKey];
        const cmp = typeof sa === "string" ? sa.localeCompare(sb) : sa - sb;
        return sortDir === "asc" ? cmp : -cmp;
      });
    }
    return list;
  }, [contratos, busqueda, filtroZona, sortKey, sortDir]);

  const hoy = new Date();
  const inp = "form__input";

  return (
    <>
      <div className="list__toolbar">
        <input
          placeholder="🔍 Buscar contrato, comercial, zona, OI..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className={`${inp} list__search`}
        />
        <select
          value={filtroZona}
          onChange={(e) => setFiltroZona(e.target.value)}
          className={`${inp} list__zone-filter`}
        >
          <option value="">Todas las zonas</option>
          {ZONAS.map((z) => <option key={z}>{z}</option>)}
        </select>
      </div>

      {filtrados.length === 0 ? (
        <div className="list__empty">
          {contratos.length === 0 ? "◈ SIN CONTRATOS REGISTRADOS" : "SIN RESULTADOS"}
        </div>
      ) : (
        <div className="list__table-wrap">
          <table className="list__table">
            <thead>
              <tr>
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    className={`list__th ${sortKey === col.key ? "list__th--active" : ""}`}
                    onClick={() => handleSort(col.key)}
                    title="Click para ordenar"
                  >
                    {col.label}
                    <span className="list__sort-icon">
                      {sortKey === col.key ? (sortDir === "asc" ? " ▲" : " ▼") : " ⇅"}
                    </span>
                  </th>
                ))}
                <th className="list__th list__th--actions">ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((c, i) => {
                const fin = c.fechaFin ? new Date(c.fechaFin) : null;
                const dias = fin ? (fin - hoy) / 86400000 : 999;
                const vencido = fin && dias < 0;
                const prox = fin && dias >= 0 && dias <= 30;
                const val = parseValorMensual(c.valorMensual);
                const pct = calcularPct(c.tipoIncremento, c.pctExtra1, c.pctExtra2);
                const calc = derivarFinancieros(pct, val);

                return (
                  <tr key={c.id} className={`list__row ${i % 2 === 0 ? "" : "list__row--alt"}`}>
                    <td
                      className="list__td list__td--name"
                      onClick={() => onDetalle(c.id)}
                    >
                      {c.nombreContrato}
                    </td>
                    <td className="list__td list__td--muted">{c.zona || "—"}</td>
                    <td className="list__td list__td--muted">{c.oi || "—"}</td>
                    <td className="list__td list__td--blue list__td--nowrap">{fmtCOP(val)}</td>
                    <td className="list__td list__td--nowrap">{c.tipoIncremento || "—"}</td>
                    <td className="list__td">
                      {pct != null ? (
                        <span className="list__badge list__badge--green">{pct.toFixed(2)}%</span>
                      ) : (
                        <span className="list__td--muted">—</span>
                      )}
                    </td>
                    <td className="list__td list__td--nowrap">
                      {calc.nuevoValorMensual != null ? (
                        <span className="list__badge list__badge--green">{fmtCOP(calc.nuevoValorMensual)}</span>
                      ) : (
                        <span className="list__td--muted">—</span>
                      )}
                    </td>
                    <td className="list__td list__td--nowrap">
                      <span
                        style={{ color: vencido ? "#f85149" : prox ? "#f0883e" : "#8b949e" }}
                      >
                        {c.fechaFin || "—"}
                        {prox && " ⚠"}
                        {vencido && " ✕"}
                      </span>
                    </td>
                    <td className="list__td list__td--purple list__td--nowrap">{c.nombreComercial || "—"}</td>
                    <td className="list__td list__td--nowrap">
                      <button className="btn btn--sm btn--outline btn--blue"   onClick={() => onDetalle(c.id)}  title="Ver detalle">👁</button>
                      <button className="btn btn--sm btn--outline btn--green"  onClick={() => onImprimir(c.id)} title="Imprimir">🖨</button>
                      <button className="btn btn--sm btn--outline btn--orange" onClick={() => onEditar(c.id)}   title="Editar">✎</button>
                      <button className="btn btn--sm btn--outline btn--red"    onClick={() => onEliminar(c.id)} title="Eliminar">✕</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="list__count">
            {filtrados.length} DE {contratos.length} CONTRATOS
          </div>
        </div>
      )}
    </>
  );
}
