import assert from "node:assert/strict";
import test from "node:test";
import {
  calcularMetradoMateriales,
  parsearAmbientesSeguro,
} from "../src/lib/materiales.ts";
import { calcularPresupuesto } from "../src/lib/presupuesto.ts";

const casos = [
  {
    nombre: "Lote 8x15, un piso y seis ambientes",
    requerimiento: {
      anchoTerreno: 8,
      largoTerreno: 15,
      numeroPisos: 1,
      ambientes: JSON.stringify(["2 dormitorios", "1 baño", "sala", "cocina"]),
      preferencias: "",
    },
  },
  {
    nombre: "Lote 10x20, dos pisos y cochera",
    requerimiento: {
      anchoTerreno: 10,
      largoTerreno: 20,
      numeroPisos: 2,
      ambientes: JSON.stringify(["4 dormitorios", "3 baños", "cochera"]),
      preferencias: "acabado premium y techo de losa",
    },
  },
  {
    nombre: "Ambientes que exceden la capacidad del lote",
    requerimiento: {
      anchoTerreno: 8,
      largoTerreno: 8,
      numeroPisos: 1,
      ambientes: JSON.stringify([
        "8 dormitorios",
        "4 baños",
        "2 salas",
        "2 cocinas",
        "2 cocheras",
        "2 comedores",
      ]),
      preferencias: "",
    },
  },
];

for (const caso of casos) {
  test(caso.nombre, () => {
    const resultado = calcularMetradoMateriales(caso.requerimiento);
    const aceroKg = resultado.items
      .filter((item) => /^Acero corrugado/.test(item.descripcion))
      .reduce((total, item) => total + item.cantidad, 0);
    const cementoBolsas = resultado.items
      .filter((item) => /Cemento para concreto|Cemento para mortero|Cemento para tarrajeo/.test(item.descripcion))
      .reduce((total, item) => total + item.cantidad, 0);
    const aceroPorM2 = aceroKg / resultado.areaTechadaM2;
    const cementoPorM2 = cementoBolsas / resultado.areaTechadaM2;

    console.log(
      `${caso.nombre}: área techada=${resultado.areaTechadaM2.toFixed(2)} m², ` +
        `acero=${aceroKg.toFixed(1)} kg (${aceroPorM2.toFixed(1)} kg/m²), ` +
        `cemento=${cementoBolsas} bolsas (${cementoPorM2.toFixed(1)} bolsas/m²), ` +
        `total materiales=S/ ${resultado.totalMateriales.toFixed(2)}`,
    );

    assert.ok(resultado.areaTechadaM2 > 0);
    assert.ok(aceroPorM2 >= 45 && aceroPorM2 <= 120, `Acero fuera de rango: ${aceroPorM2} kg/m²`);
    assert.ok(
      cementoPorM2 >= 3.5 && cementoPorM2 <= 14,
      `Cemento fuera de rango: ${cementoPorM2} bolsas/m²`,
    );
    if (caso.nombre.startsWith("Ambientes")) {
      assert.ok(resultado.advertencias.some((advertencia) => advertencia.includes("requieren")));
      assert.ok(resultado.areaAmbientesM2 <= resultado.areaConstruibleM2);
    }
  });
}

test("Preferencias ajustan ocupación, cochera, azotea, acabado y techo", () => {
  const resultado = calcularMetradoMateriales({
    anchoTerreno: 8,
    largoTerreno: 15,
    numeroPisos: 2,
    ambientes: JSON.stringify(["1 dormitorio", "1 baño"]),
    preferencias: "esquina, cochera, azotea, acabado económico y techo inclinado",
  });
  const descripciones = resultado.items.map((item) => item.descripcion);

  assert.equal(resultado.areaConstruibleM2, 180);
  assert.equal(resultado.nivelAcabado, "economico");
  assert.equal(resultado.tipoTecho, "inclinado_teja");
  assert.ok(descripciones.some((descripcion) => descripcion.includes("Cobertura inclinada de teja")));
  assert.ok(descripciones.some((descripcion) => descripcion.includes("Piso laminado")));
  assert.equal(
    resultado.items.find((item) => item.descripcion === "Punto de luz")?.cantidad,
    5,
  );
  assert.ok(descripciones.some((descripcion) => descripcion.includes("Ladrillo de techo")));
});

test("JSON de ambientes inválido queda protegido", () => {
  assert.deepEqual(parsearAmbientesSeguro("{no es JSON"), []);
  const resultado = calcularMetradoMateriales({
    anchoTerreno: 8,
    largoTerreno: 15,
    numeroPisos: 1,
    ambientes: "{no es JSON",
    preferencias: "",
  });
  assert.ok(resultado.advertencias.some((advertencia) => advertencia.includes("JSON")));
});

