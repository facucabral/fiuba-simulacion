/**
 * Guía 1, Ej. 7: probabilidades 1/3, 1/5, 1/4, 1/7 y el resto, pasadas a bolitas de una urna de 420.
 * La barra se va llenando por color; cada tramo mide su cantidad de bolitas.
 */
import { texto, rect, tramo } from "./comun.js";

export const alto = 0.42;
export const duracion = 9;
export const estatico = 8;

const partes = [
  { p: "1/3", n: 140, tono: "--dato-0" },
  { p: "1/5", n: 84, tono: "--dato-1" },
  { p: "1/4", n: 105, tono: "--dato-2" },
  { p: "1/7", n: 60, tono: "--dato-3" },
  { p: "resto", n: 31, tono: "--u-colas" },
];

export function dibujar(c, ancho, altoPx, t) {
  const izq = 10, der = ancho - 10, y = 34, h = 26;
  texto(c, "urna de 420 bolitas (mcm de 3, 5, 4, 7)", izq, 16, { tamano: 10.5, tono: "--texto-2", peso: 600 });
  rect(c, izq, y, der - izq, h, "--borde", 0.4);
  let acumulado = 0;
  partes.forEach((parte, i) => {
    const crecer = tramo(t, 0.6 + i * 1.2, 1.4 + i * 1.2);
    if (crecer <= 0) return;
    const x = izq + (acumulado / 420) * (der - izq);
    const w = (parte.n / 420) * (der - izq) * crecer;
    rect(c, x, y, w, h, parte.tono, 0.85);
    if (crecer >= 1) {
      texto(c, String(parte.n), x + w / 2, y + h / 2 + 4, { alinear: "center", tamano: 11, tono: "--bg", peso: 700 });
      texto(c, parte.p, x + w / 2, y + h + 14, { alinear: "center", tamano: 10, tono: parte.tono, peso: 600 });
    }
    acumulado += parte.n;
  });
  if (t > 6.8) texto(c, "420 − 140 − 84 − 105 − 60 = 31 → p₅ = 31/420", izq, altoPx - 6, { tamano: 10.5, tono: "--u-colas", peso: 600 });
}
