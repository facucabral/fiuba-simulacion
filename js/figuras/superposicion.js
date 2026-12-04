/**
 * Superposición en dos pasos, con la caja: U₁ elige el medio de pago (efectivo 0.8, transferencia 0.2) y U₂
 * genera la demora dentro del grupo elegido (uniforme 0–5 s o 6–15 s). El histograma que se arma es la mezcla:
 * un bloque alto en 0–5 (0.8/5 = 0.16) y uno bajo en 6–15 (0.2/9 ≈ 0.022).
 */
import { uniformes, texto, linea, rect, punto, tramo } from "./comun.js";

export const alto = 0.78;
export const duracion = 14;
export const estatico = 13.5;

const N = 400;
const U1 = uniformes(N, 4321), U2 = uniformes(N, 87651);
const muestras = U1.map((u, i) => (u < 0.8 ? { grupo: 0, x: 5 * U2[i] } : { grupo: 1, x: 6 + 9 * U2[i] }));

export function dibujar(c, ancho, altoPx, t) {
  const izq = 14, der = ancho - 12;
  // Paso 1: la recta de U₁
  const y1 = 30, Xu = (u) => izq + u * (der - izq);
  texto(c, "paso 1: U₁ elige el grupo", izq, 14, { tamano: 10.5, tono: "--texto-2", peso: 650 });
  rect(c, Xu(0), y1, Xu(0.8) - Xu(0) - 1, 16, "--dato-0", 0.6);
  rect(c, Xu(0.8), y1, Xu(1) - Xu(0.8), 16, "--dato-2", 0.6);
  texto(c, "efectivo 0.8", Xu(0.4), y1 + 12, { alinear: "center", tamano: 9.5, tono: "--texto", peso: 650 });
  texto(c, "transf. 0.2", Xu(0.9), y1 + 12, { alinear: "center", tamano: 9.5, tono: "--texto", peso: 650 });
  // Primeras muestras de a una, después rápido
  const q = Math.min(1, t / 12);
  const hechas = Math.max(1, Math.round(N * q * q));
  const ultima = muestras[hechas - 1];
  punto(c, Xu(U1[hechas - 1]), y1 + 8, 4, "--texto");
  // Paso 2: el eje de demoras con el tramo del grupo elegido
  const y2 = 78, Xs = (s) => izq + (s / 15) * (der - izq);
  texto(c, "paso 2: U₂ genera la demora dentro del grupo", izq, y2 - 12, { tamano: 10.5, tono: "--texto-2", peso: 650 });
  rect(c, Xs(0), y2, Xs(5) - Xs(0), 8, "--dato-0", ultima.grupo === 0 ? 0.7 : 0.15);
  rect(c, Xs(6), y2, Xs(15) - Xs(6), 8, "--dato-2", ultima.grupo === 1 ? 0.7 : 0.15);
  punto(c, Xs(ultima.x), y2 + 4, 4, "--texto");
  // Histograma de la mezcla
  const abajo = altoPx - 22, arriba = y2 + 30;
  const clases = new Array(15).fill(0);
  for (let i = 0; i < hechas; i += 1) clases[Math.min(14, Math.floor(muestras[i].x))] += 1;
  const Y = (d) => abajo - (d / 0.24) * (abajo - arriba);
  clases.forEach((n, k) => { if (n) { const d = n / hechas; rect(c, Xs(k) + 1, Y(d), Xs(k + 1) - Xs(k) - 2, abajo - Y(d), k < 5 ? "--dato-0" : "--dato-2", 0.6); } });
  linea(c, Xs(0), Y(0.16), Xs(5), Y(0.16), { tono: "--texto", punteada: true, alfa: tramo(t, 8, 9) });
  linea(c, Xs(6), Y(0.2 / 9), Xs(15), Y(0.2 / 9), { tono: "--texto", punteada: true, alfa: tramo(t, 8, 9) });
  linea(c, izq, abajo, der, abajo, { tono: "--borde-fuerte" });
  for (const s of [0, 5, 6, 15]) texto(c, String(s), Xs(s), abajo + 13, { alinear: "center", tamano: 9.5, tono: "--texto-3" });
  texto(c, `${hechas} clientes: la mezcla de los dos grupos`, der, arriba - 4, { alinear: "right", tamano: 10, tono: "--texto-2", peso: 600 });
}
