/**
 * De dónde sale la curva χ²: se repite muchas veces el experimento "tirar un dado perfecto 96 veces y calcular D²"
 * y se apilan los D² en un histograma. El histograma toma la forma de la curva χ² con 5 grados de libertad:
 * su promedio queda en 5 (= gl) y solo el 5 % de las tandas pasa el umbral 11.07 aunque el dado sea perfecto.
 */
import { densidadChi2 } from "../nucleo/estadistica.js";
import { azar, texto, linea, rect, trazo } from "./comun.js";

export const alto = 0.8;
export const duracion = 16;
export const estatico = 15.5;

const TANDAS = 500, TIROS = 96, CARAS = 6, UMBRAL = 11.07, GL = 5;
const XMAX = 20, ANCHO_CLASE = 1;

// Los D² de las 500 tandas, siempre los mismos (semilla fija)
const valores = (() => {
  const r = azar(7);
  return Array.from({ length: TANDAS }, () => {
    const cuenta = new Array(CARAS).fill(0);
    for (let i = 0; i < TIROS; i += 1) cuenta[Math.floor(r() * CARAS)] += 1;
    const esperado = TIROS / CARAS;
    return cuenta.reduce((s, n) => s + (n - esperado) ** 2 / esperado, 0);
  });
})();

export function dibujar(c, ancho, altoPx, t) {
  // En los primeros 12 s se suman tandas (al principio de a una, después rápido); al final queda quieto
  const q = Math.min(1, t / 12);
  const hechas = Math.max(1, Math.round(TANDAS * q * q));
  const izq = 14, der = ancho - 12, arriba = 48, abajo = altoPx - 30;
  const X = (v) => izq + (v / XMAX) * (der - izq);
  const clases = new Array(XMAX / ANCHO_CLASE).fill(0);
  let suma = 0, pasan = 0;
  for (let i = 0; i < hechas; i += 1) {
    const v = valores[i];
    suma += v;
    if (v >= UMBRAL) pasan += 1;
    const k = Math.floor(v / ANCHO_CLASE);
    if (k < clases.length) clases[k] += 1;
  }
  // Escala: densidad, para poder superponer la curva
  const ymax = 0.18;
  const Y = (d) => abajo - (Math.min(d, ymax) / ymax) * (abajo - arriba);
  clases.forEach((n, k) => {
    if (!n) return;
    const d = n / (hechas * ANCHO_CLASE);
    const desde = k * ANCHO_CLASE;
    rect(c, X(desde) + 1, Y(d), X(desde + ANCHO_CLASE) - X(desde) - 2, abajo - Y(d), desde >= UMBRAL ? "--error" : "--dato-0", 0.6);
  });
  // Curva χ²₅ encima
  const pts = [];
  for (let i = 1; i <= 160; i += 1) { const v = (XMAX * i) / 160; pts.push([X(v), Y(densidadChi2(v, GL))]); }
  trazo(c, pts, { tono: "--texto", grosor: 1.6, alfa: 0.35 + 0.65 * q });
  linea(c, izq, abajo, der, abajo, { tono: "--borde-fuerte" });
  linea(c, X(UMBRAL), arriba - 4, X(UMBRAL), abajo, { tono: "--error", punteada: true });
  texto(c, "t = 11.07", X(UMBRAL) + 4, arriba + 6, { tamano: 10, tono: "--error", peso: 650 });
  const media = suma / hechas;
  linea(c, X(media), arriba + 14, X(media), abajo, { tono: "--exito", grosor: 1.6 });
  texto(c, `promedio ${media.toFixed(1)}`, X(media) + 4, arriba + 22, { tamano: 10, tono: "--exito", peso: 650 });
  for (const v of [0, 5, 10, 15, 20]) texto(c, String(v), X(v), abajo + 13, { alinear: "center", tamano: 9.5, tono: "--texto-3" });
  texto(c, `dado perfecto, ${hechas} tandas de 96 tiros`, izq, 14, { tamano: 10.5, tono: "--texto-2", peso: 650 });
  texto(c, `pasan t por mala suerte: ${pasan} (${((100 * pasan) / hechas).toFixed(1)} %)`, izq, 30, { tamano: 10.5, tono: "--error", peso: 650 });
  texto(c, "D² de cada tanda →", der, altoPx - 4, { alinear: "right", tamano: 9.5, tono: "--texto-3" });
}
