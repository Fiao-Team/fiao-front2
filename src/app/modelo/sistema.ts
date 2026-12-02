// Fecha del sistema (GET /sistema/fecha y PUT /sistema/fecha-simulada). Fechas "AAAA-MM-DD".

export interface FechaSistema {
  fecha_real: string;
  fecha_simulada: string | null;
  hoy: string; // la que usa el negocio
}

export interface CambioFechaResultado extends FechaSistema {
  listados_generados: number;
}
