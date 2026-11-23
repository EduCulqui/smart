import { OCUPACION_LOTE } from "./reglas";

export const CONSTANTES_METRADO = {
  alturaMuroLibreM: 2.4,
  // Espesor estructural referencial de losa aligerada de vivienda, en metros.
  espesorLosaM: 0.2,
  // Fracción del espesor que corresponde al volumen sólido de concreto (nervios y capa).
  factorVolumenEquivalenteLosa: 0.8,
  desperdicioConcreto: 0.07,
  desperdicioAcero: 0.07,
  desperdicioAlbanileria: 0.08,
  desperdicioAcabados: 0.07,
  desperdicioInstalaciones: 0.07,
  areaMinimaM2: {
    dormitorio: 9,
    bano: 3.5,
    cocina: 6,
    sala: 12,
    comedor: 8,
    cochera: 15,
    patio: 6,
    escalera: 4,
    lavanderia: 3.5,
    otro: 6,
  },
  concretoPorM3: {
    bolsasCemento: 9,
    arenaGruesaM3: 0.56,
    piedraChancadaM3: 0.78,
    aguaM3: 0.18,
  },
  // Ratio preliminar típico para vivienda; verificar con el diseño estructural.
  aceroKgPorM2: 40,
  proporcionAcero: {
    "3/8": 0.4,
    "1/2": 0.4,
    "5/8": 0.2,
  },
  ladrillosKingKongPorM2: 39,
  ladrillosTechoPorM2: 8.5,
  morteroAsentadoM3PorM2: 0.02,
  tarrajeoEspesorM: 0.015,
  galonesPinturaPorM2DosManos: 1 / 30,
  metrosCablePorPunto: 18,
  coberturaTechoInclinado: 1.08,
  factorInclinacionTecho: 1.08,
  alturaPisoDefaultM: 2.4,
  proporcionPerimetroExpuestoEsquina: 1,
  proporcionPerimetroExpuestoRegular: 0.75,
} as const;

export const PRECIOS_REFERENCIALES: Record<string, number> = {
  concretoReferencia: 0,
  cemento: 34,
  arenaGruesa: 75,
  piedraChancada: 110,
  agua: 6,
  acero: 6.5,
  alambre: 7.5,
  ladrillo: 1.2,
  arenaFina: 60,
  ladrilloTecho: 4.5,
  pintura: 45,
  ceramico: 35,
  porcelanato: 65,
  laminado: 45,
  zocalo: 12,
  puerta: 280,
  ventana: 350,
  tuberiaAgua: 15,
  tuberiaDesague: 18,
  cable: 2.5,
  puntoLuz: 35,
  tomacorriente: 25,
  cubiertaInclinada: 75,
  estructuraTechoMadera: 150,
  coberturaTeja: 110,
  coberturaCalamina: 45,
};

// Referencias de precios editables por nivel; confirmar con proveedores locales.
export const PRECIOS_ACABADOS_POR_NIVEL = {
  economico: {
    pisoSeco: 45,
    pisoHumedo: 30,
    pintura: 34,
    zocalo: 8,
  },
  estandar: {
    pisoSeco: 65,
    pisoHumedo: 35,
    pintura: 45,
    zocalo: 12,
  },
  premium: {
    pisoSeco: 95,
    pisoHumedo: 55,
    pintura: 65,
    zocalo: 20,
  },
} as const;

const FACTOR_VOLUMEN_SECO_MORTERO = 1.33;
const DENSIDAD_CEMENTO_KG_M3 = 1440;
const PESO_BOLSA_CEMENTO_KG = 42.5;
const KG_ACERO_POR_METRO = {
  "3/8": 0.56,
  "1/2": 0.994,
  "5/8": 1.552,
} as const;

type TipoAmbiente =
  | "dormitorio"
  | "bano"
  | "cocina"
  | "sala"
  | "comedor"
  | "cochera"
  | "patio"
  | "escalera"
  | "lavanderia"
  | "otro";

type DefinicionAmbiente = {
  tipo: TipoAmbiente;
  nombre: string;
  aliases: string;
  areaM2: number;
  cerrado: boolean;
  exterior?: boolean;
  azotea?: boolean;
};

type Ambiente = {
  tipo: TipoAmbiente;
  nombre: string;
  areaM2: number;
  cerrado: boolean;
  exterior: boolean;
  azotea: boolean;
  piso: number;
};

export type EntradaMetradoMateriales = {
  anchoTerreno: number;
  largoTerreno: number;
  numeroPisos: number;
  ambientes: string;
  preferencias: string;
  alturaPiso?: number | null;
  tipoTecho?: string | null;
  nivelAcabado?: string | null;
  esEsquina?: boolean | null;
};

export type ItemMetrado = {
  partida: string;
  descripcion: string;
  unidad: string;
  cantidad: number;
  precioUnitario: number;
  parcial: number;
  criterio: string;
};

export type ResumenMetrado = {
  partida: string;
  subtotal: number;
};

export type ResumenPiso = {
  piso: number;
  areaTechadaM2: number;
  perimetroExteriorMl: number;
  perimetroExpuestoMl: number;
  muroInteriorMl: number;
  muroTotalM2: number;
};

export type ResultadoMetrado = {
  items: ItemMetrado[];
  resumen: ResumenMetrado[];
  pisos: ResumenPiso[];
  advertencias: string[];
  supuestos: string[];
  areaAmbientesM2: number;
  areaTerrenoM2: number;
  ocupacionLote: number;
  areaProgramadaM2: number;
  areaObraUsadaM2: number;
  ambientesEscalados: boolean;
  areaConstruibleM2: number;
  areaTechadaM2: number;
  alturaPisoM: number;
  esEsquina: boolean;
  nivelAcabado: "economico" | "estandar" | "premium";
  tipoTecho: "losa_aligerada" | "inclinado_teja" | "inclinado_calamina";
  totalMateriales: number;
};

