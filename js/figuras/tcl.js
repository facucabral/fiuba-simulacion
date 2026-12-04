/**
 * Teorema central del límite: histograma de promedios de tandas de n demoras de la caja.
 * Con n = 1 se ve la forma rara de la caja (dos escalones); con n = 2, 5 y 30 los promedios se
 * amontonan alrededor de 4.1 s con forma de campana, cada vez más angosta.
 */
import { azar, texto, linea, rect, tramo } from "./comun.js";

export const alto = 0.62;
export const duracion = 12;
export const estatico = 10;

const TANDAS = 1500;
const tamanos = [1, 2, 5, 30];
const histogramas = tamanos.map((n, k) => {
  const r = azar(100 + k);
  const cajitas = new Array(60).fill(0);
  for (let i = 0; i < TANDAS; i += 1) {
    let suma = 0;
    for (let j = 0; j < n; j += 1) suma += r() < 0.8 ? 5 * r() : 6 + 9 * r();
    cajitas[Math.min(59, Math.floor((suma / n) / 0.25))] += 1;
  }
  return cajitas;
});

export function dibujar(c, ancho, altoPx, t) {
  const izq = 12, der = ancho - 10, arriba = 40, abajo = altoPx - 24;
  const etapa = Math.min(3, Math.floor(t / 3));
  const aparece = tramo(t - etapa * 3, 0, 0.5);
  const cajitas = histogramas[etapa];
  const maximo = Math.max(...cajitas);
  const anchoCajita = (der - izq) / 60;
  linea(c, izq, abajo, der, abajo, { tono: "--borde-fuerte" });
  cajitas.forEach((cantidad, i) => {
    const h = (cantidad / maximo) * (abajo - arriba) * aparece;
    rect(c, izq + i * anchoCajita, abajo - h, Math.max(1, anchoCajita - 1), h, "--dato-0", 0.75);
  });
  const x41 = izq + (4.1 / 15) * (der - izq);
  linea(c, x41, arriba, x41, abajo, { tono: "--alerta", punteada: true });
  for (const s of [0, 5, 10, 15]) texto(c, `${s} s`, izq + (s / 15) * (der - izq), abajo + 13, { alinear: "center", tamano: 10 });
  const n = tamanos[etapa];
  texto(c, n === 1 ? "demora de 1 cliente (la forma de la caja)" : `promedio de tandas de ${n} clientes`, izq, 14, { tono: "--texto-2", peso: 600, tamano: 10.5 });
  tamanos.forEach((m, i) => texto(c, `n=${m}`, izq + i * 40, 30, { alinear: "left", tamano: 10, tono: i === etapa ? "--alerta" : "--texto-3", peso: i === etapa ? 650 : 400 }));
}
