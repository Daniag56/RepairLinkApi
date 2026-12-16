import bcrypt from 'bcrypt';
import { PrismaClient, type EstadoCita, type EstadoServicio, type Role } from '@prisma/client';

const prisma = new PrismaClient();

const PASSWORD = process.env.SEED_PASSWORD ?? 'Prueba1234';

const talleres = [
  {
    email: 'ruiz@seed.repairlink.com',
    name: 'Manuel',
    apellido1: 'Ruiz',
    telefono: '950111222',
    cif: 'B04111111',
    nombreTaller: 'Talleres Hermanos Ruiz',
    tipoTaller: 'Mecánica, Frenos',
    direccionTaller: 'Calle Real 12, Almería',
    puntosTaller: 4.6,
    horarioTaller: 'L-V 9:00-19:00',
  },
  {
    email: 'costa@seed.repairlink.com',
    name: 'Lucía',
    apellido1: 'Costa',
    telefono: '950333444',
    cif: 'B04222222',
    nombreTaller: 'AutoService Costa',
    tipoTaller: 'Mecánica, Electricidad',
    direccionTaller: 'Avenida del Mar 45, Roquetas de Mar',
    puntosTaller: 4.3,
    horarioTaller: 'L-V 8:30-18:30',
  },
  {
    email: 'delta@seed.repairlink.com',
    name: 'Javier',
    apellido1: 'Moreno',
    telefono: '950555666',
    cif: 'B04333333',
    nombreTaller: 'Neumáticos y Frenos Delta',
    tipoTaller: 'Neumáticos, Frenos',
    direccionTaller: 'Calle Industria 3, El Ejido',
    puntosTaller: 4.1,
    horarioTaller: 'L-S 9:00-14:00',
  },
];

const clientes = [
  { email: 'marta@seed.repairlink.com', name: 'Marta', apellido1: 'López', telefono: '600111222' },
  { email: 'carlos@seed.repairlink.com', name: 'Carlos', apellido1: 'García', telefono: '600333444' },
  { email: 'elena@seed.repairlink.com', name: 'Elena', apellido1: 'Martín', telefono: '600555666' },
];

type Reparacion = {
  cif: string;
  fecha: string;
  hora: string;
  motivo: string;
  estadoCita: EstadoCita;
  estados: { estado: EstadoServicio; descripcion: string }[];
};

const coches: {
  cliente: string;
  matricula: string;
  marca: string;
  modelo: string;
  numeroBastidor: string;
  reparacion?: Reparacion;
}[] = [
  {
    cliente: 'marta@seed.repairlink.com',
    matricula: '4821 KLM',
    marca: 'Renault',
    modelo: 'Clio',
    numeroBastidor: 'VF1BR0E0H38215476',
    reparacion: {
      cif: 'B04111111',
      fecha: '2026-12-14',
      hora: '10:30',
      motivo: 'Frenos',
      estadoCita: 'CONFIRMADA',
      estados: [
        { estado: 'PENDIENTE', descripcion: 'Coche recibido en el taller' },
        { estado: 'EN_REVISION', descripcion: 'Revisión de los frenos' },
        { estado: 'EN_REPARACION', descripcion: 'Cambio de pastillas y discos' },
      ],
    },
  },
  {
    cliente: 'marta@seed.repairlink.com',
    matricula: '7730 HPT',
    marca: 'SEAT',
    modelo: 'León',
    numeroBastidor: 'VSSZZZ5FZJR104382',
    reparacion: {
      cif: 'B04222222',
      fecha: '2026-12-15',
      hora: '16:30',
      motivo: 'Revisión',
      estadoCita: 'CONFIRMADA',
      estados: [
        { estado: 'PENDIENTE', descripcion: 'Coche recibido en el taller' },
        { estado: 'EN_REVISION', descripcion: 'Diagnóstico en curso' },
      ],
    },
  },
  {
    cliente: 'carlos@seed.repairlink.com',
    matricula: '1596 MXC',
    marca: 'Peugeot',
    modelo: '208',
    numeroBastidor: 'VF3UPHNS0KS193842',
    reparacion: {
      cif: 'B04333333',
      fecha: '2026-12-02',
      hora: '09:00',
      motivo: 'Neumáticos',
      estadoCita: 'COMPLETADA',
      estados: [
        { estado: 'PENDIENTE', descripcion: 'Coche recibido en el taller' },
        { estado: 'COMPLETADO', descripcion: 'Ya puedes pasar a recogerlo' },
      ],
    },
  },
  {
    cliente: 'carlos@seed.repairlink.com',
    matricula: '3344 BCD',
    marca: 'Ford',
    modelo: 'Focus',
    numeroBastidor: 'WF0NXXGCDNKB12345',
  },
  {
    cliente: 'elena@seed.repairlink.com',
    matricula: '9012 FGH',
    marca: 'Toyota',
    modelo: 'Yaris',
    numeroBastidor: 'VNKKG3D3X0A123456',
    reparacion: {
      cif: 'B04111111',
      fecha: '2026-12-22',
      hora: '12:00',
      motivo: 'Aceite',
      estadoCita: 'PENDIENTE',
      estados: [],
    },
  },
];

async function guardarUsuario(
  datos: { email: string; name: string; apellido1: string; telefono: string },
  role: Role,
  passwordHash: string
) {
  return prisma.user.upsert({
    where: { email: datos.email },
    update: {},
    create: { ...datos, role, passwordHash },
  });
}

async function main() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  for (const { email, name, apellido1, telefono, ...taller } of talleres) {
    const user = await guardarUsuario({ email, name, apellido1, telefono }, 'TALLER', passwordHash);
    await prisma.taller.upsert({
      where: { cif: taller.cif },
      update: {},
      create: { ...taller, userId: user.id },
    });
  }

  for (const cliente of clientes) {
    await guardarUsuario(cliente, 'CLIENTE', passwordHash);
  }

  for (const { cliente, reparacion, ...datos } of coches) {
    const user = await prisma.user.findUniqueOrThrow({ where: { email: cliente } });
    const coche = await prisma.coche.upsert({
      where: { matricula: datos.matricula },
      update: {},
      create: { ...datos, userId: user.id },
    });

    if (!reparacion) continue;

    const citas = await prisma.cita.count({ where: { cocheId: coche.id } });
    if (citas > 0) continue;

    const taller = await prisma.taller.findUniqueOrThrow({ where: { cif: reparacion.cif } });
    const cita = await prisma.cita.create({
      data: {
        tallerId: taller.id,
        cocheId: coche.id,
        fecha: new Date(reparacion.fecha),
        hora: reparacion.hora,
        motivo: reparacion.motivo,
        estado: reparacion.estadoCita,
      },
    });

    const ultimo = reparacion.estados.at(-1);
    if (!ultimo) continue;

    await prisma.servicio.create({
      data: {
        citaId: cita.id,
        estado: ultimo.estado,
        fechaFin: ultimo.estado === 'COMPLETADO' ? new Date() : null,
        historial: {
          create: reparacion.estados.map((paso, i) => ({
            ...paso,
            fecha: new Date(Date.now() - (reparacion.estados.length - i) * 3600000),
          })),
        },
      },
    });
  }

  console.log('Seed terminado');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
