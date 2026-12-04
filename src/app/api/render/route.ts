// src/app/api/render/route.ts
// Entrega una imagen referencial (ilustrativa) según los pisos y la esquina del requerimiento.
// Ya no usa IA generativa: las imágenes están en public/referencias.
import { NextRequest, NextResponse } from "next/server";
import { obtenerSesion } from "@/lib/sesion";
import { prisma } from "@/lib/prisma";
import {
  descripcionImagenReferencia,
  elegirImagenReferencia,
  leerImagenReferencia,
} from "@/lib/imagenesReferencia";

export async function POST(req: NextRequest) {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return NextResponse.json({ error: "Debes iniciar sesion." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud invalida." }, { status: 400 });
  }

  const { requerimientoId } = body as { requerimientoId?: string };
  if (!requerimientoId) {
    return NextResponse.json({ error: "Falta el identificador del requerimiento." }, { status: 400 });
  }

  const requerimiento = await prisma.requerimiento.findFirst({
    where: { id: requerimientoId, usuarioId: sesion.usuarioId },
  });
  if (!requerimiento) {
    return NextResponse.json({ error: "Requerimiento no encontrado." }, { status: 404 });
  }

  const imagen = elegirImagenReferencia({
    id: requerimiento.id,
    numeroPisos: requerimiento.numeroPisos,
    esEsquina: requerimiento.esEsquina,
    nivelAcabado: requerimiento.nivelAcabado,
    tipoTecho: requerimiento.tipoTecho,
  });
  if (!imagen) {
    return NextResponse.json(
      { error: "No hay una imagen referencial para esta combinacion." },
      { status: 404 },
    );
  }

  try {
    return NextResponse.json({
      imagenBase64: leerImagenReferencia(imagen).toString("base64"),
      mimeType: imagen.mimeType,
      descripcion: descripcionImagenReferencia(imagen),
    });
  } catch (error) {
    console.error("Error al leer la imagen referencial:", error);
    return NextResponse.json({ error: "No se pudo leer la imagen referencial." }, { status: 500 });
  }
}
