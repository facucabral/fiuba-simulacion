/**
 * Gráficos mínimos en canvas para los interactivos: un "plano" con escalas, ejes y marcas.
 * Todo color sale de los tokens del tema (colorDelTema), así los gráficos siguen al tema claro/oscuro.
 */
import { colorDelTema } from "./utilidades.js";

/** Crea un plano dentro de un rectángulo del canvas con rango [xmin,xmax]×[ymin,ymax]. */
export function crearPlano(contexto, { x, y, ancho, alto }, { xmin, xmax, ymin, ymax }) {
  const aX = (v) => x + ((v - xmin) / (xmax - xmin)) * ancho;
  const aY = (v) => y + alto - ((v - ymin) / (ymax - ymin)) * alto;
  const deX = (px) => xmin + ((px - x) / ancho) * (xmax - xmin);
  const deY = (py) => ymin + ((y + alto - py) / alto) * (ymax - ymin);
  return { contexto, x, y, ancho, alto, xmin, xmax, ymin, ymax, aX, aY, deX, deY };
}

const formatoMarca = (v) => (Math.abs(v) >= 1000 ? v.toExponential(0) : Number(v.toFixed(2)).toString());

/** Dibuja ejes, grilla suave y marcas. `marcasX`/`marcasY`: listas de valores. */
export function dibujarEjes(plano, { marcasX = [], marcasY = [], etiquetaX = "", etiquetaY = "", cruzarEnCero = false } = {}) {
  const { contexto: c, x, y, ancho, alto, aX, aY } = plano;
  const grilla = colorDelTema("--borde");
  const eje = colorDelTema("--borde-fuerte");
  const texto = colorDelTema("--texto-3");
  c.save();
  c.lineWidth = 1;
  c.font = "11px Inter, system-ui, sans-serif";
  c.fillStyle = texto;
  c.strokeStyle = grilla;
  for (const v of marcasX) { c.beginPath(); c.moveTo(aX(v), y); c.lineTo(aX(v), y + alto); c.stroke(); }
  for (const v of marcasY) { c.beginPath(); c.moveTo(x, aY(v)); c.lineTo(x + ancho, aY(v)); c.stroke(); }
  c.strokeStyle = eje;
  const yEje = cruzarEnCero && plano.ymin < 0 && plano.ymax > 0 ? aY(0) : y + alto;
  const xEje = cruzarEnCero && plano.xmin < 0 && plano.xmax > 0 ? aX(0) : x;
  c.beginPath(); c.moveTo(x, yEje); c.lineTo(x + ancho, yEje); c.stroke();
  c.beginPath(); c.moveTo(xEje, y); c.lineTo(xEje, y + alto); c.stroke();
  c.textAlign = "center"; c.textBaseline = "top";
  for (const v of marcasX) c.fillText(formatoMarca(v), aX(v), y + alto + 4);
  c.textAlign = "right"; c.textBaseline = "middle";
  for (const v of marcasY) c.fillText(formatoMarca(v), x - 5, aY(v));
  if (etiquetaX) { c.textAlign = "right"; c.textBaseline = "bottom"; c.fillText(etiquetaX, x + ancho, yEje - 4); }
  if (etiquetaY) { c.textAlign = "left"; c.textBaseline = "top"; c.fillText(etiquetaY, xEje + 5, y + 2); }
  c.restore();
}

/** Curva y = f(x) muestreada. */
export function dibujarFuncion(plano, f, { color = "--acento", grosor = 2, desde = plano.xmin, hasta = plano.xmax, pasos = 240, punteada = false } = {}) {
  const c = plano.contexto;
  c.save();
  c.strokeStyle = colorDelTema(color);
  c.lineWidth = grosor;
  if (punteada) c.setLineDash([5, 4]);
  c.beginPath();
  let empezado = false;
  for (let i = 0; i <= pasos; i += 1) {
    const vx = desde + ((hasta - desde) * i) / pasos;
    const vy = f(vx);
    if (!Number.isFinite(vy)) { empezado = false; continue; }
    const py = Math.max(plano.y - 4, Math.min(plano.y + plano.alto + 4, plano.aY(vy)));
    if (!empezado) { c.moveTo(plano.aX(vx), py); empezado = true; } else c.lineTo(plano.aX(vx), py);
  }
  c.stroke();
  c.restore();
}

