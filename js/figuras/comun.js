/** Herramientas de dibujo compartidas por las figuras chicas y los guiones de los paso a paso. */
import { colorDelTema } from "../nucleo/utilidades.js";

export const color = (variable) => colorDelTema(variable);

/** Generador reproducible (mulberry32): la misma semilla da los mismos "puntitos" en cada ciclo. */
export function azar(semilla = 1) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lista fija de n uniformes para una semilla. */
export function uniformes(n, semilla = 1) {
  const r = azar(semilla);
  return Array.from({ length: n }, r);
}

export const suave = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const tramo = (t, desde, hasta) => suave((t - desde) / (hasta - desde));

export function texto(c, contenido, x, y, { tamano = 11, alinear = "left", base = "alphabetic", tono = "--texto-3", peso = 400, alfa = 1 } = {}) {
  c.save();
  c.globalAlpha = alfa;
  c.font = `${peso} ${tamano}px Inter, system-ui, sans-serif`;
  c.fillStyle = color(tono);
  c.textAlign = alinear;
  c.textBaseline = base;
  c.fillText(contenido, x, y);
  c.restore();
}

export function linea(c, x1, y1, x2, y2, { tono = "--borde-fuerte", grosor = 1, punteada = false, alfa = 1 } = {}) {
  c.save();
  c.globalAlpha = alfa;
  c.strokeStyle = color(tono);
  c.lineWidth = grosor;
  if (punteada) c.setLineDash([4, 4]);
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.restore();
}

export function flecha(c, x1, y1, x2, y2, { tono = "--texto-2", grosor = 1.4, punta = 6, alfa = 1 } = {}) {
  const angulo = Math.atan2(y2 - y1, x2 - x1);
  c.save();
  c.globalAlpha = alfa;
  c.strokeStyle = c.fillStyle = color(tono);
  c.lineWidth = grosor;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.beginPath();
  c.moveTo(x2, y2);
  c.lineTo(x2 - punta * Math.cos(angulo - 0.45), y2 - punta * Math.sin(angulo - 0.45));
  c.lineTo(x2 - punta * Math.cos(angulo + 0.45), y2 - punta * Math.sin(angulo + 0.45));
  c.closePath(); c.fill();
  c.restore();
}

export function punto(c, x, y, radio, tono = "--dato-0", alfa = 1) {
  c.save();
  c.globalAlpha = alfa;
  c.fillStyle = color(tono);
  c.beginPath(); c.arc(x, y, radio, 0, Math.PI * 2); c.fill();
  c.restore();
}

export function rect(c, x, y, ancho, alto, tono, alfa = 1) {
  c.save();
  c.globalAlpha = alfa;
  c.fillStyle = color(tono);
  c.fillRect(x, y, ancho, alto);
  c.restore();
}

/** Curva por puntos en píxeles. */
export function trazo(c, puntos, { tono = "--texto", grosor = 2, alfa = 1, rellenoHasta = null, alfaRelleno = 0.18 } = {}) {
  if (puntos.length < 2) return;
  c.save();
  if (rellenoHasta !== null) {
    c.globalAlpha = alfaRelleno;
    c.fillStyle = color(tono);
    c.beginPath();
    c.moveTo(puntos[0][0], rellenoHasta);
    puntos.forEach(([x, y]) => c.lineTo(x, y));
    c.lineTo(puntos[puntos.length - 1][0], rellenoHasta);
    c.closePath(); c.fill();
  }
  c.globalAlpha = alfa;
  c.strokeStyle = color(tono);
  c.lineWidth = grosor;
  c.lineJoin = "round";
  c.beginPath();
  puntos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  c.restore();
}

/** Escala lineal de [a,b] a [pa,pb]. */
export const escala = (a, b, pa, pb) => (v) => pa + ((v - a) / (b - a)) * (pb - pa);

/** Animación corta entre dos estados del guion: llama a pintar(progreso 0→1) durante `ms`. */
export function animar(pintar, ms = 650) {
  const inicio = performance.now();
  let id = 0;
  const cuadro = (ahora) => {
    const p = Math.min(1, (ahora - inicio) / ms);
    pintar(suave(p));
    if (p < 1) id = requestAnimationFrame(cuadro);
  };
  id = requestAnimationFrame(cuadro);
  return () => cancelAnimationFrame(id);
}
