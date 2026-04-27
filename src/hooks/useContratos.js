import { useState, useCallback } from "react";
import { exportarExcel, importarExcel } from "../utils/excelUtils";

const STORAGE_KEY = "gestion_contratos_v1";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(contratos) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contratos));
  } catch {
    // storage quota exceeded — fail silently
  }
}

export function useContratos() {
  const [contratos, setContratosState] = useState(loadFromStorage);

  const setContratos = useCallback((updater) => {
    setContratosState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveToStorage(next);
      return next;
    });
  }, []);

  const agregarContrato = useCallback(
    (contrato) => {
      const entry = {
        ...contrato,
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now(),
      };
      setContratos((prev) => [...prev, entry]);
      return entry;
    },
    [setContratos]
  );

  const actualizarContrato = useCallback(
    (id, contrato) => {
      setContratos((prev) => prev.map((c) => (c.id === id ? { ...contrato, id } : c)));
    },
    [setContratos]
  );

  const eliminarContrato = useCallback(
    (id) => {
      setContratos((prev) => prev.filter((c) => c.id !== id));
    },
    [setContratos]
  );

  const exportar = useCallback(() => {
    exportarExcel(contratos);
  }, [contratos]);

  const importar = useCallback(
    async (file) => {
      const imported = await importarExcel(file);
      setContratos((prev) => [...prev, ...imported]);
      return imported.length;
    },
    [setContratos]
  );

  return {
    contratos,
    agregarContrato,
    actualizarContrato,
    eliminarContrato,
    exportar,
    importar,
  };
}
