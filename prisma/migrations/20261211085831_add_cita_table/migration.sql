-- CreateEnum
CREATE TYPE "EstadoCita" AS ENUM ('PENDIENTE', 'CONFIRMADA', 'RECHAZADA', 'CANCELADA');

-- CreateTable
CREATE TABLE "Cita" (
    "id" SERIAL NOT NULL,
    "tallerId" INTEGER NOT NULL,
    "cocheId" INTEGER NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,
    "hora" TEXT NOT NULL,
    "motivo" TEXT NOT NULL,
    "descripcion" TEXT,
    "estado" "EstadoCita" NOT NULL DEFAULT 'PENDIENTE',

    CONSTRAINT "Cita_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Cita" ADD CONSTRAINT "Cita_tallerId_fkey" FOREIGN KEY ("tallerId") REFERENCES "Taller"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cita" ADD CONSTRAINT "Cita_cocheId_fkey" FOREIGN KEY ("cocheId") REFERENCES "Coche"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
