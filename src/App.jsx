import { useState, useCallback, useRef } from "react";
import { EMPTY_FORM } from "./constants";
import { useContratos } from "./hooks/useContratos";
import { imprimirContrato } from "./utils/printUtils";

import Header         from "./components/Header";
import StatsPanel     from "./components/StatsPanel";
import ContractForm   from "./components/ContractForm";
import ContractList   from "./components/ContractList";
import ContractDetail from "./components/ContractDetail";
import Toast  from "./components/Toast";
import Modal  from "./components/Modal";

export default function App() {
  const { contratos, agregarContrato, actualizarContrato, eliminarContrato, exportar, importar } =
    useContratos();

  const [form,       setForm]       = useState(EMPTY_FORM);
  const [editId,     setEditId]     = useState(null);
  const [vista,      setVista]      = useState("lista");
  const [selectedId, setSelectedId] = useState(null);
  const [toast,      setToast]      = useState(null);
  const [modal,      setModal]      = useState(null);
  const [fileKey,    setFileKey]    = useState(0);
  const toastTimer = useRef(null);

  const showToast = useCallback((msg, tipo = "ok") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ msg, tipo });
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const goNuevo  = () => { setForm(EMPTY_FORM); setEditId(null); setVista("form"); };
  const goLista  = () => { setVista("lista"); setEditId(null); setForm(EMPTY_FORM); };

  const goEditar = useCallback((id) => {
    const c = contratos.find((x) => x.id === id);
    if (!c) return;
    setForm({ ...EMPTY_FORM, ...c });
    setEditId(id);
    setVista("form");
  }, [contratos]);

  const goDetalle = useCallback((id) => {
    setSelectedId(id);
    setVista("detalle");
  }, []);

  const handleGuardar = () => {
    if (!form.nombreContrato || !form.nombreComercial || !form.fechaInicio) {
      showToast("Nombre, comercial y fecha inicio son obligatorios.", "error");
      return;
    }
    const raw = {
      nombreContrato:  form.nombreContrato,
      nombreComercial: form.nombreComercial,
      zona:            form.zona,
      direccion:       form.direccion,
      oi:              form.oi,
      cp:              form.cp,
      srv:             form.srv,
      tipoIncremento:  form.tipoIncremento,
      pctExtra1:       form.pctExtra1,
      pctExtra2:       form.pctExtra2,
      valorMensual:    form.valorMensual,
      fechaInicio:     form.fechaInicio,
      fechaFin:        form.fechaFin,
      alcance:         form.alcance,
      plataformas:     form.plataformas,
    };
    if (editId !== null) {
      actualizarContrato(editId, raw);
      showToast("Contrato actualizado.");
    } else {
      agregarContrato(raw);
      showToast("Contrato registrado.");
    }
    goLista();
  };

  const handleEliminarRequest = useCallback((id) => {
    const c = contratos.find((x) => x.id === id);
    setModal({ id, nombre: c?.nombreContrato || id });
  }, [contratos]);

  const handleEliminarConfirm = () => {
    if (!modal) return;
    eliminarContrato(modal.id);
    showToast("Contrato eliminado.", "error");
    if (selectedId === modal.id) setVista("lista");
    setModal(null);
  };

  const handleImprimir = useCallback((id) => {
    const c = contratos.find((x) => x.id === id);
    if (c) imprimirContrato(c);
  }, [contratos]);

  const handleImportar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const count = await importar(file);
      showToast(`${count} contratos importados.`);
    } catch {
      showToast("Error al importar el archivo.", "error");
    }
    setFileKey((k) => k + 1);
  };

  const selectedContrato = contratos.find((c) => c.id === selectedId);

  return (
    <div className="app">
      <Toast toast={toast} />
      <Modal
        isOpen={!!modal}
        title="⚠ CONFIRMAR ELIMINACIÓN"
        message={`¿Eliminar el contrato "${modal?.nombre}"? Esta acción no se puede deshacer.`}
        onConfirm={handleEliminarConfirm}
        onCancel={() => setModal(null)}
      />
      <Header
        onNuevo={goNuevo}
        onExportar={exportar}
        onImportar={handleImportar}
        fileKey={fileKey}
      />
      <main className="app__main">
        <StatsPanel contratos={contratos} />

        {vista === "form" && (
          <ContractForm
            form={form}
            setForm={setForm}
            editId={editId}
            onGuardar={handleGuardar}
            onCancelar={goLista}
          />
        )}

        {vista === "detalle" && selectedContrato && (
          <ContractDetail
            contrato={selectedContrato}
            onVolver={goLista}
            onEditar={goEditar}
            onImprimir={handleImprimir}
          />
        )}

        {vista === "lista" && (
          <ContractList
            contratos={contratos}
            onDetalle={goDetalle}
            onEditar={goEditar}
            onEliminar={handleEliminarRequest}
            onImprimir={handleImprimir}
          />
        )}
      </main>
    </div>
  );
}
