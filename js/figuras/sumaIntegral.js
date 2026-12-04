/**
 * Discreta suma, continua integra: la misma E[X] = 4.1 s calculada de dos formas.
 * Izquierda: dos barras (valor × probabilidad) que se suman. Derecha: la densidad partida en
 * rebanadas cada vez más finas; la suma de x · f(x) · ancho se acerca a la integral.
 */
import { texto, linea, rect, trazo, tramo } from "./comun.js";

export const alto = 0.42;
export const duracion = 12;
export const estatico = 10;

const f = (x) => (x <= 5 ? 0.16 : x < 6 ? 0 : 0.2 / 9);

export function dibujar(c, ancho, altoPx, t) {
  const medio = ancho / 2;
  const base = altoPx - 34;
  const techo = 30;

  // ── Discreta
  {
    const izq = 10, der = medio - 12;
    const X = (v) => izq + (v / 15) * (der - izq);
    const Y = (p) => base - p * (base - techo);
    texto(c, "discreta: Σ valor × prob.", izq, 14, { tono: "--texto-2", peso: 600, tamano: 10.5 });
    linea(c, izq, base, der, base, { tono: "--borde-fuerte" });
    const a = tramo(t, 0.5, 1.5);
    const b = tramo(t, 2, 3);
    rect(c, X(2.5) - 6, Y(0.8 * a), 12, base - Y(0.8 * a), "--dato-0", 0.8);
    rect(c, X(10.5) - 6, Y(0.2 * b), 12, base - Y(0.2 * b), "--dato-1", 0.8);
    texto(c, "2.5 s", X(2.5), base + 12, { alinear: "center", tamano: 10 });
    texto(c, "10.5 s", X(10.5), base + 12, { alinear: "center", tamano: 10 });
    if (a >= 1) texto(c, "0.8", X(2.5) + 9, Y(0.8) + 9, { tamano: 10, tono: "--dato-0" });
    if (b >= 1) texto(c, "0.2", X(10.5) + 9, Y(0.2) + 9, { tamano: 10, tono: "--dato-1" });
    const linea1 = a >= 1 ? "2.5·0.8 = 2.0" : "";
    const linea2 = b >= 1 ? " + 10.5·0.2 = 2.1" : "";
    texto(c, linea1 + linea2, izq, base + 26, { tamano: 10, tono: "--texto-2" });
    if (b >= 1) texto(c, "= 4.1 s", der, Y(0.8) + 4, { alinear: "right", tamano: 11, tono: "--alerta", peso: 650 });
  }

  // ── Continua
  {
    const izq = medio + 12, der = ancho - 10;
    const X = (v) => izq + (v / 15) * (der - izq);
    const Y = (d) => base - (d / 0.18) * (base - techo);
    texto(c, "continua: ∫ x · f(x) dx", izq, 14, { tono: "--texto-2", peso: 600, tamano: 10.5 });
    linea(c, izq, base, der, base, { tono: "--borde-fuerte" });
    const etapas = [5, 15, 60, 300];
    const etapa = Math.min(etapas.length - 1, Math.floor(t / 2.6));
    const n = etapas[etapa];
    const ancho1 = 15 / n;
    let suma = 0;
    for (let i = 0; i < n; i += 1) {
      const centro = (i + 0.5) * ancho1;
      const altura = f(centro);
      suma += centro * altura * ancho1;
      if (altura > 0) rect(c, X(i * ancho1) + 0.5, Y(altura), Math.max(1, X(ancho1) - X(0) - 1), base - Y(altura), i * ancho1 < 5.5 ? "--dato-0" : "--dato-1", 0.55);
    }
    const curva = [];
    for (let i = 0; i <= 200; i += 1) { const x = (15 * i) / 200; curva.push([X(x), Y(f(x))]); }
    trazo(c, curva, { tono: "--texto-2", grosor: 1.2 });
    texto(c, `${n} rebanadas de ${ancho1 < 1 ? ancho1.toFixed(2) : ancho1.toFixed(0)} s`, izq, base + 12, { tamano: 10 });
    texto(c, `Σ x·f(x)·ancho = ${suma.toFixed(2)}`, izq, base + 26, { tamano: 10, tono: "--texto-2" });
    if (etapa === etapas.length - 1) texto(c, "→ 4.1 s", der, Y(0.16) + 4, { alinear: "right", tamano: 11, tono: "--alerta", peso: 650 });
  }
}
