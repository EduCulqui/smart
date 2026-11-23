// src/lib/reglas.ts
export const OCUPACION_LOTE = 0.70;

export const REGLAS_PILOTO = {
  maxPisos: 3,
  minAnchoTerreno: 5,
  maxAnchoTerreno: 30,
  minLargoTerreno: 5,
  maxLargoTerreno: 40,
  zonaPermitida: "urbana",
  ciudadPermitida: "Cajamarca",
} as const;

export const LIMITES_CHAT = {
  maxCaracteresPorMensaje: 600,
  maxCaracteresRespuestaIA: 3000,
  maxMensajesHistorial: 60,
} as const;
