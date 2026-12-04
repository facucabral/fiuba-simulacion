/**
 * Ley de los grandes números: tres simulaciones de la caja. Cada curva es el promedio de las demoras
 * hasta el cliente n. Al principio bailan; a medida que suman clientes se pegan a 4.1 s.
 */
import { uniformes, texto, linea, trazo, tramo } from "./comun.js";

export const alto = 0.62;
export const duracion = 10;
export const estatico = 8.5;

const N = 400;
const corridas = [3, 5, 9].map((semilla, k) => {
  const u = uniformes(N, semilla * 13);
  const v = uniformes(N, semilla * 17);
  let suma = 0;
  return { tono: ["--dato-0", "--dato-1", "--dato-2"][k], promedios: u.map((ui, i) => { suma += ui < 0.8 ? 5 * v[i] : 6 + 9 * v[i]; return suma / (i + 1); }) };
});

export function dibujar(c, ancho, altoPx, t) {
  const izq = 30, der = ancho - 10, arriba = 18, abajo = altoPx - 24;
  const X = (n) => izq + (Math.log(n) / Math.log(N)) * (der - izq);
  const Y = (v) => abajo - (v / 10) * (abajo - arriba);
  linea(c, izq, abajo, der, abajo, { tono: "--borde-fuerte" });
  linea(c, izq, arriba, izq, abajo, { tono: "--borde-fuerte" });
  linea(c, izq, Y(4.1), der, Y(4.1), { tono: "--alerta", punteada: true, grosor: 1.3 });
  texto(c, "4.1 s (valor real)", der, Y(4.1) - 5, { alinear: "right", tono: "--alerta", tamano: 10 });
  for (const v of [0, 5, 10]) texto(c, `${v}`, izq - 5, Y(v) + 4, { alinear: "right", tamano: 10 });
  for (const n of [1, 10, 100, 400]) texto(c, `${n}`, X(n), abajo + 13, { alinear: "center", tamano: 10 });
  texto(c, "clientes simulados", (izq + der) / 2, abajo + 13, { alinear: "center", tamano: 10 });
  texto(c, "promedio de demora hasta acá (s)", izq + 4, 11, { tamano: 10, tono: "--texto-2" });
  const hasta = Math.max(1, Math.round(N ** tramo(t, 0.3, 7.5)));
  for (const corrida of corridas) {
    const puntos = [];
    for (let i = 0; i < hasta; i += 1) puntos.push([X(i + 1), Y(Math.min(10, corrida.promedios[i]))]);
    trazo(c, puntos, { tono: corrida.tono, grosor: 1.6 });
  }
}
