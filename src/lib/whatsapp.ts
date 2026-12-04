// src/lib/whatsapp.ts
// Enlace de WhatsApp para coordinar un requerimiento. El número se define en .env como
// NEXT_PUBLIC_WHATSAPP_NUMERO (solo dígitos, con código de país; 9 dígitos = Perú sin 51).
// Si falta o es inválido, no hay enlace y los botones no se muestran.

export const COLOR_WHATSAPP = "#128C7E";

const NUMERO = (process.env.NEXT_PUBLIC_WHATSAPP_NUMERO ?? "").replace(/\D/g, "");

export function armarEnlaceWhatsApp(numeroBruto: string, texto: string): string | null {
  const numero = numeroBruto.replace(/\D/g, "");
  const completo = numero.length === 9 ? `51${numero}` : numero;
  if (completo.length < 10 || completo.length > 15) return null;
  return `https://wa.me/${completo}?text=${encodeURIComponent(texto)}`;
}

export function enlaceWhatsAppRequerimiento(
  requerimientoId: string,
  presupuestoMinimo?: number | null,
  presupuestoMaximo?: number | null,
): string | null {
  const presupuesto =
    presupuestoMinimo && presupuestoMaximo
      ? ` Presupuesto referencial: S/ ${presupuestoMinimo.toLocaleString("es-PE")} - S/ ${presupuestoMaximo.toLocaleString("es-PE")}.`
      : "";
  return armarEnlaceWhatsApp(
    NUMERO,
    `Hola, quiero coordinar sobre mi requerimiento en SmartSpecs Construct (ID: ${requerimientoId}).${presupuesto} A continuación envío el PDF con los detalles.`,
  );
}