test("Requerimiento antiguo conserva el metrado por defecto", () => {
  const antiguo = {
    anchoTerreno: 8,
    largoTerreno: 15,
    numeroPisos: 1,
    ambientes: JSON.stringify(["2 dormitorios", "1 baño", "sala", "cocina"]),
    preferencias: "",
  };
  const resultadoAntiguo = calcularMetradoMateriales(antiguo);
  const resultadoConDefaultsExplicitos = calcularMetradoMateriales({
    ...antiguo,
    alturaPiso: 2.4,
    tipoTecho: "losa_aligerada",
    nivelAcabado: "estandar",
    esEsquina: false,
  });

  assert.equal(resultadoAntiguo.areaTechadaM2, 44.24);
  assert.deepEqual(resultadoAntiguo.items, resultadoConDefaultsExplicitos.items);
  assert.deepEqual(resultadoAntiguo.resumen, resultadoConDefaultsExplicitos.resumen);
  assert.deepEqual(resultadoAntiguo.pisos, resultadoConDefaultsExplicitos.pisos);
});

test("Altura, techo de losa, premium y esquina afectan materiales sin cambiar ocupación", () => {
  const entrada = {
    anchoTerreno: 10,
    largoTerreno: 20,
    numeroPisos: 2,
    ambientes: JSON.stringify(["4 dormitorios", "3 baños", "cochera"]),
    preferencias: "",
    alturaPiso: 2.6,
    tipoTecho: "losa_aligerada",
    nivelAcabado: "premium",
    esEsquina: true,
  };
  const resultado = calcularMetradoMateriales(entrada);
  const sinEsquina = calcularMetradoMateriales({ ...entrada, esEsquina: false });
  const cantidad = (descripcion) =>
    resultado.items.find((item) => item.descripcion === descripcion)?.cantidad ?? 0;

  assert.equal(resultado.areaConstruibleM2, 280);
  assert.equal(resultado.alturaPisoM, 2.6);
  assert.ok(resultado.pisos.every((piso) => piso.perimetroExpuestoMl === piso.perimetroExteriorMl));
  assert.equal(
    resultado.items.find((item) => item.descripcion === "Pintura (2 manos)")?.precioUnitario,
    65,
  );
  assert.ok(cantidad("Ladrillo de techo para losa aligerada") > 0);
  assert.ok(cantidad("Ventana") > sinEsquina.items.find((item) => item.descripcion === "Ventana").cantidad);
});

test("Techo inclinado con teja y acabado económico usa partidas y precios indicados", () => {
  const resultado = calcularMetradoMateriales({
    anchoTerreno: 8,
    largoTerreno: 15,
    numeroPisos: 1,
    ambientes: JSON.stringify(["2 dormitorios", "1 baño", "sala", "cocina"]),
    preferencias: "",
    alturaPiso: 2.4,
    tipoTecho: "inclinado_teja",
    nivelAcabado: "economico",
    esEsquina: false,
  });
  const descripciones = resultado.items.map((item) => item.descripcion);

  assert.ok(descripciones.includes("Estructura de techo (madera/viguería)"));
  assert.ok(descripciones.includes("Cobertura inclinada de teja"));
  assert.ok(!descripciones.includes("Ladrillo de techo para losa aligerada"));
  assert.equal(resultado.nivelAcabado, "economico");
  assert.ok(descripciones.some((descripcion) => descripcion.includes("Piso laminado")));

  const dosPisos = calcularMetradoMateriales({
    anchoTerreno: 10,
    largoTerreno: 20,
    numeroPisos: 2,
    ambientes: JSON.stringify(["2 dormitorios", "1 baño", "sala", "cocina"]),
    preferencias: "",
    tipoTecho: "inclinado_teja",
  });
  assert.ok(
    dosPisos.items.some(
      (item) => item.descripcion === "Ladrillo de techo para losa aligerada",
    ),
    "Los entrepisos de una vivienda de dos pisos deben conservar la losa aligerada.",
  );
  assert.ok(
    dosPisos.items.some((item) => item.descripcion === "Cobertura inclinada de teja"),
  );
});

test("Presupuesto escala proporcionalmente con los tres niveles de acabado", () => {
  const economico = calcularPresupuesto(10, 20, 2, "acabadoEconomico");
  const estandar = calcularPresupuesto(10, 20, 2, "acabadoEstandar");
  const premium = calcularPresupuesto(10, 20, 2, "acabadoPremium");

  assert.ok(economico.costoBaseUsado < estandar.costoBaseUsado);
  assert.ok(estandar.costoBaseUsado < premium.costoBaseUsado);
  assert.ok(economico.presupuestoMinimo < estandar.presupuestoMinimo);
  assert.ok(estandar.presupuestoMinimo < premium.presupuestoMinimo);
  assert.ok(economico.presupuestoMaximo < estandar.presupuestoMaximo);
  assert.ok(estandar.presupuestoMaximo < premium.presupuestoMaximo);
  assert.equal(
    premium.presupuestoMinimo / estandar.presupuestoMinimo,
    premium.costoBaseUsado / estandar.costoBaseUsado,
  );
  assert.equal(
    economico.presupuestoMaximo / estandar.presupuestoMaximo,
    economico.costoBaseUsado / estandar.costoBaseUsado,
  );
});
