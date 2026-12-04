/**
 * Parcial 1C 2026, Ej. 1 (y 1C 2025, Ej. 2): densidad triangular f = t en [0,1], 2 − t en (1,2].
 * Etapas: 0 el triángulo · 1 acumulada tramo 1 · 2 tramo 2 y el corte u = 1/2 · 3 la inversa por zonas
 * · 4, 5, 6 los números del enunciado (0.72, 0.18, 0.55) rebotando en F.
 */
import { crearGuion, avance } from "./base.js";
import { texto, linea, flecha, punto, trazo, rect } from "../figuras/comun.js";

const f = (t) => (t < 0 || t > 2 ? 0 : t <= 1 ? t : 2 - t);
const F = (t) => (t <= 0 ? 0 : t >= 2 ? 1 : t <= 1 ? (t * t) / 2 : 1 - ((2 - t) ** 2) / 2);
const inversa = (u) => (u <= 0.5 ? Math.sqrt(2 * u) : 2 - Math.sqrt(2 * (1 - u)));
const NUMEROS = [0.72, 0.18, 0.55];

export function crear(envoltura, datos) {
  return crearGuion(envoltura, datos, 1.05, (c, ancho, alto, estado) => {
    const p = (k) => avance(estado, k);
    const izq = 34, der = ancho - 14;
    const X = (t) => izq + (t / 2.15) * (der - izq);
    const tramo1 = "--dato-0", tramo2 = "--dato-2";

    // Arriba: la densidad
    const a0 = 26, a1 = alto * 0.38;
    const Yf = (v) => a1 - (v / 1.15) * (a1 - a0);
    texto(c, "densidad f(t)", izq, 13, { tamano: 11, tono: "--texto-2", peso: 600 });
    linea(c, izq, a1, der, a1, { tono: "--borde-fuerte" });
    for (const t of [0, 1, 2]) texto(c, String(t), X(t), a1 + 13, { alinear: "center", tamano: 10 });
    const curvaf = [];
    for (let i = 0; i <= 120; i += 1) { const t = (2 * i) / 120; curvaf.push([X(t), Yf(f(t))]); }
    const sombra = (desde, hasta, tono, alfa) => {
      const pts = curvaf.filter(([px]) => px >= X(desde) - 0.5 && px <= X(hasta) + 0.5);
      trazo(c, pts, { tono, grosor: 0.01, rellenoHasta: a1, alfaRelleno: alfa });
    };
    if (estado.etapa >= 1) sombra(0, Math.min(1, p(1) * 1), tramo1, 0.28);
    if (estado.etapa >= 2) sombra(1, 1 + p(2), tramo2, 0.28);
    trazo(c, curvaf.slice(0, Math.max(2, Math.round(121 * Math.min(1, p(0) * 1.4)))), { tono: "--texto", grosor: 2 });
    if (p(0) > 0.7) {
      texto(c, "altura 1", X(1), Yf(1) - 6, { alinear: "center", tamano: 10.5, tono: "--texto-2" });
      if (estado.etapa === 0) texto(c, "área = base·altura/2 = 2·1/2 = 1 ✓", X(1), Yf(0.35), { alinear: "center", tamano: 10.5, tono: "--exito", peso: 650 });
    }
    if (estado.etapa >= 1) texto(c, "área ½", X(0.66), Yf(0.22), { alinear: "center", tamano: 10.5, tono: tramo1, peso: 650, alfa: p(1) });
    if (estado.etapa >= 2) texto(c, "área ½", X(1.34), Yf(0.22), { alinear: "center", tamano: 10.5, tono: tramo2, peso: 650, alfa: p(2) });

    // Abajo: la acumulada
    const b0 = alto * 0.5, b1 = alto - 22;
    const YF = (v) => b1 - v * (b1 - b0);
    linea(c, izq, b1, der, b1, { tono: "--borde-fuerte" });
    linea(c, izq, b0 - 4, izq, b1, { tono: "--borde-fuerte" });
    for (const v of [0, 0.5, 1]) texto(c, String(v), izq - 5, YF(v) + 4, { alinear: "right", tamano: 10 });
    for (const t of [0, 1, 2]) texto(c, String(t), X(t), b1 + 13, { alinear: "center", tamano: 10 });
    if (estado.etapa >= 1) {
      texto(c, "acumulada F(t) = área hasta t", izq + 6, b0 - 8, { tamano: 10.5, tono: "--texto-2", peso: 600 });
      const hasta1 = Math.min(1, p(1));
      const c1 = [];
      for (let i = 0; i <= 60; i += 1) { const t = (i / 60) * hasta1; c1.push([X(t), YF(F(t))]); }
      trazo(c, c1, { tono: tramo1, grosor: 2.4 });
      if (p(1) >= 1 && estado.etapa === 1) texto(c, "t²/2 → F(1) = ½", X(1) + 6, YF(0.5) + 4, { tamano: 10.5, tono: tramo1, peso: 650 });
    }
    if (estado.etapa >= 2) {
      const c2 = [];
      for (let i = 0; i <= 60; i += 1) { const t = 1 + (i / 60) * p(2); c2.push([X(t), YF(F(t))]); }
      trazo(c, c2, { tono: tramo2, grosor: 2.4 });
      linea(c, izq, YF(0.5), der, YF(0.5), { tono: "--alerta", punteada: true, alfa: p(2) });
      texto(c, "corte: u = F(1) = ½", der, YF(0.5) - 5, { alinear: "right", tamano: 10.5, tono: "--alerta", peso: 650, alfa: p(2) });
      if (estado.etapa === 2) texto(c, "1 − (2−t)²/2", X(1.45), YF(0.92), { tamano: 10.5, tono: tramo2, peso: 650, alfa: p(2) });
    }
    if (estado.etapa >= 3) {
      const a = estado.etapa === 3 ? p(3) : 0.55;
      rect(c, izq - 30, YF(0.5), 6, YF(0) - YF(0.5), tramo1, a);
      rect(c, izq - 30, YF(1), 6, YF(0.5) - YF(1), tramo2, a);
      if (estado.etapa === 3) {
        texto(c, "U ≤ ½ → T = √(2U)", X(0.08), YF(0.22), { tamano: 11, tono: tramo1, peso: 700, alfa: a });
        texto(c, "U > ½ → T = 2 − √(2(1−U))", X(0.08), YF(0.8), { tamano: 11, tono: tramo2, peso: 700, alfa: a });
      }
    }
    // Los tres números del enunciado
    NUMEROS.forEach((u, i) => {
      const etapa = 4 + i;
      if (estado.etapa < etapa) return;
      const actual = estado.etapa === etapa;
      const q = actual ? estado.progreso : 1;
      const t = inversa(u);
      const tono = u <= 0.5 ? tramo1 : tramo2;
      const alfa = actual ? 1 : 0.35;
      const h = Math.min(1, q * 2), v = Math.max(0, q * 2 - 1);
      texto(c, `U = ${u}`, izq + 4, YF(u) - 5, { tamano: 10.5, tono, peso: 700, alfa });
      flecha(c, izq, YF(u), izq + (X(t) - izq) * h, YF(u), { tono, grosor: 1.8, alfa });
      if (v > 0) flecha(c, X(t), YF(u), X(t), YF(u) + (b1 - YF(u)) * v, { tono, grosor: 1.8, alfa });
      if (v >= 1) {
        punto(c, X(t), b1, 4, tono, alfa);
        if (actual) texto(c, `T = ${t.toFixed(3)} h (tramo ${u <= 0.5 ? 1 : 2})`, X(t) + (t > 1.2 ? -6 : 6), b1 - 8, { alinear: t > 1.2 ? "right" : "left", tamano: 11, tono, peso: 700 });
      }
    });
  });
}
