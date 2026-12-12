-- CreateEnum
CREATE TYPE "EstadoServicio" AS ENUM ('PENDIENTE', 'EN_REVISION', 'EN_REPARACION', 'ESPERANDO_REPUESTOS', 'COMPLETADO', 'CANCELADO');

-- CreateTable
CREATE TABLE "Servicio" (
    "id" SERIAL NOT NULL,
    "citaId" INTEGER NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaFin" TIMESTAMP(3),
    "estado" "EstadoServicio" NOT NULL DEFAULT 'PENDIENTE',

    CONSTRAINT "Servicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HistorialServicio" (
    "id" SERIAL NOT NULL,
    "servicioId" INTEGER NOT NULL,
    "estado" "EstadoServicio" NOT NULL,
    "descripcion" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HistorialServicio_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Servicio_citaId_key" ON "Servicio"("citaId");

-- CreateIndex
CREATE INDEX "Servicio_estado_idx" ON "Servicio"("estado");

-- CreateIndex
CREATE INDEX "HistorialServicio_servicioId_fecha_idx" ON "HistorialServicio"("servicioId", "fecha");

-- AddForeignKey
ALTER TABLE "Servicio" ADD CONSTRAINT "Servicio_citaId_fkey" FOREIGN KEY ("citaId") REFERENCES "Cita"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistorialServicio" ADD CONSTRAINT "HistorialServicio_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "Servicio"("id") ON DELETE CASCADE ON UPDATE CASCADE;
