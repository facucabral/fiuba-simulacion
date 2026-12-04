/**
 * Parcial 1C 2025, Ej. 1: paseo al azar en un triángulo (horario con p, antihorario con 1 − p).
 * Etapas: 0 el grafo y la matriz · 1 irreducible · 2 ciclos de largo 2 y 3 (aperiódica) · 3 π = (1/3, 1/3, 1/3)
 * · 4 la trampa: p = 1, solo gira para un lado y no hay límite.
 */
import { crearGuion, avance } from "./base.js";
import { texto, punto, rect, flecha, color } from "../figuras/comun.js";

function arista(c, a, b, curva, tono, grosor, alfa) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const nx = -(b[1] - a[1]), ny = b[0] - a[0];
  const largo = Math.hypot(nx, ny);
  const cx = mx + (nx / largo) * curva, cy = my + (ny / largo) * curva;
  c.save(); c.globalAlpha = alfa; c.strokeStyle = c.fillStyle = color(tono); c.lineWidth = grosor;
  c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(cx, cy, b[0], b[1]); c.stroke();
  const ang = Math.atan2(b[1] - cy, b[0] - cx);
  c.beginPath(); c.moveTo(b[0], b[1]);
  c.lineTo(b[0] - 7 * Math.cos(ang - 0.45), b[1] - 7 * Math.sin(ang - 0.45));
  c.lineTo(b[0] - 7 * Math.cos(ang + 0.45), b[1] - 7 * Math.sin(ang + 0.45));
  c.closePath(); c.fill(); c.restore();
  // Rótulo afuera de la curva, para no tapar la flecha
  const fuera = curva / 2 + Math.sign(curva) * 12;
  return [mx + (nx / largo) * fuera, my + (ny / largo) * fuera];
}

export function crear(envoltura, datos) {
  return crearGuion(envoltura, datos, 0.85, (c, ancho, alto, estado) => {
    const p = (k) => avance(estado, k);
    const e = estado.etapa;
    const cx = ancho * (e >= 3 ? 0.32 : 0.5), cy = alto * 0.52, R = Math.min(ancho * 0.27, alto * 0.38);
    const vert = [0, 1, 2].map((i) => [cx + R * Math.sin((2 * Math.PI * i) / 3), cy - R * Math.cos((2 * Math.PI * i) / 3)]);
    const recortar = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L]; };
    const trampa = e === 4;
    for (let i = 0; i < 3; i += 1) {
      const j = (i + 1) % 3;
      const a = recortar(vert[i], vert[j], 16), b = recortar(vert[j], vert[i], 16);
      const ciclo3 = e === 2 && p(2) > 0.5;
      const ciclo2 = e === 2 && i === 0;
      const tonoH = ciclo3 ? "--dato-1" : ciclo2 ? "--dato-2" : "--dato-0";
      const pos = arista(c, a, b, -18, tonoH, ciclo3 || ciclo2 ? 2.6 : 1.6, 1);
      texto(c, trampa ? "1" : "p", pos[0], pos[1] + 4, { alinear: "center", tamano: 11, tono: tonoH, peso: 700 });
      const a2 = recortar(vert[j], vert[i], 16), b2 = recortar(vert[i], vert[j], 16);
      const pos2 = arista(c, a2, b2, -18, ciclo2 ? "--dato-2" : "--alerta", ciclo2 ? 2.6 : 1.6, trampa ? 0.12 : 1);
      texto(c, trampa ? "0" : "1−p", pos2[0], pos2[1] + 4, { alinear: "center", tamano: 11, tono: "--alerta", peso: 700, alfa: trampa ? 0.4 : 1 });
    }
    const girando = trampa ? Math.floor(estado.progreso * 5.99) % 3 : -1;
    vert.forEach(([x, y], i) => {
      punto(c, x, y, 14, e === 1 ? "--exito" : "--texto-2", e === 1 ? 0.4 + 0.6 * p(1) : girando === i ? 1 : 0.55);
      texto(c, String(i + 1), x, y + 4, { alinear: "center", tamano: 12, tono: "--bg", peso: 800 });
    });
    const nota = [
      "horario con p, antihorario con 1 − p, nunca se queda",
      "desde cualquier vértice se llega a cualquier otro: irreducible",
      p(2) > 0.5 ? "vuelta completa: 3 pasos · ida y vuelta: 2 pasos → mcd(2,3) = 1" : "ida y vuelta: vuelve en 2 pasos",
      "",
      "p = 1: siempre horario → vuelve cada 3 pasos (período 3), p(n) gira sin parar",
    ][e];
    if (nota) texto(c, nota, ancho / 2, 16, { alinear: "center", tamano: 10.5, tono: e === 4 ? "--error" : "--texto-2", peso: 650 });
    if (e === 3) {
      const izq = ancho * 0.62, base = alto * 0.82, anchoBarra = Math.min(34, ancho * 0.08);
      [0, 1, 2].forEach((i) => {
        const h = alto * 0.45 * p(3);
        rect(c, izq + i * (anchoBarra + 10), base - h, anchoBarra, h, "--dato-0", 0.75);
        texto(c, String(i + 1), izq + i * (anchoBarra + 10) + anchoBarra / 2, base + 14, { alinear: "center", tamano: 10, tono: "--texto-3" });
      });
      texto(c, "π = (⅓, ⅓, ⅓)", izq, base - alto * 0.45 - 10, { tamano: 11.5, tono: "--texto", peso: 700, alfa: p(3) });
      texto(c, "columnas que suman 1", izq, alto * 0.95, { tamano: 10, tono: "--texto-3", alfa: p(3) });
      flecha(c, ancho * 0.5, cy, izq - 8, cy, { tono: "--borde-fuerte", alfa: p(3) });
    }
  }, 2200);
}
