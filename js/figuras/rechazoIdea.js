/**
 * Aceptación y rechazo con funciones, sin metáforas: f_X(t) = 20t(1−t)³ y la curva c·f_Y(t) = 2.11
 * (f_Y uniforme). Cada candidato: sale t de Y, se sube hasta una altura al azar debajo de c·f_Y(t)
 * y se compara con f_X(t). Debajo de f_X → se acepta t (verde); entre las dos curvas → se descarta (rojo).
 */
import { uniformes, texto, linea, punto, trazo, tramo, rect } from "./comun.js";

export const alto = 0.78;
export const duracion = 14;
export const estatico = 13.5;

const fX = (t) => 20 * t * (1 - t) ** 3;
const C = 135 / 64;
const N = 14;
const T = uniformes(N, 31);
const U = uniformes(N, 37);
const candidatos = T.map((t, i) => ({ t, y: U[i] * C, acepta: U[i] * C <= fX(t) }));

export function dibujar(c, ancho, altoPx, tiempo) {
  const izq = 26, der = ancho - 10, arriba = 26, abajo = altoPx - 30;
  const X = (v) => izq + v * (der - izq);
  const Y = (v) => abajo - (v / 2.4) * (abajo - arriba);
  // Zonas
  const curva = [];
  for (let i = 0; i <= 160; i += 1) { const t = i / 160; curva.push([X(t), Y(fX(t))]); }
  rect(c, X(0), Y(C), X(1) - X(0), abajo - Y(C), "--error", 0.08);
  trazo(c, curva, { tono: "--exito", grosor: 2, rellenoHasta: abajo, alfaRelleno: 0.14 });
  linea(c, X(0), Y(C), X(1), Y(C), { tono: "--dato-1", grosor: 2, punteada: true });
  linea(c, izq, abajo, der, abajo, { tono: "--borde-fuerte" });
  texto(c, "c·f_Y(t) = 2.11", X(0.62), Y(C) - 6, { tamano: 10.5, tono: "--dato-1", peso: 650 });
  texto(c, "f_X(t)", X(0.27) + 6, Y(fX(0.25)) - 6, { tamano: 10.5, tono: "--exito", peso: 650 });
  for (const v of [0, 0.5, 1]) texto(c, String(v), X(v), abajo + 13, { alinear: "center", tamano: 10 });
  texto(c, "t", der, abajo + 13, { alinear: "right", tamano: 10 });

  const porCandidato = 0.9;
  const actual = Math.min(N - 1, Math.floor(tiempo / porCandidato));
  let aceptados = 0;
  for (let i = 0; i <= actual; i += 1) {
    const k = candidatos[i];
    const local = i === actual ? (tiempo - i * porCandidato) / porCandidato : 1;
    const subir = tramo(local, 0.05, 0.45);
    if (i === actual && local < 0.95) {
      linea(c, X(k.t), abajo, X(k.t), Y(C), { tono: "--texto-3", punteada: true, alfa: 0.7 });
      punto(c, X(k.t), abajo, 3.5, "--texto-2");
    }
    const yPx = abajo + (Y(k.y) - abajo) * subir;
    if (local > 0.45) punto(c, X(k.t), yPx, 4, k.acepta ? "--exito" : "--error");
    else punto(c, X(k.t), yPx, 3.5, "--texto-2");
    if (k.acepta && local > 0.6) { aceptados += 1; punto(c, X(k.t), abajo + 3 - 0, 2.6, "--exito"); }
  }
  const vistos = actual + 1;
  texto(c, `candidatos ${vistos} · aceptados ${aceptados}`, izq, 14, { tamano: 10.5, tono: "--texto-2", peso: 600 });
  texto(c, "a la larga se acepta 1/c ≈ 47 %", der, 14, { alinear: "right", tamano: 10, tono: "--texto-3" });
}
