/**
 * Varianza como promedio de distancias al cuadrado: dos cajas con la misma media (4 s), una pareja y
 * otra desparramada. Las distancias a la media aparecen de a una y se acumula su promedio al cuadrado.
 */
import { texto, linea, punto, tramo } from "./comun.js";

export const alto = 0.72;
export const duracion = 10;
export const estatico = 8;

const filas = [
  { nombre: "caja pareja", valores: [3, 3.5, 4, 4, 4.5, 5, 3.2, 4.8], tono: "--dato-0" },
  { nombre: "caja desparramada", valores: [0.5, 1.5, 3, 4, 5, 6.5, 7.5, 4], tono: "--dato-1" },
];

export function dibujar(c, ancho, altoPx, t) {
  const izq = 14;
  const der = ancho - 14;
  const X = (v) => izq + (v / 8) * (der - izq);
  filas.forEach((fila, f) => {
    const y = 30 + f * (altoPx * 0.42);
    const media = fila.valores.reduce((a, b) => a + b, 0) / fila.valores.length;
    texto(c, fila.nombre, izq, y - 14, { tono: fila.tono, peso: 600, tamano: 10.5 });
    linea(c, izq, y + 14, der, y + 14, { tono: "--borde" });
    linea(c, X(media), y - 10, X(media), y + 20, { tono: "--alerta", grosor: 1.5 });
    let suma = 0;
    let mostrados = 0;
    fila.valores.forEach((v, i) => {
      const aparece = tramo(t, 1 + i * 0.7, 1.4 + i * 0.7);
      const yv = y + 6 - (i % 2) * 7;
      punto(c, X(v), yv, 3.5, fila.tono);
      if (aparece > 0) {
        linea(c, X(media), yv, X(media) + (X(v) - X(media)) * aparece, yv, { tono: fila.tono, grosor: 2, alfa: 0.7 });
        if (aparece >= 1) { suma += (v - media) ** 2; mostrados += 1; }
      }
    });
    const varianza = mostrados ? suma / mostrados : 0;
    texto(c, `promedio de (x − 4)² = ${varianza.toFixed(2)} s²`, der, y + 30, { alinear: "right", tamano: 10.5, tono: "--texto-2" });
  });
  for (const s of [0, 4, 8]) texto(c, `${s} s`, X(s), altoPx - 4, { alinear: "center", tamano: 10, tono: s === 4 ? "--alerta" : "--texto-3" });
}
