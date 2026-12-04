/**
 * Ejemplo de la Teórica 3: f_X(t) = 20t(1−t)³ con f_Y = 1 (uniforme en [0, 1]).
 * Etapas: 0 las dos densidades · 1 el máximo de f_X en t = 1/4 (derivada 0) · 2 la recta c = 135/64,
 * con la zona aceptada (bajo f_X, área 1) y la descartada (entre f_X y c, área c − 1).
 */
import { crearGuion, avance } from "./base.js";
import { texto, linea, punto, trazo, rect } from "../figuras/comun.js";

const fX = (t) => 20 * t * (1 - t) ** 3;
const C = 135 / 64;

export function crear(envoltura, datos) {
  return crearGuion(envoltura, datos, 0.6, (c, ancho, alto, estado) => {
    const p = (k) => avance(estado, k);
    const e = estado.etapa;
    const izq = 26, der = ancho - 12, arriba = 26, abajo = alto - 24;
    const X = (v) => izq + v * (der - izq);
    const Y = (v) => abajo - (v / 2.4) * (abajo - arriba);
    if (e >= 2) rect(c, X(0), Y(C), (X(1) - X(0)) * p(2), abajo - Y(C), "--error", 0.12);
    const curva = Array.from({ length: 161 }, (_, i) => { const t = i / 160; return [X(t), Y(fX(t))]; });
    trazo(c, curva, { tono: "--exito", grosor: 2, rellenoHasta: abajo, alfaRelleno: e >= 2 ? 0.22 : 0.1 });
    linea(c, X(0), Y(1), X(1), Y(1), { tono: "--texto-2", grosor: 1.4, alfa: e === 0 ? 0.3 + 0.7 * p(0) : 0.35 });
    texto(c, "f_Y(t) = 1", X(0.78), Y(1) - 6, { tamano: 10, tono: "--texto-2", alfa: e === 0 ? p(0) : 0.5 });
    texto(c, "f_X(t) = 20t(1 − t)³", X(0.56) + 6, Y(fX(0.56)) - 4, { tamano: 10.5, tono: "--exito", peso: 650 });
    if (e >= 1) {
      const a = p(1);
      linea(c, X(0.25) - 40, Y(C), X(0.25) + 40, Y(C), { tono: "--alerta", grosor: 1.6, alfa: a });
      punto(c, X(0.25), Y(C), 4.5, "--alerta", a);
      linea(c, X(0.25), Y(C), X(0.25), abajo, { tono: "--alerta", punteada: true, alfa: a });
      texto(c, "pendiente 0 en t = 1/4", X(0.25) + 6, Y(C) - 10, { tamano: 10.5, tono: "--alerta", peso: 700, alfa: e === 1 ? a : 0 });
    }
    if (e >= 2) {
      const a = p(2);
      linea(c, X(0), Y(C), X(0) + (X(1) - X(0)) * a, Y(C), { tono: "--dato-1", grosor: 2, punteada: true });
      texto(c, "c = 135/64 ≈ 2.11", X(0.55), Y(C) - 6, { tamano: 10.5, tono: "--dato-1", peso: 700, alfa: a });
      texto(c, "verde: área 1 (se acepta) · rojo: área c − 1 (se descarta) → acepta 1/c ≈ 47 %", ancho / 2, 14, { alinear: "center", tamano: 10, tono: "--texto-2", peso: 650, alfa: a });
    }
    linea(c, izq, abajo, der, abajo, { tono: "--borde-fuerte" });
    for (const v of [0, 0.25, 0.5, 0.75, 1]) texto(c, String(v), X(v), abajo + 13, { alinear: "center", tamano: 9.5, tono: "--texto-3" });
  });
}
