// src/lib/presupuesto.ts

// Tabla de referencia editable. Ajusta estos valores cuando tengas datos reales.
// Están en soles por metro cuadrado de construcción (no de terreno).
export const COSTO_POR_M2 = {
  acabadoEconomico: 900,
  acabadoEstandar: 1300,
  acabadoPremium: 1900,
} as const;

// Porcentajes preliminares sobre el costo directo de materiales; validar con presupuesto local.
export const FACTORES_CONCILIACION = {
  manoObra: 0.4,
  gastosGeneralesYUtilidad: 0.2,
} as const;

export const NIVELES_ACABADO_PRESUPUESTO = {
  economico: "acabadoEconomico",
  estandar: "acabadoEstandar",
  premium: "acabadoPremium",
} as const satisfies Record<string, keyof typeof COSTO_POR_M2>;

export type NivelAcabadoPresupuesto = keyof typeof NIVELES_ACABADO_PRESUPUESTO;

export function mapearNivelAcabado(
  nivelAcabado: string | null | undefined,
): keyof typeof COSTO_POR_M2 {
  if (nivelAcabado === "economico") {
    return NIVELES_ACABADO_PRESUPUESTO.economico;
  }
  if (nivelAcabado === "premium") {
    return NIVELES_ACABADO_PRESUPUESTO.premium;
  }
  return NIVELES_ACABADO_PRESUPUESTO.estandar;
}

// Margen de incertidumbre que declaramos en el acta (±15%)
const MARGEN_INCERTIDUMBRE = 0.15;

type CalculoPresupuesto = {
  areaConstruidaM2: number;
  presupuestoMinimo: number;
  presupuestoMaximo: number;
  costoBaseUsado: number;
};

export type ConciliacionPresupuesto = {
  materiales: number;
  manoObra: number;
  gastosGeneralesYUtilidad: number;
  totalEstimado: number;
  diferenciaPorcentual: number;
  fueraDeRango: boolean;
};

export function conciliarPresupuesto(
  totalMateriales: number,
  presupuestoMinimo: number,
  presupuestoMaximo: number,
): ConciliacionPresupuesto {
  const manoObra = totalMateriales * FACTORES_CONCILIACION.manoObra;
  const gastosGeneralesYUtilidad =
    totalMateriales * FACTORES_CONCILIACION.gastosGeneralesYUtilidad;
  const totalEstimado = totalMateriales + manoObra + gastosGeneralesYUtilidad;
  const diferenciaPorcentual =
    totalEstimado < presupuestoMinimo
      ? ((presupuestoMinimo - totalEstimado) / presupuestoMinimo) * 100
      : totalEstimado > presupuestoMaximo
        ? ((totalEstimado - presupuestoMaximo) / presupuestoMaximo) * 100
        : 0;

  return {
    materiales: totalMateriales,
    manoObra,
    gastosGeneralesYUtilidad,
    totalEstimado,
    diferenciaPorcentual,
    fueraDeRango: diferenciaPorcentual > 0,
  };
}

export function calcularPresupuesto(
  anchoTerreno: number,
  largoTerreno: number,
  numeroPisos: number,
  nivelAcabado: keyof typeof COSTO_POR_M2 = "acabadoEstandar"
): CalculoPresupuesto {
  // Mantiene una única huella de ocupación para presupuesto, metrado y vista 3D.
  const areaTerreno = anchoTerreno * largoTerreno;
  const areaConstruidaM2 = areaTerreno * OCUPACION_LOTE * numeroPisos;

  const costoBase = COSTO_POR_M2[nivelAcabado];
  const costoTotal = areaConstruidaM2 * costoBase;

  const presupuestoMinimo = Math.round(costoTotal * (1 - MARGEN_INCERTIDUMBRE));
  const presupuestoMaximo = Math.round(costoTotal * (1 + MARGEN_INCERTIDUMBRE));

  return {
    areaConstruidaM2,
    presupuestoMinimo,
    presupuestoMaximo,
    costoBaseUsado: costoBase,
  };
}
import { OCUPACION_LOTE } from "./reglas";
