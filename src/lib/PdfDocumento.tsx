// src/lib/PdfDocumento.tsx
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";
import {
  calcularMetradoMateriales,
  parsearAmbientesSeguro,
  type ResultadoMetrado,
} from "@/lib/materiales";
import {
  calcularPresupuesto,
  conciliarPresupuesto,
  COSTO_POR_M2,
  FACTORES_CONCILIACION,
  mapearNivelAcabado,
} from "@/lib/presupuesto";
import { OCUPACION_LOTE } from "@/lib/reglas";
import {
  descripcionImagenReferencia,
  elegirImagenReferencia,
  leerImagenReferencia,
} from "@/lib/imagenesReferencia";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Helvetica",
    color: "#1e293b",
  },
  titulo: {
    fontSize: 20,
    fontWeight: 700,
    marginBottom: 4,
  },
  subtitulo: {
    fontSize: 11,
    color: "#64748b",
    marginBottom: 24,
  },
  seccion: {
    marginBottom: 18,
  },
  seccionTitulo: {
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 8,
    borderBottom: "1 solid #cbd5e1",
    paddingBottom: 4,
  },
  fila: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  etiqueta: {
    color: "#64748b",
  },
  valor: {
    fontWeight: 700,
  },
  presupuestoBox: {
    backgroundColor: "#f0fdf4",
    padding: 12,
    borderRadius: 4,
    marginTop: 8,
  },
  presupuestoTexto: {
    fontSize: 14,
    fontWeight: 700,
    color: "#166534",
  },
  nota: {
    fontSize: 9,
    color: "#94a3b8",
    marginTop: 20,
  },
});

const metradoStyles = StyleSheet.create({
  page: {
    padding: 40,
    paddingBottom: 58,
    fontSize: 9,
    fontFamily: "Helvetica",
    color: "#1e293b",
  },
  titulo: {
    fontSize: 18,
    fontWeight: 700,
    color: "#0f172a",
    marginBottom: 6,
  },
  subtitulo: {
    fontSize: 9,
    color: "#64748b",
    marginBottom: 16,
  },
  seccion: {
    marginTop: 12,
    marginBottom: 10,
  },
  seccionTitulo: {
    fontSize: 12,
    fontWeight: 700,
    color: "#0f172a",
    marginBottom: 7,
    borderBottom: "1 solid #cbd5e1",
    paddingBottom: 4,
  },
  partidaTitulo: {
    fontSize: 9,
    fontWeight: 700,
    color: "#0f766e",
    marginTop: 8,
    marginBottom: 4,
  },
  cabeceraTabla: {
    flexDirection: "row",
    backgroundColor: "#0f766e",
    color: "#ffffff",
    paddingVertical: 5,
    paddingHorizontal: 4,
    fontSize: 7,
    fontWeight: 700,
  },
  filaTabla: {
    flexDirection: "row",
    paddingVertical: 4,
    paddingHorizontal: 4,
    fontSize: 7,
    borderBottom: "0.5 solid #e2e8f0",
  },
  filaAlternada: {
    backgroundColor: "#f1f5f9",
  },
  celdaItem: { width: "6%" },
  celdaDescripcion: { width: "34%" },
  celdaUnidad: { width: "10%" },
  celdaNumero: { width: "15%", textAlign: "right" },
  celdaCriterio: {
    fontSize: 7,
    color: "#64748b",
    marginTop: 2,
    paddingLeft: 4,
  },
  filaTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#e2e8f0",
    paddingVertical: 6,
    paddingHorizontal: 5,
    fontSize: 8,
    fontWeight: 700,
  },
  nota: {
    fontSize: 8,
    color: "#475569",
    marginBottom: 5,
    lineHeight: 1.3,
  },
  pie: {
    position: "absolute",
    bottom: 24,
    left: 40,
    right: 40,
    textAlign: "right",
    fontSize: 8,
    color: "#64748b",
  },
});

type Props = {
  requerimiento: {
    id: string;
    anchoTerreno: number;
    largoTerreno: number;
    numeroPisos: number;
    ambientes: string; // JSON string
    preferencias: string;
    alturaPiso: number | null;
    tipoTecho: string | null;
    nivelAcabado: string | null;
    esEsquina: boolean | null;
    presupuestoMinimo: number | null;
    presupuestoMaximo: number | null;
    creadoEn: Date;
  };
};

