export type EstadoCita =
  | 'PENDIENTE'
  | 'CONFIRMADA'
  | 'RECHAZADA'
  | 'CANCELADA';

export interface Cita {
  id: number;
  clienteId: number;
  tallerId: number;
  cocheId: number;
  fecha: string;
  hora: string;
  motivo: string;
  descripcion: string;
  estado: EstadoCita;
}

let citas: Cita[] = [
  {
    id: 1,
    clienteId: 1,
    tallerId: 2,
    cocheId: 1,
    fecha: '2026-12-10',
    hora: '10:00',
    motivo: 'Revisión general',
    descripcion: 'Revisión periódica del vehículo',
    estado: 'PENDIENTE',
  },
];

let siguienteId = 2;

export function listCitas(): Cita[] {
  return citas;
}

export function getCitaById(id: number): Cita | undefined {
  return citas.find((cita) => cita.id === id);
}

export function createCita(
  data: Omit<Cita, 'id' | 'estado'>,
): Cita {
  const nuevaCita: Cita = {
    id: siguienteId++,
    ...data,
    estado: 'PENDIENTE',
  };

  citas.push(nuevaCita);
  return nuevaCita;
}

export function updateCitaEstado(
  id: number,
  estado: EstadoCita,
): Cita | undefined {
  const cita = getCitaById(id);

  if (!cita) return undefined;

  cita.estado = estado;
  return cita;
}

export function cancelCita(id: number): Cita | undefined {
  return updateCitaEstado(id, 'CANCELADA');
}
