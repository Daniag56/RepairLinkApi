/*
  Warnings:

  - Added the required column `apellido1` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `telefono` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "apellido1" TEXT NOT NULL,
ADD COLUMN     "apellido2" TEXT,
ADD COLUMN     "telefono" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "Taller" (
    "id" SERIAL NOT NULL,
    "cif" TEXT NOT NULL,
    "nombreTaller" TEXT NOT NULL,
    "tipoTaller" TEXT NOT NULL,
    "direccionTaller" TEXT NOT NULL,
    "puntosTaller" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "horarioTaller" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "Taller_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Coche" (
    "id" SERIAL NOT NULL,
    "matricula" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "marca" TEXT NOT NULL,
    "numeroBastidor" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "Coche_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Taller_cif_key" ON "Taller"("cif");

-- CreateIndex
CREATE UNIQUE INDEX "Taller_userId_key" ON "Taller"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Coche_matricula_key" ON "Coche"("matricula");

-- CreateIndex
CREATE UNIQUE INDEX "Coche_numeroBastidor_key" ON "Coche"("numeroBastidor");

-- AddForeignKey
ALTER TABLE "Taller" ADD CONSTRAINT "Taller_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Coche" ADD CONSTRAINT "Coche_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