export function PdfDocumento({ requerimiento }: Props) {
  const ambientes = parsearAmbientesSeguro(requerimiento.ambientes);
  const areaTerreno = requerimiento.anchoTerreno * requerimiento.largoTerreno;
  const presupuesto = calcularPresupuesto(
    requerimiento.anchoTerreno,
    requerimiento.largoTerreno,
    requerimiento.numeroPisos,
    mapearNivelAcabado(requerimiento.nivelAcabado),
  );
  const areaConstruida = presupuesto.areaConstruidaM2;
  const fecha = new Date(requerimiento.creadoEn).toLocaleDateString("es-PE");
  const nivelPresupuesto = mapearNivelAcabado(requerimiento.nivelAcabado);
  const costoPorM2Usado = COSTO_POR_M2[nivelPresupuesto];
  let metrado: ResultadoMetrado | null = null;
  try {
    metrado = calcularMetradoMateriales(requerimiento);
  } catch (error) {
    console.error("No se pudo calcular el metrado de materiales del PDF:", error);
  }
  const alturaPisoUsada = metrado?.alturaPisoM ?? requerimiento.alturaPiso ?? 2.4;
  const tipoTechoUsado =
    metrado?.tipoTecho ?? requerimiento.tipoTecho ?? "losa_aligerada";
  const nivelAcabadoUsado =
    metrado?.nivelAcabado ?? requerimiento.nivelAcabado ?? "estandar";
  const esEsquinaUsada = metrado?.esEsquina ?? requerimiento.esEsquina ?? false;
  const nivelAcabadoTexto =
    nivelAcabadoUsado === "economico"
      ? "Económico"
      : nivelAcabadoUsado === "premium"
        ? "Premium"
        : "Estándar";
  const nivelPresupuestoTexto =
    nivelPresupuesto === "acabadoEconomico"
      ? "Económico"
      : nivelPresupuesto === "acabadoPremium"
        ? "Premium"
        : "Estándar";
  const techoTexto =
    tipoTechoUsado === "inclinado_teja"
      ? "Inclinado con teja"
      : tipoTechoUsado === "inclinado_calamina"
        ? "Inclinado con calamina"
        : "Losa aligerada";
  const conciliacion = metrado
    ? conciliarPresupuesto(
        metrado.totalMateriales,
        presupuesto.presupuestoMinimo,
        presupuesto.presupuestoMaximo,
      )
    : null;
  const advertenciasMetrado = [
    ...(metrado?.advertencias ?? []),
    ...(conciliacion?.fueraDeRango
      ? [
          `La conciliación da S/ ${formatearNumero(conciliacion.totalEstimado)}, fuera del rango de la sección 4 (S/ ${formatearNumero(presupuesto.presupuestoMinimo)}–S/ ${formatearNumero(presupuesto.presupuestoMaximo)}), con una diferencia de ${formatearNumero(conciliacion.diferenciaPorcentual)}%.`,
        ]
      : []),
  ];

  // Imagen referencial (ilustrativa) según pisos y esquina; si falla o no hay, el PDF sale sin ella.
  let imagenReferencia: { data: Buffer; format: "jpg" | "png"; descripcion: string } | null = null;
  try {
    const elegida = elegirImagenReferencia({
      id: requerimiento.id,
      numeroPisos: requerimiento.numeroPisos,
      esEsquina: requerimiento.esEsquina,
      nivelAcabado: requerimiento.nivelAcabado,
      tipoTecho: requerimiento.tipoTecho,
    });
    if (elegida) {
      imagenReferencia = {
        data: leerImagenReferencia(elegida),
        format: elegida.formato,
        descripcion: descripcionImagenReferencia(elegida),
      };
    }
  } catch (error) {
    console.error("No se pudo incluir la imagen referencial en el PDF:", error);
  }

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.titulo}>SmartSpecs Construct</Text>
        <Text style={styles.subtitulo}>
          Propuesta preliminar de requerimientos — Generado el {fecha}
        </Text>

        <View style={styles.seccion}>
          <Text style={styles.seccionTitulo}>1. Datos del terreno</Text>
          <View style={styles.fila}>
            <Text style={styles.etiqueta}>Ancho</Text>
            <Text style={styles.valor}>{requerimiento.anchoTerreno} m</Text>
          </View>
          <View style={styles.fila}>
            <Text style={styles.etiqueta}>Largo</Text>
            <Text style={styles.valor}>{requerimiento.largoTerreno} m</Text>
          </View>
          <View style={styles.fila}>
            <Text style={styles.etiqueta}>Área del terreno</Text>
            <Text style={styles.valor}>{areaTerreno} m²</Text>
          </View>
          <View style={styles.fila}>
            <Text style={styles.etiqueta}>Número de pisos</Text>
            <Text style={styles.valor}>{requerimiento.numeroPisos}</Text>
          </View>
          <View style={styles.fila}>
            <Text style={styles.etiqueta}>Altura libre de piso</Text>
            <Text style={styles.valor}>
              {requerimiento.alturaPiso === null
                ? `No especificado (se usó: ${alturaPisoUsada.toFixed(2)} m)`
                : `${alturaPisoUsada.toFixed(2)} m`}
            </Text>
          </View>
          <View style={styles.fila}>
            <Text style={styles.etiqueta}>Tipo de techo</Text>
            <Text style={styles.valor}>
              {requerimiento.tipoTecho === null
                ? `No especificado (se usó: ${techoTexto})`
                : techoTexto}
            </Text>
          </View>
          <View style={styles.fila}>
            <Text style={styles.etiqueta}>Nivel de acabado</Text>
            <Text style={styles.valor}>
              {requerimiento.nivelAcabado === null
                ? `No especificado (se usó: ${nivelAcabadoTexto})`
                : nivelAcabadoTexto}
            </Text>
          </View>
          <View style={styles.fila}>
            <Text style={styles.etiqueta}>Terreno en esquina</Text>
            <Text style={styles.valor}>
              {requerimiento.esEsquina === null
                ? `No especificado (se usó: ${esEsquinaUsada ? "Sí" : "No"})`
                : esEsquinaUsada
                  ? "Sí"
                  : "No"}
            </Text>
          </View>
          <View style={styles.fila}>
            <Text style={styles.etiqueta}>Área construida estimada</Text>
            <Text style={styles.valor}>
              {formatearNumero(areaConstruida)} m² ({Math.round(OCUPACION_LOTE * 100)}% del lote por piso)
            </Text>
          </View>
        </View>

        <View style={styles.seccion}>
          <Text style={styles.seccionTitulo}>2. Ambientes solicitados</Text>
          {ambientes.map((amb, i) => (
            <Text key={i}>• {amb}</Text>
          ))}
        </View>

        {requerimiento.preferencias && (
          <View style={styles.seccion}>
            <Text style={styles.seccionTitulo}>3. Preferencias adicionales</Text>
            <Text>{requerimiento.preferencias}</Text>
          </View>
        )}

        <View style={styles.seccion}>
          <Text style={styles.seccionTitulo}>4. Estimación presupuestal referencial</Text>
          <View style={styles.presupuestoBox}>
            <Text style={styles.presupuestoTexto}>
              S/ {presupuesto.presupuestoMinimo.toLocaleString("es-PE")} — S/{" "}
              {presupuesto.presupuestoMaximo.toLocaleString("es-PE")}
            </Text>
            <Text style={{ fontSize: 9, color: "#166534", marginTop: 5 }}>
              Nivel de acabado: {nivelPresupuestoTexto} — costo usado: S/{" "}
              {formatearNumero(costoPorM2Usado)} por m² de área de obra.
            </Text>
          </View>
        </View>

        {imagenReferencia && (
          <View style={styles.seccion} wrap={false}>
            <Text style={styles.seccionTitulo}>Vista referencial</Text>
            {/* Image de @react-pdf no admite alt; no es un <img> HTML. */}
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image
              src={{ data: imagenReferencia.data, format: imagenReferencia.format }}
              style={{ width: "100%", maxHeight: 190, objectFit: "contain" }}
            />
            <Text style={{ fontSize: 8, color: "#64748b", marginTop: 4 }}>
              {imagenReferencia.descripcion}
            </Text>
          </View>
        )}

        <Text style={styles.nota}>
          Documento generado automáticamente por SmartSpecs Construct como prototipo académico.
          Esta es una estimación preliminar sujeta a revisión profesional. No constituye una
          cotización definitiva ni sustituye la evaluación de un arquitecto o ingeniero
          colegiado. ID de requerimiento: {requerimiento.id}
        </Text>
        <Text
          fixed
          style={metradoStyles.pie}
          render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}
        />
      </Page>
      {metrado && (
        <Page size="A4" style={metradoStyles.page} wrap>
          <Text style={metradoStyles.titulo}>5. Metrado de materiales</Text>
          <Text style={metradoStyles.subtitulo}>
            Cantidades derivadas de los ambientes solicitados, las dimensiones del terreno y las preferencias registradas.
          </Text>

          <View style={metradoStyles.seccion}>
            <Text style={metradoStyles.seccionTitulo} minPresenceAhead={36}>
              Área de obra y distribución por piso
            </Text>
            <Text style={metradoStyles.nota}>
              Área del lote: {formatearNumero(areaTerreno)} m²; ocupación:{" "}
              {formatearNumero(OCUPACION_LOTE * 100)}%; área programada:{" "}
              {formatearNumero(metrado.areaProgramadaM2)} m²; área de obra usada:{" "}
              {formatearNumero(areaConstruida)} m².
            </Text>
            <View style={metradoStyles.cabeceraTabla} wrap={false}>
              <Text style={metradoStyles.celdaItem}>Piso</Text>
              <Text style={metradoStyles.celdaDescripcion}>Área techada</Text>
              <Text style={metradoStyles.celdaNumero}>Perímetro ext.</Text>
              <Text style={metradoStyles.celdaNumero}>Muro interior</Text>
              <Text style={metradoStyles.celdaNumero}>Muro total</Text>
            </View>
            {metrado.pisos.map((piso, indice) => (
              <View
                key={`piso-${piso.piso}`}
                style={[
                  metradoStyles.filaTabla,
                  ...(indice % 2 === 1 ? [metradoStyles.filaAlternada] : []),
                ]}
                wrap={false}
              >
                <Text style={metradoStyles.celdaItem}>{piso.piso}</Text>
                <Text style={metradoStyles.celdaDescripcion}>
                  {formatearNumero(piso.areaTechadaM2)} m²
                </Text>
                <Text style={metradoStyles.celdaNumero}>
                  {formatearNumero(piso.perimetroExteriorMl)} ml
                </Text>
                <Text style={metradoStyles.celdaNumero}>
                  {formatearNumero(piso.muroInteriorMl)} ml
                </Text>
                <Text style={metradoStyles.celdaNumero}>
                  {formatearNumero(piso.muroTotalM2)} m²
                </Text>
              </View>
            ))}
            {metrado.ambientesEscalados && (
              <Text style={metradoStyles.nota}>
                Ambientes escalados: {formatearNumero(metrado.areaProgramadaM2)} m² programados
                se ajustaron a {formatearNumero(metrado.areaObraUsadaM2)} m² de área de obra.
              </Text>
            )}
            <Text style={metradoStyles.nota}>
              Perímetro expuesto aproximado:{" "}
              {formatearNumero(
                metrado.pisos.reduce((total, piso) => total + piso.perimetroExpuestoMl, 0),
              )}{" "}
              ml.
            </Text>
          </View>

          {[
            ...new Set(metrado.items.map((item) => item.partida)),
          ].map((partida) => {
            const itemsPartida = metrado.items.filter((item) => item.partida === partida);
            return (
              <View key={partida} style={metradoStyles.seccion}>
                <Text style={metradoStyles.partidaTitulo} minPresenceAhead={24}>
                  {partida}
                </Text>
                <View style={metradoStyles.cabeceraTabla} wrap={false}>
                  <Text style={metradoStyles.celdaItem}>Ítem</Text>
                  <Text style={metradoStyles.celdaDescripcion}>Descripción</Text>
                  <Text style={metradoStyles.celdaUnidad}>Unidad</Text>
                  <Text style={metradoStyles.celdaNumero}>Cantidad</Text>
                  <Text style={metradoStyles.celdaNumero}>P. Unit.</Text>
                  <Text style={metradoStyles.celdaNumero}>Parcial</Text>
                </View>
                {itemsPartida.map((item, indice) => (
                  <View
                    key={`${partida}-${item.descripcion}`}
                    wrap={false}
                    style={[
                      metradoStyles.filaTabla,
                      ...(indice % 2 === 1 ? [metradoStyles.filaAlternada] : []),
                    ]}
                  >
                    <Text style={metradoStyles.celdaItem}>{indice + 1}</Text>
                    <View style={metradoStyles.celdaDescripcion}>
                      <Text>{item.descripcion}</Text>
                      <Text style={metradoStyles.celdaCriterio}>{item.criterio}</Text>
                    </View>
                    <Text style={metradoStyles.celdaUnidad}>{item.unidad}</Text>
                    <Text style={metradoStyles.celdaNumero}>
                      {formatearNumero(item.cantidad)}
                    </Text>
                    <Text style={metradoStyles.celdaNumero}>
                      {item.precioUnitario === 0
                        ? "—"
                        : `S/ ${formatearNumero(item.precioUnitario)}`}
                    </Text>
                    <Text style={metradoStyles.celdaNumero}>
                      {item.parcial === 0 ? "—" : `S/ ${formatearNumero(item.parcial)}`}
                    </Text>
                  </View>
                ))}
              </View>
            );
          })}

          <View style={metradoStyles.seccion}>
            <Text style={metradoStyles.seccionTitulo} minPresenceAhead={40}>
              6. Resumen por partida y conciliación
            </Text>
            <View style={metradoStyles.cabeceraTabla} wrap={false}>
              <Text style={metradoStyles.celdaDescripcion}>Partida</Text>
              <Text style={metradoStyles.celdaNumero}>Subtotal referencial</Text>
            </View>
            {metrado.resumen.map((partida, indice) => (
              <View
                key={`resumen-${partida.partida}`}
                style={[
                  metradoStyles.filaTabla,
                  ...(indice % 2 === 1 ? [metradoStyles.filaAlternada] : []),
                ]}
                wrap={false}
              >
                <Text style={metradoStyles.celdaDescripcion}>{partida.partida}</Text>
                <Text style={metradoStyles.celdaNumero}>
                  S/ {formatearNumero(partida.subtotal)}
                </Text>
              </View>
            ))}
            <View style={metradoStyles.filaTotal} wrap={false}>
              <Text>Total referencial de materiales</Text>
              <Text>S/ {formatearNumero(metrado.totalMateriales)}</Text>
            </View>
            <Text style={metradoStyles.nota}>
              Este detalle complementa el rango presupuestal de la sección 4; no lo reemplaza ni lo modifica.
            </Text>
            {conciliacion && (
              <View style={{ marginTop: 10 }}>
                <Text style={metradoStyles.partidaTitulo} minPresenceAhead={25}>
                  Conciliación con presupuesto (porcentajes aplicados al subtotal de materiales)
                </Text>
                <View style={metradoStyles.cabeceraTabla} wrap={false}>
                  <Text style={metradoStyles.celdaDescripcion}>Componente</Text>
                  <Text style={metradoStyles.celdaNumero}>Porcentaje</Text>
                  <Text style={metradoStyles.celdaNumero}>Monto</Text>
                </View>
                {[
                  { label: "Materiales (metrado)", porcentaje: null, monto: conciliacion.materiales },
                  { label: "Mano de obra", porcentaje: FACTORES_CONCILIACION.manoObra, monto: conciliacion.manoObra },
                  {
                    label: "Gastos generales y utilidad",
                    porcentaje: FACTORES_CONCILIACION.gastosGeneralesYUtilidad,
                    monto: conciliacion.gastosGeneralesYUtilidad,
                  },
                ].map((linea, indice) => (
                  <View
                    key={linea.label}
                    style={[
                      metradoStyles.filaTabla,
                      ...(indice % 2 === 1 ? [metradoStyles.filaAlternada] : []),
                    ]}
                    wrap={false}
                  >
                    <Text style={metradoStyles.celdaDescripcion}>{linea.label}</Text>
                    <Text style={metradoStyles.celdaNumero}>
                      {linea.porcentaje === null
                        ? "100%"
                        : formatearNumero(linea.porcentaje * 100) + "%"}
                    </Text>
                    <Text style={metradoStyles.celdaNumero}>
                      S/ {formatearNumero(linea.monto)}
                    </Text>
                  </View>
                ))}
                <View style={metradoStyles.filaTotal} wrap={false}>
                  <Text>Total estimado conciliado</Text>
                  <Text>S/ {formatearNumero(conciliacion.totalEstimado)}</Text>
                </View>
                <Text style={metradoStyles.nota}>
                  Rango sección 4: S/ {formatearNumero(presupuesto.presupuestoMinimo)} – S/{" "}
                  {formatearNumero(presupuesto.presupuestoMaximo)}. Diferencia respecto del rango:{" "}
                  {formatearNumero(conciliacion.diferenciaPorcentual)}%{" "}
                  {conciliacion.fueraDeRango ? "(fuera del rango)" : "(dentro del rango)"}.
                </Text>
              </View>
            )}
          </View>

          <View style={metradoStyles.seccion}>
            <Text style={metradoStyles.seccionTitulo} minPresenceAhead={40}>
              7. Supuestos, advertencias y limitaciones
            </Text>
            {metrado.supuestos.map((supuesto, indice) => (
              <Text key={`supuesto-${indice}`} style={metradoStyles.nota}>
                • {supuesto}
              </Text>
            ))}
            {advertenciasMetrado.map((advertencia, indice) => (
              <Text key={`advertencia-${indice}`} style={metradoStyles.nota}>
                • Advertencia: {advertencia}
              </Text>
            ))}
            <Text style={metradoStyles.nota} minPresenceAhead={30}>
              Metrado referencial sin planos, estudio de suelos, diseño estructural ni especificaciones finales. Las cantidades y precios deben ser revisados por un ingeniero civil o arquitecto colegiado. No incluye mano de obra ni gastos generales.
            </Text>
          </View>

          <Text
            fixed
            style={metradoStyles.pie}
            render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}
          />
        </Page>
      )}
    </Document>
  );
}

function formatearNumero(numero: number): string {
  return new Intl.NumberFormat("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numero);
}