const DEFINICIONES_AMBIENTES: DefinicionAmbiente[] = [
  {
    tipo: "dormitorio",
    nombre: "Dormitorio",
    aliases: "dormitorios?|habitaciones?|cuartos?",
    areaM2: CONSTANTES_METRADO.areaMinimaM2.dormitorio,
    cerrado: true,
  },
  {
    tipo: "bano",
    nombre: "Baño",
    aliases: "banos?",
    areaM2: CONSTANTES_METRADO.areaMinimaM2.bano,
    cerrado: true,
  },
  {
    tipo: "cocina",
    nombre: "Cocina",
    aliases: "cocinas?",
    areaM2: CONSTANTES_METRADO.areaMinimaM2.cocina,
    cerrado: true,
  },
  {
    tipo: "sala",
    nombre: "Sala",
    aliases: "salas?|estar",
    areaM2: CONSTANTES_METRADO.areaMinimaM2.sala,
    cerrado: false,
  },
  {
    tipo: "comedor",
    nombre: "Comedor",
    aliases: "comedores?",
    areaM2: CONSTANTES_METRADO.areaMinimaM2.comedor,
    cerrado: false,
  },
  {
    tipo: "cochera",
    nombre: "Cochera",
    aliases: "cocheras?|garajes?",
    areaM2: CONSTANTES_METRADO.areaMinimaM2.cochera,
    cerrado: true,
  },
  {
    tipo: "patio",
    nombre: "Patio",
    aliases: "patios?|terrazas?",
    areaM2: CONSTANTES_METRADO.areaMinimaM2.patio,
    cerrado: false,
    exterior: true,
  },
  {
    tipo: "patio",
    nombre: "Azotea",
    aliases: "azoteas?",
    areaM2: 8,
    cerrado: false,
    exterior: true,
    azotea: true,
  },
  {
    tipo: "escalera",
    nombre: "Escalera",
    aliases: "escaleras?",
    areaM2: CONSTANTES_METRADO.areaMinimaM2.escalera,
    cerrado: false,
  },
  {
    tipo: "lavanderia",
    nombre: "Lavandería",
    aliases: "lavanderias?|area de lavado",
    areaM2: CONSTANTES_METRADO.areaMinimaM2.lavanderia,
    cerrado: true,
  },
];

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function leerAmbientes(ambientesJson: string): { ambientes: string[]; valido: boolean } {
  try {
    const datos: unknown = JSON.parse(ambientesJson);
    if (!Array.isArray(datos)) {
      return { ambientes: [], valido: false };
    }

    return {
      ambientes: datos.filter((ambiente): ambiente is string => typeof ambiente === "string"),
      valido: datos.every((ambiente) => typeof ambiente === "string"),
    };
  } catch {
    return { ambientes: [], valido: false };
  }
}

export function parsearAmbientesSeguro(ambientesJson: string): string[] {
  return leerAmbientes(ambientesJson).ambientes;
}

function extraerAmbientes(textos: string[], preferencias: string): Ambiente[] {
  const ambientes: Ambiente[] = [];

  for (const texto of textos) {
    const normalizado = normalizar(texto);
    let reconocidos = 0;

    for (const definicion of DEFINICIONES_AMBIENTES) {
      const patron = new RegExp(
        `\\b(\\d+)\\s*(?:${definicion.aliases})\\b|\\b(?:${definicion.aliases})\\b`,
        "g",
      );
      const coincidencias = [...normalizado.matchAll(patron)];

      for (const coincidencia of coincidencias) {
        const cantidad = Math.max(1, Number(coincidencia[1]) || 1);
        reconocidos += cantidad;
        for (let i = 0; i < cantidad; i += 1) {
          ambientes.push({
            tipo: definicion.tipo,
            nombre: definicion.nombre,
            areaM2: definicion.areaM2,
            cerrado: definicion.cerrado,
            exterior: definicion.exterior ?? false,
            azotea: definicion.azotea ?? false,
            piso: 0,
          });
        }
      }
    }

    if (reconocidos === 0 && normalizado.trim()) {
      const cantidadIndicada = Number(normalizado.match(/^\s*(\d+)/)?.[1]) || 1;
      for (let i = 0; i < cantidadIndicada; i += 1) {
        ambientes.push({
          tipo: "otro",
          nombre: texto.trim() || "Otro ambiente",
          areaM2: CONSTANTES_METRADO.areaMinimaM2.otro,
          cerrado: true,
          exterior: false,
          azotea: false,
          piso: 0,
        });
      }
    }
  }

  const preferenciasNorm = normalizar(preferencias);
  const permiteAgregar = (palabra: string): boolean =>
    new RegExp(`\\b${palabra}\\b`).test(preferenciasNorm) &&
    !new RegExp(`\\b(?:sin|no quiero|no necesito)\\s+${palabra}\\b`).test(preferenciasNorm);

  if (!ambientes.some((ambiente) => ambiente.tipo === "cochera") && permiteAgregar("cochera")) {
    ambientes.push({
      tipo: "cochera",
      nombre: "Cochera (preferencia)",
      areaM2: CONSTANTES_METRADO.areaMinimaM2.cochera,
      cerrado: true,
      exterior: false,
      azotea: false,
      piso: 0,
    });
  }

  if (
    !ambientes.some((ambiente) => ambiente.azotea) &&
    new RegExp("\\bazoteas?\\b").test(preferenciasNorm)
  ) {
    ambientes.push({
      tipo: "patio",
      nombre: "Azotea (preferencia)",
      areaM2: 8,
      cerrado: false,
      exterior: true,
      azotea: true,
      piso: 0,
    });
  }

  return ambientes;
}

