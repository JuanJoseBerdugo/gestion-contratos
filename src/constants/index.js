export const PLATAFORMAS = [
  "Bases de datos", "Almacenamiento", "Virtualización", "Backups",
  "Aplicaciones", "Monitoreo", "Redes y Telecomunicaciones",
  "Microsoft", "Linux", "Capa Media", "Office 365",
];

export const ZONAS = [
  "Norte", "Sur", "Oriente", "Occidente", "Centro", "Nacional", "Antioquia",
];

export const TIPOS_INCREMENTO = [
  "IPC",
  "SMLV",
  "IPC + Porcentaje adicional",
  "SMLV + Porcentaje adicional",
  "Combinado IPC + SMLV",
];

export const IPC_VIGENTE = 5.20;
export const SMLV_VIGENTE = 9.33;

export const EMPTY_FORM = {
  nombreContrato: "",
  zona: "",
  direccion: "",
  oi: "",
  cp: "",
  srv: "",
  tipoIncremento: "",
  pctExtra1: "",
  pctExtra2: "",
  valorMensual: "",
  fechaInicio: "",
  fechaFin: "",
  alcance: "",
  plataformas: [],
  nombreComercial: "",
};
