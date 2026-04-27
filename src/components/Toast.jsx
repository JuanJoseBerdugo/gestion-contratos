import { useEffect, useState } from "react";
import "./Toast.css";

export default function Toast({ toast }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (toast) {
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [toast]);

  if (!toast) return null;

  const isError = toast.tipo === "error";
  return (
    <div className={`toast ${isError ? "toast--error" : "toast--ok"} ${visible ? "toast--in" : ""}`}>
      <span className="toast__icon">{isError ? "✕" : "✓"}</span>
      {toast.msg}
    </div>
  );
}
