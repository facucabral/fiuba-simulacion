/**
 * E[X] como punto de equilibrio: 8 clientes en efectivo (2.5 s promedio) y 2 por transferencia (10.5 s)
 * sobre una regla. El apoyo se corre hasta que la regla queda horizontal: en 4.1 s, que es
 * 0.8 · 2.5 + 0.2 · 10.5.
 */
import { texto, linea, punto, tramo, color } from "./comun.js";

export const alto = 0.62;
export const duracion = 9;
export const estatico = 6;

const pesos = [{ x: 2.5, n: 8, tono: "--dato-0" }, { x: 10.5, n: 2, tono: "--dato-1" }];
const media = 4.1;

export function dibujar(c, ancho, altoPx, t) {
  const izq = 16;
  const der = ancho - 16;
  const X = (v) => izq + (v / 15) * (der - izq);
  const yViga = altoPx * 0.55;
  const apoyo = 7.5 + (media - 7.5) * tramo(t, 1, 5);
  const torque = pesos.reduce((s, p) => s + p.n * (p.x - apoyo), 0);
  const angulo = Math.max(-0.22, Math.min(0.22, torque * 0.012));

  c.save();
  c.translate(X(apoyo), yViga);
  c.rotate(angulo);
  c.fillStyle = color("--borde-fuerte");
  c.fillRect(X(0) - X(apoyo), -2, X(15) - X(0), 4);
  for (const p of pesos) {
    for (let i = 0; i < p.n; i += 1) {
      const fila = Math.floor(i / 2);
      const col = i % 2;
      punto(c, X(p.x) - X(apoyo) + (col - 0.5) * 9, -8 - fila * 9, 4, p.tono);
    }
  }
  c.restore();

  // Apoyo
  c.save();
  c.fillStyle = color("--alerta");
  c.beginPath();
  c.moveTo(X(apoyo), yViga + 3);
  c.lineTo(X(apoyo) - 9, yViga + 20);
  c.lineTo(X(apoyo) + 9, yViga + 20);
  c.closePath(); c.fill();
  c.restore();
  linea(c, izq, yViga + 20, der, yViga + 20, { tono: "--borde" });
  for (const s of [0, 5, 10, 15]) texto(c, `${s} s`, X(s), yViga + 34, { alinear: "center", tamano: 10 });

  const equilibrada = Math.abs(apoyo - media) < 0.05;
  texto(c, equilibrada ? "equilibrio en E[X] = 4.1 s" : `apoyo en ${apoyo.toFixed(1)} s: se inclina`, ancho / 2, 14, { alinear: "center", tono: equilibrada ? "--alerta" : "--texto-3", peso: equilibrada ? 650 : 400, tamano: 11.5 });
}
