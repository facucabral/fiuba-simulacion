/**
 * Rechazo I: la densidad triangular en [0, 2] (pico 1 en t = 1) dentro de una caja de 2 × 1.
 * Se tiran puntos uniformes en la caja: los que caen bajo el triángulo se aceptan (su t es la muestra).
 * Área de la caja = 2, área bajo f = 1 → se acepta la mitad. Es Rechazo II con f_Y uniforme y c = M(b − a) = 2.
 */
import { uniformes, texto, linea, punto, trazo, rect } from "./comun.js";

export const alto = 0.72;
export const duracion = 12;
export const estatico = 11.5;

const N = 60;
const T = uniformes(N, 1234).map((u) => 2 * u);
const H = uniformes(N, 98765);
const f = (t) => (t <= 1 ? t : 2 - t);

export function dibujar(c, ancho, altoPx, tiempo) {
  const izq = 24, der = ancho - 12, arriba = 44, abajo = altoPx - 24;
  const X = (v) => izq + (v / 2) * (der - izq);
  const Y = (v) => abajo - (v / 1.15) * (abajo - arriba);
  rect(c, X(0), Y(1), X(2) - X(0), abajo - Y(1), "--error", 0.07);
  linea(c, X(0), Y(1), X(2), Y(1), { tono: "--dato-1", grosor: 1.6, punteada: true });
  linea(c, X(2), Y(1), X(2), abajo, { tono: "--dato-1", grosor: 1.6, punteada: true });
  linea(c, X(0), Y(1), X(0), abajo, { tono: "--dato-1", grosor: 1.6, punteada: true });
  trazo(c, [[X(0), Y(0)], [X(1), Y(1)], [X(2), Y(0)]], { tono: "--exito", grosor: 2, rellenoHasta: abajo, alfaRelleno: 0.16 });
  linea(c, izq, abajo, der, abajo, { tono: "--borde-fuerte" });
  const hechos = Math.min(N, Math.floor((tiempo / 10) * N));
  let ok = 0;
  for (let i = 0; i < hechos; i += 1) {
    const acepta = H[i] <= f(T[i]);
    if (acepta) ok += 1;
    punto(c, X(T[i]), Y(H[i]), 3, acepta ? "--exito" : "--error", 0.85);
  }
  texto(c, "caja: ancho b − a = 2, alto M = 1", 8, 14, { tamano: 10.5, tono: "--dato-1", peso: 650 });
  if (hechos) texto(c, `aceptados ${ok}/${hechos} (teórico 50 %)`, 8, 30, { tamano: 10.5, tono: "--exito", peso: 650 });
  for (const v of [0, 1, 2]) texto(c, String(v), X(v), abajo + 13, { alinear: "center", tamano: 9.5, tono: "--texto-3" });
}
