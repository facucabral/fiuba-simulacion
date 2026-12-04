/**
 * Reloj chico de un LCG X ← (a·X + c) mod m desde X₀ = 0: la aguja recorre las horas en bucle
 * y quedan pintadas las visitadas. data-a, data-c, data-m, data-titulo.
 */
import { texto, flecha, punto, color } from "./comun.js";

export const alto = 1.0;
export const duracion = 9;
export const estatico = 8.9;

export function dibujar(c, ancho, altoPx, t, datos) {
  const a = Number(datos.a), inc = Number(datos.c), m = Number(datos.m);
  const recorrido = [0];
  while (recorrido.length < 3 * m) recorrido.push((a * recorrido[recorrido.length - 1] + inc) % m);
  const pasos = Math.min(recorrido.length - 1, Math.floor((t / 7) * (m + 1)));
  const r = Math.min(ancho, altoPx - 34) * 0.38;
  const cx = ancho / 2, cy = 22 + r + 4;
  const pos = (k) => { const ang = -Math.PI / 2 + (2 * Math.PI * k) / m; return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)]; };
  c.save(); c.strokeStyle = color("--borde"); c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); c.restore();
  const visitadas = new Set(recorrido.slice(0, pasos + 1));
  for (let i = Math.max(0, pasos - m); i < pasos; i += 1) {
    const [x1, y1] = pos(recorrido[i]);
    const [x2, y2] = pos(recorrido[i + 1]);
    if (recorrido[i] === recorrido[i + 1]) continue;
    flecha(c, x1, y1, x1 + (x2 - x1) * 0.82, y1 + (y2 - y1) * 0.82, { tono: i === pasos - 1 ? "--alerta" : datos.tono || "--dato-0", alfa: i === pasos - 1 ? 1 : 0.4, grosor: 1.3, punta: 5 });
  }
  for (let k = 0; k < m; k += 1) {
    const [x, y] = pos(k);
    const v = visitadas.has(k);
    punto(c, x, y, 8, v ? datos.tono || "--dato-0" : "--borde", v ? 1 : 0.7);
    texto(c, String(k), x, y + 3.5, { alinear: "center", tamano: 9.5, peso: 650, tono: v ? "--bg" : "--texto-3" });
  }
  const periodo = (() => { const vistos = new Map(); let x = 0, i = 0; while (!vistos.has(x)) { vistos.set(x, i); x = (a * x + inc) % m; i += 1; } return i - vistos.get(x); })();
  texto(c, datos.titulo || `a=${a}, c=${inc}`, cx, 13, { alinear: "center", tamano: 11, peso: 650, tono: "--texto-2" });
  texto(c, `período ${periodo} de ${m}`, cx, cy + 4, { alinear: "center", tamano: 10.5, peso: 650, tono: periodo === m ? "--exito" : "--error" });
}
