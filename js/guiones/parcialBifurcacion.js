/**
 * Parcial 1C 2025, Ej. 5: dx/dt = μx − x³.
 * Etapas: 0 la curva f(x) para μ < 0, = 0 y > 0 (los ceros son los equilibrios) · 1 estabilidad con el signo de f
 * · 2 el diagrama de bifurcación (pitchfork supercrítica en μ = 0).
 */
import { crearGuion, avance } from "./base.js";
import { texto, linea, flecha, punto, trazo } from "../figuras/comun.js";

export function crear(envoltura, datos) {
  return crearGuion(envoltura, datos, 0.8, (c, ancho, alto, estado) => {
    const p = (k) => avance(estado, k);
    const e = estado.etapa;
    const m = 26;
    if (e <= 1) {
      // μ recorre de −1 a 1 en la etapa 0; en la etapa 1 queda en μ = 1
      const mu = e === 0 ? -1 + 2 * estado.progreso : 1;
      const X = (v) => ancho / 2 + v * (ancho / 2 - m) / 1.6;
      const Y = (v) => alto / 2 - v * (alto / 2 - m) / 1.2;
      linea(c, m, Y(0), ancho - m, Y(0), { tono: "--borde-fuerte" });
      linea(c, X(0), m, X(0), alto - m, { tono: "--borde-fuerte" });
      const pts = [];
      for (let i = 0; i <= 120; i += 1) { const x = -1.6 + (3.2 * i) / 120; pts.push([X(x), Y(mu * x - x ** 3)]); }
      c.save(); c.beginPath(); c.rect(m, m, ancho - 2 * m, alto - 2 * m); c.clip(); trazo(c, pts, { tono: "--dato-0", grosor: 2 }); c.restore();
      texto(c, `f(x) = μx − x³ con μ = ${mu.toFixed(2)}`, m, 16, { tamano: 11, tono: "--texto-2", peso: 650 });
      const ceros = mu > 0 ? [-Math.sqrt(mu), 0, Math.sqrt(mu)] : [0];
      ceros.forEach((x) => {
        const estable = mu * 1 - 3 * x * x < 0 || (mu <= 0 && x === 0);
        punto(c, X(x), Y(0), 5, e === 1 ? (estable ? "--exito" : "--error") : "--texto");
      });
      if (e === 1) {
        // Flechas sobre el eje: f > 0 empuja a la derecha, f < 0 a la izquierda
        [-1.4, -0.5, 0.5, 1.4].forEach((x) => {
          const v = mu * x - x ** 3;
          flecha(c, X(x) - 10 * Math.sign(v), Y(0) + 14, X(x) + 10 * Math.sign(v), Y(0) + 14, { tono: "--alerta", grosor: 1.8, alfa: p(1) });
        });
        texto(c, "verde: estable (f′ < 0) · rojo: inestable (f′ > 0)", ancho / 2, alto - 8, { alinear: "center", tamano: 10.5, tono: "--texto-2", alfa: p(1) });
      }
      return;
    }
    // Diagrama de bifurcación: equilibrios x* en función de μ
    const X = (mu) => m + ((mu + 1) / 2) * (ancho - 2 * m);
    const Y = (x) => alto / 2 - x * (alto / 2 - m) / 1.1;
    linea(c, m, Y(0), ancho - m, Y(0), { tono: "--borde-fuerte" });
    linea(c, X(0), m, X(0), alto - m, { tono: "--borde-fuerte" });
    texto(c, "μ", ancho - m + 6, Y(0) + 4, { tamano: 11, tono: "--texto-3" });
    texto(c, "x*", X(0) - 4, m - 8, { alinear: "center", tamano: 11, tono: "--texto-3" });
    const q = p(2);
    linea(c, X(-1), Y(0), X(Math.min(0, -1 + 2 * q)), Y(0), { tono: "--exito", grosor: 2.6 });
    if (q > 0.5) {
      linea(c, X(0), Y(0), X((q - 0.5) * 2), Y(0), { tono: "--error", grosor: 2.6, punteada: true });
      for (const signo of [1, -1]) {
        const pts = [];
        for (let i = 0; i <= 60; i += 1) { const mu = ((q - 0.5) * 2 * i) / 60; pts.push([X(mu), Y(signo * Math.sqrt(mu))]); }
        trazo(c, pts, { tono: "--exito", grosor: 2.6 });
      }
    }
    texto(c, "pitchfork supercrítica en μ = 0", ancho / 2, 16, { alinear: "center", tamano: 11, tono: "--texto-2", peso: 650 });
    texto(c, "x* = ±√μ (estables)", X(0.35), Y(Math.sqrt(0.6)) - 10, { tamano: 10.5, tono: "--exito", peso: 650, alfa: Math.max(0, q * 2 - 1) });
    texto(c, "x* = 0 inestable", X(0.45), Y(0) + 16, { tamano: 10.5, tono: "--error", peso: 650, alfa: Math.max(0, q * 2 - 1) });
  }, 2400);
}
