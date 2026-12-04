/**
 * Dibuja la curva χ² con su umbral y la zona de rechazo, y marca un D². Lo usan la figura de la lógica
 * del test, el guion del ejercicio 19 y el interactivo de χ².
 */
import { densidadChi2 } from "../nucleo/estadistica.js";
import { texto, linea, trazo, flecha, punto } from "./comun.js";

export function dibujarCurvaChi2(c, { x, y, ancho, alto }, { gl, umbral, alfa, d2 = null, alfaMarca = 1, rotulos = true }) {
  const xmax = Math.max(umbral * 1.9, (d2 ?? 0) * 1.15, gl + 4 * Math.sqrt(2 * gl));
  let ymax = 0;
  for (let i = 1; i <= 200; i += 1) ymax = Math.max(ymax, Math.min(1, densidadChi2((xmax * i) / 200, gl)));
  ymax *= 1.15;
  const X = (v) => x + (v / xmax) * ancho;
  const Y = (v) => y + alto - (Math.min(v, ymax) / ymax) * alto;
  const izquierda = [], derecha = [];
  for (let i = 0; i <= 240; i += 1) {
    const v = (xmax * i) / 240 + 1e-6;
    const p = [X(v), Y(densidadChi2(v, gl))];
    (v <= umbral ? izquierda : derecha).push(p);
  }
  derecha.unshift([X(umbral), Y(densidadChi2(umbral, gl))]);
  trazo(c, izquierda, { tono: "--exito", grosor: 1.8, rellenoHasta: y + alto, alfaRelleno: 0.16 });
  trazo(c, derecha, { tono: "--error", grosor: 1.8, rellenoHasta: y + alto, alfaRelleno: 0.32 });
  linea(c, x, y + alto, x + ancho, y + alto, { tono: "--borde-fuerte" });
  linea(c, X(umbral), y + 4, X(umbral), y + alto, { tono: "--texto-2", grosor: 1.3, punteada: true });
  if (rotulos) {
    texto(c, `t = ${umbral}`, X(umbral) + 4, y + 12, { tamano: 10.5, tono: "--texto-2", peso: 650 });
    texto(c, "se acepta H₀", X(umbral * 0.42), y + alto - 8, { alinear: "center", tamano: 10, tono: "--exito", peso: 600 });
    texto(c, `rechazo (${Math.round(alfa * 100)} %)`, Math.min(X(umbral) + 6, x + ancho - 70), y + alto - 8, { tamano: 10, tono: "--error", peso: 600 });
    texto(c, "0", x, y + alto + 12, { tamano: 10, alinear: "center" });
    texto(c, "D² →", x + ancho, y + alto + 12, { tamano: 10, alinear: "right" });
  }
  if (d2 !== null) {
    const acepta = d2 < umbral;
    const px = X(d2);
    flecha(c, px, y - 2, px, y + alto - 3, { tono: acepta ? "--exito" : "--error", grosor: 2, alfa: alfaMarca });
    punto(c, px, y + alto, 4.5, acepta ? "--exito" : "--error", alfaMarca);
    texto(c, `D² = ${d2}`, Math.min(px + 5, x + ancho - 58), y + 4, { tamano: 11, tono: acepta ? "--exito" : "--error", peso: 700, alfa: alfaMarca });
  }
}
