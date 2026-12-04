// src/lib/imagenesReferencia.ts
// Imágenes referenciales (ilustrativas) de viviendas, guardadas en public/referencias.
// Sustituyen a la generación con IA: no tienen costo ni dependen de internet.
//
// Nombre de archivo: {pisos}p-{esquina|normal}-{economico|estandar|premium}-{teja|losa|calamina}-{n}.{jpg|jpeg|png}
// Ejemplos: 1p-normal-economico-teja-1.jpg, 2p-esquina-premium-losa-2.png, 3p-normal-estandar-calamina-1.jpeg
// El techo es opcional (2p-normal-economico-1.jpg): sin él, la imagen sirve para cualquier techo.
// Sin acabado (2p-normal-1.jpg) solo sirve como respaldo.
// Solo JPG y PNG: son los formatos que el PDF puede incrustar.
import fs from "node:fs";
import path from "node:path";

export const CARPETA_REFERENCIAS = path.join(process.cwd(), "public", "referencias");

const PATRON_ARCHIVO =
  /^([1-3])p-(esquina|normal)(?:-(economico|estandar|premium))?-([\w.-]+)\.(jpe?g|png)$/i;

export type AcabadoImagen = "economico" | "estandar" | "premium";
export type TechoImagen = "teja" | "losa" | "calamina";

const TECHOS: TechoImagen[] = ["teja", "losa", "calamina"];

export type ImagenReferencia = {
  archivo: string;
  ruta: string;
  pisos: number;
  esquina: boolean;
  acabado: AcabadoImagen | null;
  techo: TechoImagen | null;
  formato: "jpg" | "png";
  mimeType: "image/jpeg" | "image/png";
};

export type DatosSeleccion = {
  id: string;
  numeroPisos: number;
  esEsquina: boolean | null;
  nivelAcabado?: string | null;
  tipoTecho?: string | null;
};

export function listarImagenesReferencia(
  carpeta: string = CARPETA_REFERENCIAS,
): ImagenReferencia[] {
  let nombres: string[];
  try {
    nombres = fs.readdirSync(carpeta);
  } catch {
    return [];
  }

  const imagenes: ImagenReferencia[] = [];
  for (const archivo of nombres.sort()) {
    const m = PATRON_ARCHIVO.exec(archivo);
    if (!m) continue;
    const esPng = m[5].toLowerCase() === "png";
    const partesSufijo = m[4].toLowerCase().split("-");
    imagenes.push({
      archivo,
      ruta: path.join(carpeta, archivo),
      pisos: Number(m[1]),
      esquina: m[2].toLowerCase() === "esquina",
      acabado: m[3] ? (m[3].toLowerCase() as AcabadoImagen) : null,
      techo: TECHOS.find((t) => partesSufijo.includes(t)) ?? null,
      formato: esPng ? "png" : "jpg",
      mimeType: esPng ? "image/png" : "image/jpeg",
    });
  }
  return imagenes;
}

// Hash simple y estable (FNV-1a): el mismo requerimiento siempre cae en la misma imagen,
// así la pantalla y el PDF muestran la misma, y requerimientos distintos varían.
function indiceEstable(clave: string, total: number): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < clave.length; i++) {
    h ^= clave.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h % total;
}

function normalizarAcabado(nivel: string | null | undefined): AcabadoImagen {
  return nivel === "economico" || nivel === "premium" ? nivel : "estandar";
}

function techoDeRequerimiento(tipoTecho: string | null | undefined): TechoImagen | null {
  if (tipoTecho === "losa_aligerada") return "losa";
  if (tipoTecho === "inclinado_teja") return "teja";
  if (tipoTecho === "inclinado_calamina") return "calamina";
  return null;
}

// Elige una imagen según pisos, esquina y acabado. Orden de respaldo:
// 1) pisos + esquina + acabado, 2) pisos + acabado, 3) pisos + esquina, 4) solo pisos.
// Dentro del primer grupo que tenga imágenes, prefiere las del mismo techo si existen.
// Nunca devuelve una imagen de otro número de pisos (sería engañoso).
export function elegirImagenReferencia(
  datos: DatosSeleccion,
  carpeta: string = CARPETA_REFERENCIAS,
): ImagenReferencia | null {
  const imagenes = listarImagenesReferencia(carpeta);
  if (imagenes.length === 0) return null;

  const pisos = Math.min(3, Math.max(1, Math.round(datos.numeroPisos)));
  const esquina = datos.esEsquina === true;
  const acabado = normalizarAcabado(datos.nivelAcabado);
  const techo = techoDeRequerimiento(datos.tipoTecho);

  const delPiso = imagenes.filter((i) => i.pisos === pisos);
  const niveles = [
    delPiso.filter((i) => i.esquina === esquina && i.acabado === acabado),
    delPiso.filter((i) => i.acabado === acabado),
    delPiso.filter((i) => i.esquina === esquina),
    delPiso,
  ];
  const candidatas = niveles.find((n) => n.length > 0);
  if (!candidatas) return null;

  const conTecho = techo ? candidatas.filter((i) => i.techo === techo) : [];
  const grupo = conTecho.length > 0 ? conTecho : candidatas;

  return grupo[indiceEstable(datos.id, grupo.length)];
}

export function leerImagenReferencia(imagen: ImagenReferencia): Buffer {
  return fs.readFileSync(imagen.ruta);
}

const TEXTO_ACABADO: Record<AcabadoImagen, string> = {
  economico: "económico",
  estandar: "estándar",
  premium: "premium",
};

export function descripcionImagenReferencia(imagen: ImagenReferencia): string {
  const pisos = imagen.pisos === 1 ? "1 piso" : `${imagen.pisos} pisos`;
  const esquina = imagen.esquina ? " en esquina" : "";
  const acabado = imagen.acabado ? ` con acabado ${TEXTO_ACABADO[imagen.acabado]}` : "";
  const techo = imagen.techo ? ` y techo de ${imagen.techo}` : "";
  return `Imagen referencial ilustrativa de una vivienda de ${pisos}${esquina}${acabado}${techo}. No corresponde a un diseño del proyecto.`;
}
