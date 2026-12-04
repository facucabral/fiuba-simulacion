/**
 * Densidad y acumulada de la demora de la caja, una encima de la otra.
 * Un cursor recorre los segundos: arriba se pinta el área hasta x, abajo esa área es la altura de F(x).
 * Al final, el camino al revés: una altura U = 0.6 en F lleva a un tiempo (la transformada inversa).
 */
import { texto, linea, flecha, punto, trazo, tramo, escala, rect } from "./comun.js";

export const alto = 1.05;
export const duracion = 13;
export const estatico = 7;

const f = (x) => (x < 0 ? 0 : x <= 5 ? 0.16 : x < 6 ? 0 : x <= 15 ? 0.2 / 9 : 0);
const F = (x) => (x <= 0 ? 0 : x <= 5 ? 0.16 * x : x <= 6 ? 0.8 : x <= 15 ? 0.8 + (0.2 * (x - 6)) / 9 : 1);

export function dibujar(c, ancho, altoPx, t) {
  const izq = 30;
  const der = ancho - 10;
  const X = escala(0, 15, izq, der);
  const arriba = { y0: 18, y1: altoPx * 0.4 };
  const abajo = { y0: altoPx * 0.52, y1: altoPx - 22 };
  const Yf = escala(0, 0.18, arriba.y1, arriba.y0);
  const YF = escala(0, 1, abajo.y1, abajo.y0);
  const cursor = 15 * tramo(t, 0.5, 7.5);
  const reves = tramo(t, 8.2, 9.4);

  // Densidad
  texto(c, "densidad f(x)", izq, 12, { tono: "--texto-2", peso: 600 });
  linea(c, izq, arriba.y1, der, arriba.y1, { tono: "--borde-fuerte" });
  rect(c, X(0), Yf(0.16), X(Math.min(cursor, 5)) - X(0), arriba.y1 - Yf(0.16), "--dato-0", 0.35);
  if (cursor > 6) rect(c, X(6), Yf(0.2 / 9), X(cursor) - X(6), arriba.y1 - Yf(0.2 / 9), "--dato-0", 0.35);
  const curva = [];
  for (let i = 0; i <= 300; i += 1) { const x = (15 * i) / 300; curva.push([X(x), Yf(f(x))]); }
  trazo(c, curva, { tono: "--dato-0", grosor: 2 });

  // Acumulada
  texto(c, "acumulada F(x) = área pintada hasta x", izq, abajo.y0 - 8, { tono: "--texto-2", peso: 600 });
  linea(c, izq, abajo.y1, der, abajo.y1, { tono: "--borde-fuerte" });
  linea(c, izq, abajo.y0, izq, abajo.y1, { tono: "--borde-fuerte" });
  for (const v of [0, 0.8, 1]) texto(c, v === 0.8 ? "0.8" : `${v}`, izq - 5, YF(v) + 4, { alinear: "right", tamano: 10 });
  for (const s of [0, 5, 6, 15]) texto(c, `${s}`, X(s), abajo.y1 + 13, { alinear: "center", tamano: 10 });
  texto(c, "s", der, abajo.y1 + 13, { alinear: "right", tamano: 10 });
  const hecha = [];
  for (let i = 0; i <= 300; i += 1) { const x = (15 * i) / 300; if (x > cursor) break; hecha.push([X(x), YF(F(x))]); }
  const entera = [];
  for (let i = 0; i <= 300; i += 1) { const x = (15 * i) / 300; entera.push([X(x), YF(F(x))]); }
  trazo(c, entera, { tono: "--borde-fuerte", grosor: 1, alfa: 0.6 });
  trazo(c, hecha, { tono: "--dato-1", grosor: 2.4 });

  if (reves === 0) {
    linea(c, X(cursor), arriba.y0, X(cursor), abajo.y1, { tono: "--texto-3", punteada: true });
    punto(c, X(cursor), YF(F(cursor)), 4, "--dato-1");
    texto(c, `x = ${cursor.toFixed(1)} s`, Math.min(X(cursor) + 5, der - 70), arriba.y0 + 10, { tono: "--texto-2", tamano: 10.5 });
    texto(c, `F(x) = ${F(cursor).toFixed(2)}`, Math.min(X(cursor) + 6, der - 70), YF(F(cursor)) + 14, { tono: "--dato-1", tamano: 10.5, peso: 600 });
    if (cursor > 5 && cursor < 6.2) texto(c, "meseta: acá no termina nadie", X(6.4), YF(0.8) + 16, { tamano: 10 });
  } else {
    const u = 0.6;
    const x = u / 0.16;
    const a = tramo(t, 8.4, 9.6);
    const b = tramo(t, 9.6, 10.6);
    texto(c, "U = 0.6", izq + 3, YF(u) - 5, { tono: "--alerta", peso: 600, alfa: reves });
    if (a > 0) flecha(c, izq, YF(u), izq + (X(x) - izq) * a, YF(u), { tono: "--alerta", alfa: reves });
    if (b > 0) flecha(c, X(x), YF(u), X(x), YF(u) + (abajo.y1 - YF(u)) * b, { tono: "--alerta" });
    if (b >= 1) {
      texto(c, `${x.toFixed(2)} s`, X(x) + 5, abajo.y1 - 6, { tono: "--alerta", tamano: 10.5, peso: 650 });
      texto(c, "leer F al revés = inversa", X(6.5), YF(0.45), { tono: "--alerta", tamano: 10.5 });
    }
  }
}