function distribuirAmbientes(ambientes: Ambiente[], numeroPisos: number): void {
  let indiceDormitorio = 0;
  let banosEnPrimerPiso = false;
  const pisosAltos = Math.max(1, numeroPisos - 1);

  for (const ambiente of ambientes) {
    if (ambiente.azotea) {
      ambiente.piso = numeroPisos - 1;
    } else if (ambiente.tipo === "dormitorio" && numeroPisos > 1) {
      ambiente.piso = 1 + (indiceDormitorio % pisosAltos);
      indiceDormitorio += 1;
    } else if (ambiente.tipo === "bano" && numeroPisos > 1) {
      ambiente.piso = banosEnPrimerPiso ? numeroPisos - 1 : 0;
      banosEnPrimerPiso = true;
    } else {
      ambiente.piso = 0;
    }
  }

  if (numeroPisos > 1 && !ambientes.some((ambiente) => ambiente.tipo === "escalera")) {
    ambientes.push({
      tipo: "escalera",
      nombre: "Escalera (estimada)",
      areaM2: CONSTANTES_METRADO.areaMinimaM2.escalera,
      cerrado: false,
      exterior: false,
      azotea: false,
      piso: 0,
    });
  }
}

function inferirAcabado(preferencias: string): ResultadoMetrado["nivelAcabado"] {
  const texto = normalizar(preferencias);
  if (/\b(premium|lujo|alta gama)\b/.test(texto)) return "premium";
  if (/\b(economico|economica|basico|basica|ahorro)\b/.test(texto)) return "economico";
  return "estandar";
}

function inferirTecho(preferencias: string): ResultadoMetrado["tipoTecho"] {
  const texto = normalizar(preferencias);
  if (/\b(calamina|metalico)\b/.test(texto)) return "inclinado_calamina";
  if (/\b(teja|inclinado|a dos aguas)\b/.test(texto)) return "inclinado_teja";
  return "losa_aligerada";
}

function esTipoTecho(value: string | null | undefined): value is ResultadoMetrado["tipoTecho"] {
  return (
    value === "losa_aligerada" ||
    value === "inclinado_teja" ||
    value === "inclinado_calamina"
  );
}

function esNivelAcabado(
  value: string | null | undefined,
): value is ResultadoMetrado["nivelAcabado"] {
  return value === "economico" || value === "estandar" || value === "premium";
}

function redondearCantidad(cantidad: number, unidad: string): number {
  if (["und", "bolsa", "varilla", "galón", "punto"].includes(unidad)) {
    return Math.ceil(cantidad);
  }
  if (unidad === "kg") return Math.ceil(cantidad * 10) / 10;
  return Math.ceil(cantidad * 100) / 100;
}

function calcularPuntosToma(tipo: TipoAmbiente): number {
  const puntosPorTipo: Record<TipoAmbiente, number> = {
    dormitorio: 3,
    bano: 1,
    cocina: 4,
    sala: 4,
    comedor: 2,
    cochera: 2,
    patio: 1,
    escalera: 1,
    lavanderia: 2,
    otro: 2,
  };
  return puntosPorTipo[tipo];
}

