// src/app/api/render/route.ts
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { obtenerSesion } from "@/lib/sesion";
import { prisma } from "@/lib/prisma";
import { mensajeErrorImagen } from "@/lib/erroresIA";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

type DatosFachada = {
  numeroPisos: number;
  tipoTecho: string | null;
  nivelAcabado: string | null;
  esEsquina: boolean | null;
  preferencias: string | null;
};

const NUMERO_PISOS_EN_INGLES: Record<number, string> = {
  1: "one",
  2: "two",
  3: "three",
};

const DETALLES_VISUALES_PREFERENCIAS: Array<[RegExp, string]> = [
  [/\bmoderno\b|\bmoderna\b|\bcontemporaneo\b|\bcontemporanea\b/, "contemporary architectural style"],
  [/\bminimalista\b|\bminimalismo\b/, "clean minimalist lines"],
  [/\bbalcon(es)?\b/, "a front balcony"],
  [/\bventanal(es)?\b|\bvidrio\b|\bcristal\b/, "generous glazed windows"],
  [/\bmadera\b/, "subtle wood facade accents"],
  [/\bpiedra\b/, "natural stone facade accents"],
  [/\bjardin\b|\bvegetacion\b|\bplantas\b/, "landscaped greenery"],
  [/\bblanco\b|\bblanca\b/, "a light white facade palette"],
  [/\bgris\b|\bgrises\b/, "a neutral gray facade palette"],
  [/\bcalido\b|\bcalida\b|\btonos tierra\b/, "a warm earth-tone palette"],
  [/\biluminacion\b|\bluces\b/, "subtle exterior lighting"],
];

function resumirPreferencias(preferencias: string | null): string[] {
  if (!preferencias?.trim()) return [];

  const normalizadas = preferencias
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const detalles: string[] = [];

  for (const [patron, detalle] of DETALLES_VISUALES_PREFERENCIAS) {
    const coincidencia = patron.exec(normalizadas);
    if (!coincidencia) continue;

    const contexto = normalizadas.slice(Math.max(0, coincidencia.index - 24), coincidencia.index);
    if (/\b(no|sin|evita|evitar|quita|quitar|dont|avoid|without)\s+(?:\w+\s+){0,2}$/.test(contexto)) {
      continue;
    }

    detalles.push(detalle);
    if (detalles.length === 3) break;
  }

  return detalles;
}

export function construirPromptFachada(datos: DatosFachada): string {
  const numeroEnPalabras = NUMERO_PISOS_EN_INGLES[datos.numeroPisos] ?? String(datos.numeroPisos);
  const techo =
    datos.tipoTecho === "losa_aligerada"
      ? "flat concrete roof slab with parapet"
      : datos.tipoTecho === "inclinado_teja"
        ? "pitched roof with clay tiles"
        : datos.tipoTecho === "inclinado_calamina"
          ? "pitched roof with corrugated metal sheets"
          : "";
  const acabado =
    datos.nivelAcabado === "economico"
      ? "simple plastered walls, basic finishes"
      : datos.nivelAcabado === "premium"
        ? "high-end modern finishes, large glass windows, stone and wood details"
        : "painted walls, aluminum windows";
  const esquina =
    datos.esEsquina === true ? "corner house with windows on two sides" : "";
  const detallesPreferencias = resumirPreferencias(datos.preferencias);

  return [
    `Architectural photograph, full front facade of a ${numeroEnPalabras}-story single-family house, exactly ${numeroEnPalabras} floors, entire building visible from the street`,
    techo,
    acabado,
    esquina,
    ...detallesPreferencias,
    "urban neighborhood in Cajamarca Peru, Andean mountains in the background, daylight, realistic, high quality",
  ]
    .filter(Boolean)
    .join(", ");
}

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

  const prompt = construirPromptFachada({
    numeroPisos: requerimiento.numeroPisos,
    tipoTecho: requerimiento.tipoTecho,
    nivelAcabado: requerimiento.nivelAcabado,
    esEsquina: requerimiento.esEsquina,
    preferencias: requerimiento.preferencias,
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60_000);
  try {
    const respuesta = await ai.models.generateContent({
      model: "gemini-3.1-flash-image",
      contents: prompt,
      config: {
        responseModalities: ["IMAGE"],
        abortSignal: controller.signal,
        httpOptions: { timeout: 60_000 },
      },
    });
    const parteImagen = respuesta.candidates
      ?.flatMap((candidato) => candidato.content?.parts ?? [])
      .find((parte) => parte.inlineData?.data && parte.inlineData.mimeType);

    if (!parteImagen?.inlineData?.data || !parteImagen.inlineData.mimeType) {
      throw new Error("Gemini no devolvio datos de imagen en la respuesta.");
    }

    return NextResponse.json({
      imagenBase64: parteImagen.inlineData.data,
      mimeType: parteImagen.inlineData.mimeType,
    });
  } catch (error) {
    console.error("Error al generar la vista conceptual:", error);
    const errorImagen = controller.signal.aborted ? new Error("timeout") : error;
    return NextResponse.json({ error: mensajeErrorImagen(errorImagen) }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
