/**
 * La normal por rechazo (Guía 1, Ej. 16): la media normal f_X(t) = √(2/π)·e^{−t²/2} cubierta por c·e^{−t}
 * con c = √(2e/π) ≈ 1.315. Las curvas se tocan en t = 1 (ahí está el máximo de f_X/f_Y). La franja roja es
 * lo que se descarta: ≈ 24 % del área bajo c·f_Y. La exponencial sirve porque su cola baja más despacio que la normal.
 */
import { texto, linea, trazo, punto, tramo } from "./comun.js";

export const alto = 0.66;
export const duracion = 8;
export const estatico = 7.5;

const C = Math.sqrt((2 * Math.E) / Math.PI);
const fX = (t) => Math.sqrt(2 / Math.PI) * Math.exp(-(t * t) / 2);
const cfY = (t) => C * Math.exp(-t);

export function dibujar(c, ancho, altoPx, tiempo) {
  const izq = 24, der = ancho - 12, arriba = 26, abajo = altoPx - 24;
  const X = (v) => izq + (v / 4) * (der - izq);
  const Y = (v) => abajo - (v / 1.4) * (abajo - arriba);
  const a = tramo(tiempo, 0.3, 1.5), b = tramo(tiempo, 2, 3.5), d = tramo(tiempo, 4, 5);
  const curva = (g) => Array.from({ length: 161 }, (_, i) => { const t = (4 * i) / 160; return [X(t), Y(g(t))]; });
  if (b > 0) trazo(c, curva(cfY), { tono: "--error", grosor: 0.01, rellenoHasta: abajo, alfaRelleno: 0.2 * b });
  trazo(c, curva(fX), { tono: "--exito", grosor: 2, rellenoHasta: abajo, alfaRelleno: 0.22, alfa: a });
  if (b > 0) trazo(c, curva(cfY), { tono: "--dato-1", grosor: 2, alfa: b });
  linea(c, izq, abajo, der, abajo, { tono: "--borde-fuerte" });
  for (const v of [0, 1, 2, 3, 4]) texto(c, String(v), X(v), abajo + 13, { alinear: "center", tamano: 9.5, tono: "--texto-3" });
  texto(c, "media normal f_X", X(0.15), Y(fX(0)) - 6, { tamano: 10.5, tono: "--exito", peso: 650, alfa: a });
  texto(c, "c·e⁻ᵗ con c ≈ 1.315", X(1.6), Y(cfY(1.6)) - 8, { tamano: 10.5, tono: "--dato-1", peso: 650, alfa: b });
  if (d > 0) {
    punto(c, X(1), Y(fX(1)), 4.5, "--texto", d);
    linea(c, X(1), Y(fX(1)), X(1), abajo, { tono: "--texto-2", punteada: true, alfa: d });
    texto(c, "se tocan en t = 1", X(1) + 6, Y(fX(1)) - 10, { tamano: 10.5, tono: "--texto", peso: 700, alfa: d });
    texto(c, "rojo: se descarta ≈ 24 %", der, 14, { alinear: "right", tamano: 10.5, tono: "--error", peso: 650, alfa: d });
  }
}