export function calcularMetradoMateriales(
  requerimiento: EntradaMetradoMateriales,
): ResultadoMetrado {
  const { anchoTerreno, largoTerreno, numeroPisos } = requerimiento;
  if (
    !Number.isFinite(anchoTerreno) ||
    !Number.isFinite(largoTerreno) ||
    anchoTerreno <= 0 ||
    largoTerreno <= 0 ||
    !Number.isInteger(numeroPisos) ||
    numeroPisos < 1
  ) {
    throw new Error("Las dimensiones del terreno y el número de pisos no son válidos.");
  }
  if (
    requerimiento.alturaPiso !== null &&
    requerimiento.alturaPiso !== undefined &&
    (!Number.isFinite(requerimiento.alturaPiso) ||
      requerimiento.alturaPiso < 2.4 ||
      requerimiento.alturaPiso > 3.5)
  ) {
    throw new Error("La altura libre de piso debe estar entre 2.40 y 3.50 m.");
  }

  const preferencias = typeof requerimiento.preferencias === "string" ? requerimiento.preferencias : "";
  const preferenciasNorm = normalizar(preferencias);
  const esquinaEnPreferencias = /\besquina\b/.test(preferenciasNorm);
  const esEsquina = requerimiento.esEsquina ?? esquinaEnPreferencias;
  const ocupacion = OCUPACION_LOTE;
  const nivelAcabado = esNivelAcabado(requerimiento.nivelAcabado)
    ? requerimiento.nivelAcabado
    : inferirAcabado(preferencias);
  const tipoTecho = esTipoTecho(requerimiento.tipoTecho)
    ? requerimiento.tipoTecho
    : inferirTecho(preferencias);
  const alturaPisoIndicada = requerimiento.alturaPiso;
  const alturaPisoM = alturaPisoIndicada ?? CONSTANTES_METRADO.alturaPisoDefaultM;
  const alturaMuroTotalM = alturaPisoM + CONSTANTES_METRADO.espesorLosaM;
  const acabado = PRECIOS_ACABADOS_POR_NIVEL[nivelAcabado];
  const techoInferido = inferirTecho(preferencias);
  const acabadoInferido = inferirAcabado(preferencias);
  const lecturaAmbientes = leerAmbientes(requerimiento.ambientes);
  const ambientes = extraerAmbientes(lecturaAmbientes.ambientes, preferencias);
  distribuirAmbientes(ambientes, numeroPisos);

  const advertencias: string[] = [];
  const supuestos: string[] = [
    `Ocupación del lote asumida: ${Math.round(ocupacion * 100)}%; validar con los parámetros urbanísticos y retiros municipales.`,
    `Áreas mínimas paramétricas editables: dormitorio ${CONSTANTES_METRADO.areaMinimaM2.dormitorio} m², baño ${CONSTANTES_METRADO.areaMinimaM2.bano} m², cocina ${CONSTANTES_METRADO.areaMinimaM2.cocina} m², sala ${CONSTANTES_METRADO.areaMinimaM2.sala} m². Son criterios preliminares con referencia general al RNE A.010 y A.020; no se presentan como mínimos normativos.`,
    `Altura libre de muro ${alturaPisoM.toFixed(2)} m y altura equivalente con losa ${alturaMuroTotalM.toFixed(2)} m.`,
    "La diferencia entre el área programada y el área de obra se distribuye proporcionalmente entre los ambientes; los perímetros se estiman con planta rectangular.",
    "Perímetro exterior estimado con planta rectangular y proporción del terreno; no sustituye un plano arquitectónico.",
    `Desperdicios paramétricos: concreto y acero ${Math.round(CONSTANTES_METRADO.desperdicioConcreto * 100)}%, albañilería ${Math.round(CONSTANTES_METRADO.desperdicioAlbanileria * 100)}%, acabados e instalaciones ${Math.round(CONSTANTES_METRADO.desperdicioAcabados * 100)}%.`,
    `Nivel de acabado: ${nivelAcabado}; la tabla de precios unitarios de acabados usa este nivel.`,
    `Techo: ${tipoTecho.replaceAll("_", " ")}; factor de inclinación ${CONSTANTES_METRADO.factorInclinacionTecho}.`,
    `La esquina ${esEsquina ? "sí" : "no"} controla el perímetro expuesto estimado y el incremento de ventanas; no modifica la ocupación única del lote.`,
    "Las puertas se cuentan a razón de una por ambiente cerrado; ventanas, a razón de una por cada 5 m de perímetro exterior, con una adicional por piso si se indica esquina.",
    "Precios unitarios referenciales en soles (S/) editables; no incluyen mano de obra ni gastos generales y no reemplazan ni modifican el rango presupuestal existente.",
  ];
  supuestos.push(
    alturaPisoIndicada !== null && alturaPisoIndicada !== undefined
      ? `Indicado por el usuario: altura libre de piso ${alturaPisoM.toFixed(2)} m.`
      : `No indicado por el usuario; se usó el valor por defecto: altura libre ${alturaPisoM.toFixed(2)} m.`,
    esTipoTecho(requerimiento.tipoTecho)
      ? `Indicado por el usuario: tipo de techo ${tipoTecho.replaceAll("_", " ")}.`
      : techoInferido !== "losa_aligerada"
        ? `No indicado como campo estructurado; por compatibilidad hacia atrás se infirió ${tipoTecho.replaceAll("_", " ")} de las preferencias.`
        : "No indicado por el usuario; se usó el valor por defecto: losa aligerada.",
    esNivelAcabado(requerimiento.nivelAcabado)
      ? `Indicado por el usuario: nivel de acabado ${nivelAcabado}.`
      : acabadoInferido !== "estandar"
        ? `No indicado como campo estructurado; por compatibilidad hacia atrás se infirió el nivel ${nivelAcabado} de las preferencias.`
        : "No indicado por el usuario; se usó el valor por defecto: estándar.",
    requerimiento.esEsquina !== null && requerimiento.esEsquina !== undefined
      ? `Indicado por el usuario: terreno de esquina ${esEsquina ? "sí" : "no"}.`
      : esquinaEnPreferencias
        ? "No indicado como campo estructurado; por compatibilidad hacia atrás se infirió que el terreno es de esquina a partir de las preferencias."
        : "No indicado por el usuario; se usó el valor por defecto: no es terreno de esquina.",
  );

  if (!lecturaAmbientes.valido) {
    advertencias.push(
      "No se pudo interpretar íntegramente el JSON de ambientes; se usaron solo los ambientes legibles para este metrado.",
    );
  }
  if (ambientes.length === 0) {
    advertencias.push("No se identificaron ambientes para cuantificar; las cantidades de acabados e instalaciones pueden resultar nulas.");
  }

  const areaTerreno = anchoTerreno * largoTerreno;
  const areaObraUsadaM2 = areaTerreno * OCUPACION_LOTE * numeroPisos;
  const areasBasePorPiso = Array.from({ length: numeroPisos }, (_, piso) =>
    ambientes
      .filter((ambiente) => ambiente.piso === piso)
      .reduce((total, ambiente) => total + ambiente.areaM2, 0),
  );
  const areaProgramadaM2 = areasBasePorPiso.reduce((total, area) => total + area, 0);
  const ambientesEscalados = areaProgramadaM2 > areaObraUsadaM2;
  if (ambientesEscalados) {
    advertencias.push(
      `Los ambientes solicitados requieren ${areaProgramadaM2.toFixed(2)} m² y el terreno permite ${areaObraUsadaM2.toFixed(2)} m² construibles (${Math.round(ocupacion * 100)}% de ocupación por ${numeroPisos} piso(s)); las áreas se escalaron proporcionalmente para no exceder ese límite.`,
    );
  }

  const factorEscala = areaProgramadaM2 > 0 ? areaObraUsadaM2 / areaProgramadaM2 : 1;
  ambientes.forEach((ambiente) => {
    ambiente.areaM2 *= factorEscala;
  });
  const areasTechadasPorPiso =
    areaProgramadaM2 > 0
      ? areasBasePorPiso.map((area) => area * factorEscala)
      : Array.from({ length: numeroPisos }, () => areaObraUsadaM2 / numeroPisos);

  const resumenPisos: ResumenPiso[] = areasTechadasPorPiso.map((areaTechadaM2, piso) => {
    const perimetroExteriorMl =
      areaTechadaM2 > 0
        ? 4 * Math.sqrt(areaTechadaM2 * (anchoTerreno / largoTerreno))
        : 0;
    const ambientesInterior = ambientes.filter(
      (ambiente) => ambiente.piso === piso && !ambiente.exterior,
    );
    const muroInteriorMl =
      ambientesInterior.reduce((total, ambiente) => total + 4 * Math.sqrt(ambiente.areaM2), 0) *
      0.5;
    const muroTotalM2 = (perimetroExteriorMl + muroInteriorMl) * alturaMuroTotalM;
    return {
      piso: piso + 1,
      areaTechadaM2,
      perimetroExteriorMl,
      perimetroExpuestoMl:
        perimetroExteriorMl *
        (esEsquina
          ? CONSTANTES_METRADO.proporcionPerimetroExpuestoEsquina
          : CONSTANTES_METRADO.proporcionPerimetroExpuestoRegular),
      muroInteriorMl,
      muroTotalM2,
    };
  });

  const areaTechadaM2 = areasTechadasPorPiso.reduce((total, area) => total + area, 0);
  const murosBrutosM2 = resumenPisos.reduce((total, piso) => total + piso.muroTotalM2, 0);
  const puertas = ambientes.filter((ambiente) => ambiente.cerrado).length;
  const ventanas = resumenPisos.reduce(
    (total, piso) =>
      total +
      (piso.perimetroExteriorMl > 0
        ? Math.ceil(piso.perimetroExteriorMl / 5) + (esEsquina ? 1 : 0)
        : 0),
    0,
  );
  const areaVanosM2 = puertas * 0.9 * 2.1 + ventanas * 1.2;
  const murosNetosM2 = Math.max(0, murosBrutosM2 - areaVanosM2);
  const areaAzoteaM2 = ambientes
    .filter((ambiente) => ambiente.azotea)
    .reduce((total, ambiente) => total + ambiente.areaM2, 0);
  const areaLosaM2 =
    (    tipoTecho === "losa_aligerada"
      ? areaTechadaM2
      : areasTechadasPorPiso.slice(0, -1).reduce((total, area) => total + area, 0)) +
    areaAzoteaM2;
  const areaTechoInclinadoM2 =
    tipoTecho !== "losa_aligerada" && numeroPisos > 0
      ? (areasTechadasPorPiso[numeroPisos - 1] ?? 0) * CONSTANTES_METRADO.factorInclinacionTecho
      : 0;

  const porPisoAmbientes = resumenPisos.map((piso) =>
    ambientes.filter((ambiente) => ambiente.piso === piso.piso - 1),
  );
  const perimetroInteriorPisoCero =
    porPisoAmbientes[0]?.reduce(
      (total, ambiente) =>
        total + (ambiente.exterior ? 0 : 4 * Math.sqrt(ambiente.areaM2)),
      0,
    ) ?? 0;
  const perimetroCimentacion =
    (resumenPisos[0]?.perimetroExteriorMl ?? 0) + perimetroInteriorPisoCero * 0.5;
  const cantidadColumnas =
    areaTechadaM2 > 0
      ? Math.max(
          4,
          Math.ceil((resumenPisos[0]?.perimetroExteriorMl ?? 0) / 4) +
            Math.ceil((areasTechadasPorPiso[0] ?? 0) / 20),
        )
      : 0;
  const volumenZapatasM3 = cantidadColumnas * 1 * 1 * 0.4;
  const volumenCimientoM3 = perimetroCimentacion * 0.25 * 0.5;
  const volumenColumnasM3 =
    cantidadColumnas * 0.25 * 0.25 * alturaMuroTotalM * numeroPisos;
  const longitudVigasMl = resumenPisos.reduce(
    (total, piso) => total + piso.perimetroExteriorMl + piso.muroInteriorMl * 0.4,
    0,
  );
  const volumenVigasM3 = longitudVigasMl * 0.25 * 0.2;
  const volumenLosaM3 =
    areaLosaM2 *
    CONSTANTES_METRADO.espesorLosaM *
    CONSTANTES_METRADO.factorVolumenEquivalenteLosa;
  const factorDesperdicioConcreto = 1 + CONSTANTES_METRADO.desperdicioConcreto;
  const volumenesConcreto = {
    zapatas: volumenZapatasM3 * factorDesperdicioConcreto,
    cimiento: volumenCimientoM3 * factorDesperdicioConcreto,
    columnas: volumenColumnasM3 * factorDesperdicioConcreto,
    vigas: volumenVigasM3 * factorDesperdicioConcreto,
    losa: volumenLosaM3 * factorDesperdicioConcreto,
  };
  const volumenConcretoM3 = Object.values(volumenesConcreto).reduce(
    (total, volumen) => total + volumen,
    0,
  );
  const totalAceroKg = areaTechadaM2 * CONSTANTES_METRADO.aceroKgPorM2 *
    (1 + CONSTANTES_METRADO.desperdicioAcero);
  const superficieTarrajeoM2 = murosNetosM2 * 2;
  const volumenMorteroAsentadoM3 =
    murosNetosM2 * CONSTANTES_METRADO.morteroAsentadoM3PorM2 *
    (1 + CONSTANTES_METRADO.desperdicioAlbanileria);
  const volumenMorteroTarrajeoM3 =
    superficieTarrajeoM2 *
    CONSTANTES_METRADO.tarrajeoEspesorM *
    (1 + CONSTANTES_METRADO.desperdicioAcabados);
  const bolsasMorteroAsentado =
    volumenMorteroAsentadoM3 *
    FACTOR_VOLUMEN_SECO_MORTERO *
    (1 / 6) *
    DENSIDAD_CEMENTO_KG_M3 /
    PESO_BOLSA_CEMENTO_KG;
  const arenaFinaAsentadoM3 =
    volumenMorteroAsentadoM3 * FACTOR_VOLUMEN_SECO_MORTERO * (5 / 6);
  const bolsasCementoTarrajeo =
    volumenMorteroTarrajeoM3 *
    FACTOR_VOLUMEN_SECO_MORTERO *
    (1 / 6) *
    DENSIDAD_CEMENTO_KG_M3 /
    PESO_BOLSA_CEMENTO_KG;
  const arenaFinaTarrajeoM3 =
    volumenMorteroTarrajeoM3 * FACTOR_VOLUMEN_SECO_MORTERO * (5 / 6);
  const bolsasCementoConcreto =
    volumenConcretoM3 * CONSTANTES_METRADO.concretoPorM3.bolsasCemento;
  const ladrillosKingKong =
    murosNetosM2 *
    CONSTANTES_METRADO.ladrillosKingKongPorM2 *
    (1 + CONSTANTES_METRADO.desperdicioAlbanileria);
  const unidadesLadrilloTecho =
    areaLosaM2 *
    CONSTANTES_METRADO.ladrillosTechoPorM2 *
    (1 + CONSTANTES_METRADO.desperdicioAlbanileria);
  const areaPisosCeramicos = ambientes
    .filter((ambiente) => ["bano", "cocina", "patio", "lavanderia"].includes(ambiente.tipo))
    .reduce((total, ambiente) => total + ambiente.areaM2, 0);
  const areaPisosOtros = Math.max(
    0,
    areaTechadaM2 - areaPisosCeramicos,
  );
  const perimetroZocalosMl = ambientes
    .filter((ambiente) => !ambiente.exterior)
    .reduce((total, ambiente) => total + 4 * Math.sqrt(ambiente.areaM2), 0);
  const areaPinturaM2 = superficieTarrajeoM2 + areaTechadaM2;
  const cantidadPuntosLuz = ambientes.length;
  const cantidadTomacorrientes = ambientes.reduce(
    (total, ambiente) => total + calcularPuntosToma(ambiente.tipo),
    0,
  );
  const longitudAguaMl =
    ambientes.filter((ambiente) => ambiente.tipo === "bano").length * 12 +
    ambientes.filter((ambiente) => ambiente.tipo === "cocina").length * 8 +
    ambientes.filter((ambiente) => ambiente.tipo === "lavanderia").length * 5;
  const longitudDesagueMl =
    ambientes.filter((ambiente) => ambiente.tipo === "bano").length * 8 +
    ambientes.filter((ambiente) => ambiente.tipo === "cocina").length * 4 +
    ambientes.filter((ambiente) => ambiente.tipo === "lavanderia").length * 4;

  const items: ItemMetrado[] = [];
  const agregar = (
    partida: string,
    descripcion: string,
    unidad: string,
    cantidad: number,
    precioUnitario: number,
    criterio: string,
  ): void => {
    const cantidadRedondeada = redondearCantidad(cantidad, unidad);
    if (!Number.isFinite(cantidadRedondeada) || cantidadRedondeada <= 0) return;
    items.push({
      partida,
      descripcion,
      unidad,
      cantidad: cantidadRedondeada,
      precioUnitario,
      parcial: cantidadRedondeada * precioUnitario,
      criterio,
    });
  };
  const criterioConcreto =
    "Volumen geométrico estimado; valorizado mediante sus insumos desglosados para evitar doble conteo.";
  const factorMorteroCemento =
    FACTOR_VOLUMEN_SECO_MORTERO * (1 / 6) * DENSIDAD_CEMENTO_KG_M3 / PESO_BOLSA_CEMENTO_KG;

  agregar("Estructura", "Concreto f'c=210 — zapatas", "m³", volumenesConcreto.zapatas, PRECIOS_REFERENCIALES.concretoReferencia, `${cantidadColumnas} zapatas de 1.00 × 1.00 × 0.40 m; incluye 7% de desperdicio. ${criterioConcreto}`);
  agregar("Estructura", "Concreto f'c=210 — cimiento corrido", "m³", volumenesConcreto.cimiento, PRECIOS_REFERENCIALES.concretoReferencia, `${perimetroCimentacion.toFixed(2)} ml × 0.25 × 0.50 m; incluye 7% de desperdicio. ${criterioConcreto}`);
  agregar("Estructura", "Concreto f'c=210 — columnas", "m³", volumenesConcreto.columnas, PRECIOS_REFERENCIALES.concretoReferencia, `${cantidadColumnas} columnas de 0.25 × 0.25 m por ${numeroPisos} piso(s); incluye 7% de desperdicio. ${criterioConcreto}`);
  agregar("Estructura", "Concreto f'c=210 — vigas", "m³", volumenesConcreto.vigas, PRECIOS_REFERENCIALES.concretoReferencia, `${longitudVigasMl.toFixed(2)} ml estimados × 0.25 × 0.20 m; incluye 7% de desperdicio. ${criterioConcreto}`);
  agregar("Estructura", "Concreto f'c=210 — losa aligerada", "m³", volumenesConcreto.losa, PRECIOS_REFERENCIALES.concretoReferencia, `${areaLosaM2.toFixed(2)} m² × ${CONSTANTES_METRADO.espesorLosaM.toFixed(2)} m de espesor × factor equivalente ${CONSTANTES_METRADO.factorVolumenEquivalenteLosa.toFixed(2)}; incluye 7% de desperdicio. ${criterioConcreto}`);
  agregar("Estructura", "Cemento para concreto (bolsa 42.5 kg)", "bolsa", bolsasCementoConcreto, PRECIOS_REFERENCIALES.cemento, `${volumenConcretoM3.toFixed(2)} m³ × ${CONSTANTES_METRADO.concretoPorM3.bolsasCemento} bolsas/m³; volumen con desperdicio.`);
  agregar("Estructura", "Arena gruesa para concreto", "m³", volumenConcretoM3 * CONSTANTES_METRADO.concretoPorM3.arenaGruesaM3, PRECIOS_REFERENCIALES.arenaGruesa, "Dosificación referencial de 0.56 m³ por m³ de concreto; volumen de concreto incluye 7% de desperdicio.");
  agregar("Estructura", "Piedra chancada", "m³", volumenConcretoM3 * CONSTANTES_METRADO.concretoPorM3.piedraChancadaM3, PRECIOS_REFERENCIALES.piedraChancada, "Dosificación referencial de 0.78 m³ por m³ de concreto; volumen de concreto incluye 7% de desperdicio.");
  agregar("Estructura", "Agua para concreto", "m³", volumenConcretoM3 * CONSTANTES_METRADO.concretoPorM3.aguaM3, PRECIOS_REFERENCIALES.agua, "Dosificación referencial de 180 litros por m³ de concreto.");
  for (const diametro of ["3/8", "1/2", "5/8"] as const) {
    const aceroKg = totalAceroKg * CONSTANTES_METRADO.proporcionAcero[diametro];
    agregar("Estructura", `Acero corrugado ${diametro}"`, "kg", aceroKg, PRECIOS_REFERENCIALES.acero, `${areaTechadaM2.toFixed(2)} m² × ${CONSTANTES_METRADO.aceroKgPorM2} kg/m² × proporción ${Math.round(CONSTANTES_METRADO.proporcionAcero[diametro] * 100)}%; incluye 7% de desperdicio.`);
    agregar("Estructura", `Varilla ${diametro}" × 9 m`, "varilla", aceroKg / (KG_ACERO_POR_METRO[diametro] * 9), 0, `${aceroKg.toFixed(1)} kg ÷ (${KG_ACERO_POR_METRO[diametro]} kg/ml × 9 ml); cantidad informativa; el acero se valoriza únicamente en kg.`);
  }
  agregar("Estructura", "Alambre negro recocido #16", "kg", totalAceroKg * 0.015 * 1.05, PRECIOS_REFERENCIALES.alambre, "1.5% del acero corrugado más 5% de desperdicio.");
  agregar("Albañilería", "Ladrillo King Kong 18 huecos", "und", ladrillosKingKong, PRECIOS_REFERENCIALES.ladrillo, `${murosNetosM2.toFixed(2)} m² de muro neto × ${CONSTANTES_METRADO.ladrillosKingKongPorM2} und/m²; descuenta puertas y ventanas e incluye 8% de desperdicio.`);
  agregar("Albañilería", "Cemento para mortero 1:5 (bolsa 42.5 kg)", "bolsa", bolsasMorteroAsentado, PRECIOS_REFERENCIALES.cemento, `${volumenMorteroAsentadoM3.toFixed(2)} m³ de mortero de asentado × ${factorMorteroCemento.toFixed(2)} bolsas/m³; incluye 8% de desperdicio.`);
  agregar("Albañilería", "Arena fina para mortero 1:5", "m³", arenaFinaAsentadoM3, PRECIOS_REFERENCIALES.arenaFina, `${volumenMorteroAsentadoM3.toFixed(2)} m³ de mortero de asentado × factor seco 1.33 × 5/6 de arena.`);
  if (areaLosaM2 > 0) {
    agregar("Techo", "Ladrillo de techo para losa aligerada", "und", unidadesLadrilloTecho, PRECIOS_REFERENCIALES.ladrilloTecho, `${areaLosaM2.toFixed(2)} m² de losa aligerada en entrepisos ${
      tipoTecho === "losa_aligerada" ? "y cubierta" : "intermedios"
    } × ${CONSTANTES_METRADO.ladrillosTechoPorM2} und/m²; incluye 8% de desperdicio.`);
  }
  if (tipoTecho !== "losa_aligerada") {
    const cobertura = tipoTecho === "inclinado_teja"
      ? { nombre: "Teja", precio: PRECIOS_REFERENCIALES.coberturaTeja }
      : { nombre: "Calamina", precio: PRECIOS_REFERENCIALES.coberturaCalamina };
    agregar("Techo", "Estructura de techo (madera/viguería)", "m²", areaTechoInclinadoM2, PRECIOS_REFERENCIALES.estructuraTechoMadera, `${areasTechadasPorPiso[numeroPisos - 1]?.toFixed(2) ?? "0.00"} m² de último piso × factor de inclinación ${CONSTANTES_METRADO.factorInclinacionTecho}; estructura referencial sin dimensionamiento.`);
    agregar("Techo", `Cobertura inclinada de ${cobertura.nombre.toLowerCase()}`, "m²", areaTechoInclinadoM2, cobertura.precio, `${areasTechadasPorPiso[numeroPisos - 1]?.toFixed(2) ?? "0.00"} m² de último piso × factor de inclinación ${CONSTANTES_METRADO.factorInclinacionTecho}; incluye la superficie inclinada, sin definir pendiente ni traslapes de fabricante.`);
  }
  agregar("Acabados", "Cemento para tarrajeo (bolsa 42.5 kg)", "bolsa", bolsasCementoTarrajeo, PRECIOS_REFERENCIALES.cemento, `${superficieTarrajeoM2.toFixed(2)} m² de muros (ambas caras) × ${CONSTANTES_METRADO.tarrajeoEspesorM * 100} cm de espesor; mezcla 1:5 y 7% de desperdicio.`);
  agregar("Acabados", "Arena fina para tarrajeo", "m³", arenaFinaTarrajeoM3, PRECIOS_REFERENCIALES.arenaFina, "Mortero 1:5, espesor 1.5 cm en ambas caras de muros netos; incluye 7% de desperdicio.");
  agregar("Acabados", "Pintura (2 manos)", "galón", areaPinturaM2 * CONSTANTES_METRADO.galonesPinturaPorM2DosManos * (1 + CONSTANTES_METRADO.desperdicioAcabados), acabado.pintura, `${areaPinturaM2.toFixed(2)} m² de muro por ambas caras más cielo raso ÷ 30 m²/galón para dos manos; precio de acabado ${nivelAcabado}; incluye 7% de desperdicio.`);
  agregar("Acabados", "Piso cerámico — baños, cocina y áreas exteriores", "m²", areaPisosCeramicos * (1 + CONSTANTES_METRADO.desperdicioAcabados), acabado.pisoHumedo, `Suma de áreas de baños, cocina, lavandería y patio; precio según acabado ${nivelAcabado}; incluye 7% de cortes y desperdicio.`);
  const acabadoSeco =
    nivelAcabado === "premium"
      ? { nombre: "Porcelanato premium", precio: acabado.pisoSeco }
      : nivelAcabado === "economico"
        ? { nombre: "Piso laminado", precio: acabado.pisoSeco }
        : { nombre: "Porcelanato estándar", precio: acabado.pisoSeco };
  agregar("Acabados", `Piso ${acabadoSeco.nombre} — ambientes secos`, "m²", areaPisosOtros * (1 + CONSTANTES_METRADO.desperdicioAcabados), acabadoSeco.precio, `${areaPisosOtros.toFixed(2)} m² techados no asignados a baños, cocina, lavandería o patio; tipo inferido del nivel ${nivelAcabado}; incluye 7% de desperdicio.`);
  agregar("Acabados", "Zócalo", "ml", Math.max(0, perimetroZocalosMl - puertas * 0.9), acabado.zocalo, `Suma de perímetros rectangulares de ambientes interiores menos 0.90 ml por puerta; precio de acabado ${nivelAcabado}.`);
  agregar("Aberturas", "Puerta", "und", puertas, PRECIOS_REFERENCIALES.puerta, "Una puerta de 0.90 × 2.10 m por ambiente cerrado identificado.");
  agregar("Aberturas", "Ventana", "und", ventanas, PRECIOS_REFERENCIALES.ventana, `Una ventana de 1.20 m² por cada 5 ml de perímetro exterior; ${esEsquina ? "una adicional por piso por preferencia de esquina" : "sin incremento por esquina"}.`);
  agregar("Instalaciones", "Tubería PVC para agua", "ml", longitudAguaMl * (1 + CONSTANTES_METRADO.desperdicioInstalaciones), PRECIOS_REFERENCIALES.tuberiaAgua, `12 ml/baño + 8 ml/cocina + 5 ml/lavandería; incluye 7% de desperdicio.`);
  agregar("Instalaciones", "Tubería PVC para desagüe", "ml", longitudDesagueMl * (1 + CONSTANTES_METRADO.desperdicioInstalaciones), PRECIOS_REFERENCIALES.tuberiaDesague, `8 ml/baño + 4 ml/cocina + 4 ml/lavandería; incluye 7% de desperdicio.`);
  agregar("Instalaciones", "Cableado eléctrico", "ml", (cantidadPuntosLuz + cantidadTomacorrientes) * CONSTANTES_METRADO.metrosCablePorPunto * (1 + CONSTANTES_METRADO.desperdicioInstalaciones), PRECIOS_REFERENCIALES.cable, `${cantidadPuntosLuz + cantidadTomacorrientes} puntos eléctricos × ${CONSTANTES_METRADO.metrosCablePorPunto} ml/punto; incluye 7% de recorrido y desperdicio.`);
  agregar("Instalaciones", "Punto de luz", "punto", cantidadPuntosLuz, PRECIOS_REFERENCIALES.puntoLuz, "Un punto de luz por ambiente reconocido, incluida escalera estimada.");
  agregar("Instalaciones", "Tomacorriente", "punto", cantidadTomacorrientes, PRECIOS_REFERENCIALES.tomacorriente, "Asignación por ambiente: dormitorio 3, baño 1, cocina/sala 4, comedor 2 y demás según uso estimado.");

  const partidas = [...new Set(items.map((item) => item.partida))];
  const resumen = partidas.map((partida) => ({
    partida,
    subtotal: items
      .filter((item) => item.partida === partida)
      .reduce((total, item) => total + item.parcial, 0),
  }));
  const totalMateriales = resumen.reduce((total, partida) => total + partida.subtotal, 0);

  return {
    items,
    resumen,
    pisos: resumenPisos,
    advertencias,
    supuestos,
    areaAmbientesM2: areaProgramadaM2 * factorEscala,
    areaTerrenoM2: areaTerreno,
    ocupacionLote: OCUPACION_LOTE,
    areaProgramadaM2,
    areaObraUsadaM2,
    areaConstruibleM2: areaObraUsadaM2,
    ambientesEscalados,
    areaTechadaM2,
    alturaPisoM,
    esEsquina,
    nivelAcabado,
    tipoTecho,
    totalMateriales,
  };
}
