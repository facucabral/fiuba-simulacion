/**
 * Binomial con n = 3 y p = 0.2, de las dos formas.
 * Arriba: tres Bernoulli (tres rectas cortadas en 0.2) con U = 0.35, 0.12, 0.77 → un solo "sí" → X = 1.
 * Abajo: una sola recta cortada con las probabilidades de 0, 1, 2 y 3 "sí"; U = 0.6 cae en el tramo de 1.
 */
import { texto, rect, linea, punto, tramo } from "./comun.js";

export const alto = 0.9;
export const duracion = 12;
export const estatico = 11;

const P = 0.2;
const US = [0.35, 0.12, 0.77];
const TABLA = [0.512, 0.384, 0.096, 0.008];
const TONOS = ["--dato-0", "--dato-1", "--dato-2", "--dato-3"];

export function dibujar(c, ancho, altoPx, t) {
  const izq = 58, der = ancho - 12;
  const X = (u) => izq + u * (der - izq);
  texto(c, "forma 1: tres clientes, una U cada uno", 8, 14, { tamano: 10.5, tono: "--texto-2", peso: 650 });
  let si = 0;
  US.forEach((u, i) => {
    const y = 30 + i * 26;
    rect(c, X(0), y, X(P) - X(0) - 1, 14, "--exito", 0.55);
    rect(c, X(P), y, X(1) - X(P), 14, "--borde", 0.5);
    texto(c, `cliente ${i + 1}`, izq - 6, y + 11, { alinear: "right", tamano: 9.5, tono: "--texto-3" });
    const a = tramo(t, 0.5 + i * 1.3, 1.2 + i * 1.3);
    if (a > 0) {
      punto(c, X(u), y + 7, 4, "--texto", a);
      const esSi = u < P;
      if (a >= 1 && esSi) si += 1;
      const aLaIzquierda = u > 0.55;
      texto(c, `U = ${u} → ${esSi ? "sí" : "no"}`, aLaIzquierda ? X(u) - 8 : X(u) + 8, y + 11, { alinear: aLaIzquierda ? "right" : "left", tamano: 9.5, tono: esSi ? "--exito" : "--texto-2", peso: 650, alfa: a });
    }
  });
  texto(c, "sí (0.2)", X(P / 2), 27, { alinear: "center", tamano: 9, tono: "--exito" });
  texto(c, `X = cantidad de “sí” = ${si}`, 8, 30 + 3 * 26 + 4, { tamano: 10.5, tono: "--texto", peso: 700, alfa: tramo(t, 4.4, 5) });

  const y0 = 30 + 3 * 26 + 50;
  const b = tramo(t, 5.5, 6.5);
  linea(c, 8, y0 - 28, ancho - 8, y0 - 28, { tono: "--borde", alfa: b });
  texto(c, "forma 2: una sola U contra la tabla", 8, y0 - 14, { tamano: 10.5, tono: "--texto-2", peso: 650, alfa: b });
  let acum = 0;
  TABLA.forEach((p, k) => {
    rect(c, X(acum), y0, (X(acum + p) - X(acum) - 1) * b, 18, TONOS[k], 0.7);
    if (p > 0.2) texto(c, `${k}: ${p}`, (X(acum) + X(acum + p)) / 2, y0 + 13, { alinear: "center", tamano: 9.5, tono: "--texto", peso: 650, alfa: b });
    acum += p;
  });
  texto(c, "2 (0.096) y 3 (0.008): los tramos finos de la derecha", X(1), y0 + 32, { alinear: "right", tamano: 9, tono: "--texto-3", alfa: b });
  texto(c, "X", izq - 6, y0 + 13, { alinear: "right", tamano: 9.5, tono: "--texto-3", alfa: b });
  const d = tramo(t, 7, 8);
  if (d > 0) {
    linea(c, X(0.6), y0 - 6, X(0.6), y0 + 20, { tono: "--texto", grosor: 1.4, alfa: d });
    texto(c, "U = 0.6 → cae en el tramo de 1 → X = 1", 8, altoPx - 8, { tamano: 10.5, tono: "--dato-1", peso: 700, alfa: d });
  }
}
