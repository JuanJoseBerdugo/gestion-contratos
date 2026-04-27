import { useMemo } from "react";
import { fmtCOP } from "../utils/formatting";
import "./StatsPanel.css";

export default function StatsPanel({ contratos }) {
  const stats = useMemo(() => {
    const hoy = new Date();
    const proxVencer = contratos.filter((c) => {
      if (!c.fechaFin) return false;
      const d = (new Date(c.fechaFin) - hoy) / 86400000;
      return d >= 0 && d <= 30;
    }).length;
    const totalMensual = contratos.reduce(
      (a, c) => a + (parseFloat(c.valorMensual) || 0),
      0
    );
    return { total: contratos.length, proxVencer, totalMensual };
  }, [contratos]);

  const items = [
    { label: "CONTRATOS",          value: stats.total,               color: "#58a6ff" },
    { label: "POR VENCER (30d)",   value: stats.proxVencer,           color: "#f0883e" },
    { label: "VALOR MENSUAL TOTAL",value: fmtCOP(stats.totalMensual), color: "#3fb950" },
    { label: "VALOR ANUAL TOTAL",  value: fmtCOP(stats.totalMensual * 12), color: "#bc8cff" },
  ];

  return (
    <div className="stats">
      {items.map((x) => (
        <div key={x.label} className="stats__card">
          <div className="stats__label">{x.label}</div>
          <div
            className="stats__value"
            style={{
              color: x.color,
              fontSize: typeof x.value === "string" && x.value.length > 8 ? 16 : 26,
            }}
          >
            {x.value}
          </div>
        </div>
      ))}
    </div>
  );
}
