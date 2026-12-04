/**
 * La lógica de cualquier test, con el dado de la Guía 1 (Ej. 19): si el dado fuera equilibrado (H₀),
 * D² se reparte como la curva χ² de 5 grados de libertad. El umbral t deja a la derecha el 5 % más raro.
 * Alterna dos tandas: una que cae a la izquierda (se acepta) y la de la guía, que cae en la cola (se rechaza).
 */
import { dibujarCurvaChi2 } from "./curvaChi2.js";
import { texto, tramo } from "./comun.js";

export const alto = 0.72;
export const duracion = 10;
export const estatico = 8;

export function dibujar(c, ancho, altoPx, t) {
  const caso = t < 5 ? { d2: 4.2, texto: "una tanda normal: D² chico" } : { d2: 11.25, texto: "la tanda de la guía: D² = 11.25" };
  const local = t % 5;
  texto(c, "si el dado fuera equilibrado, D² cae así:", 10, 14, { tamano: 10.5, tono: "--texto-2", peso: 600 });
  dibujarCurvaChi2(c, { x: 12, y: 40, ancho: ancho - 24, alto: altoPx - 80 }, { gl: 5, umbral: 11.07, alfa: 0.05, d2: caso.d2, alfaMarca: tramo(local, 0.4, 1) });
  const acepta = caso.d2 < 11.07;
  texto(c, `${caso.texto} → ${acepta ? "se acepta" : "se rechaza"}`, 10, altoPx - 10, { tamano: 10.5, tono: acepta ? "--exito" : "--error", peso: 650, alfa: tramo(local, 1, 1.6) });
}
