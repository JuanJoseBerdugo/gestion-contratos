import "./Header.css";

export default function Header({ onNuevo, onExportar, onImportar, fileKey }) {
  return (
    <header className="header">
      <div className="header__brand">
        <div className="header__logo">◈ GESTIÓN DE CONTRATOS</div>
        <div className="header__sub">SISTEMA DE ADMINISTRACIÓN · v3.0</div>
      </div>
      <div className="header__actions">
        <button className="btn btn--solid" onClick={onNuevo}>
          + NUEVO
        </button>
        <button className="btn btn--outline btn--green" onClick={onExportar}>
          ↓ EXCEL
        </button>
        <label className="btn btn--outline btn--muted">
          ↑ IMPORTAR
          <input
            key={fileKey}
            type="file"
            accept=".xlsx,.xls"
            style={{ display: "none" }}
            onChange={onImportar}
          />
        </label>
      </div>
    </header>
  );
}