/** Polilínea por puntos [[x,y],…]. */
export function dibujarTrazo(plano, puntos, { color = "--acento", grosor = 2, marcas = false, radio = 3 } = {}) {
  const c = plano.contexto;
  const tono = colorDelTema(color);
  c.save();
  c.strokeStyle = tono;
  c.fillStyle = tono;
  c.lineWidth = grosor;
  c.beginPath();
  puntos.forEach(([vx, vy], i) => (i ? c.lineTo(plano.aX(vx), plano.aY(vy)) : c.moveTo(plano.aX(vx), plano.aY(vy))));
  c.stroke();
  if (marcas) for (const [vx, vy] of puntos) { c.beginPath(); c.arc(plano.aX(vx), plano.aY(vy), radio, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

/** Barras: lista de { x, alto, ancho, color }. */
export function dibujarBarras(plano, barras, { opacidad = 0.85 } = {}) {
  const c = plano.contexto;
  c.save();
  for (const b of barras) {
    c.globalAlpha = b.opacidad ?? opacidad;
    c.fillStyle = colorDelTema(b.color || "--acento");
    const izquierda = plano.aX(b.x - b.ancho / 2);
    const derecha = plano.aX(b.x + b.ancho / 2);
    const arriba = plano.aY(Math.max(0, b.alto));
    const base = plano.aY(Math.max(plano.ymin, 0));
    c.fillRect(izquierda + 0.5, arriba, Math.max(1, derecha - izquierda - 1), base - arriba);
  }
  c.restore();
}

/** Punto suelto con etiqueta opcional. */
export function dibujarPunto(plano, vx, vy, { color = "--acento", radio = 4, etiqueta = "", relleno = true } = {}) {
  const c = plano.contexto;
  c.save();
  c.fillStyle = colorDelTema(color);
  c.strokeStyle = colorDelTema(color);
  c.lineWidth = 2;
  c.beginPath();
  c.arc(plano.aX(vx), plano.aY(vy), radio, 0, Math.PI * 2);
  relleno ? c.fill() : c.stroke();
  if (etiqueta) {
    c.font = "12px Inter, system-ui, sans-serif";
    c.textAlign = "left";
    c.textBaseline = "bottom";
    c.fillText(etiqueta, plano.aX(vx) + 6, plano.aY(vy) - 4);
  }
  c.restore();
}

/** Flecha entre dos puntos del plano. */
export function dibujarFlecha(plano, x1, y1, x2, y2, { color = "--texto-3", grosor = 1.2, punta = 6 } = {}) {
  const c = plano.contexto;
  const [ax, ay, bx, by] = [plano.aX(x1), plano.aY(y1), plano.aX(x2), plano.aY(y2)];
  const angulo = Math.atan2(by - ay, bx - ax);
  c.save();
  c.strokeStyle = c.fillStyle = colorDelTema(color);
  c.lineWidth = grosor;
  c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
  c.beginPath();
  c.moveTo(bx, by);
  c.lineTo(bx - punta * Math.cos(angulo - 0.45), by - punta * Math.sin(angulo - 0.45));
  c.lineTo(bx - punta * Math.cos(angulo + 0.45), by - punta * Math.sin(angulo + 0.45));
  c.closePath();
  c.fill();
  c.restore();
}

export function limpiar(contexto, ancho, alto) {
  contexto.clearRect(0, 0, ancho, alto);
}

/** Marcas "lindas" entre a y b (aprox. n marcas). */
export function marcasEntre(a, b, n = 5) {
  const rango = b - a;
  const paso0 = rango / n;
  const potencia = 10 ** Math.floor(Math.log10(paso0));
  const paso = [1, 2, 2.5, 5, 10].map((m) => m * potencia).find((p) => p >= paso0) || paso0;
  const marcas = [];
  for (let v = Math.ceil(a / paso) * paso; v <= b + 1e-9; v += paso) marcas.push(Number(v.toFixed(10)));
  return marcas;
}
