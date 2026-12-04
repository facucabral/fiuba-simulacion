/**
 * Plano de fases para los sistemas de los parciales (`data-sistema`).
 * Etapas: 0 el plano y hacia dónde empuja el sistema (campo) · 1 las rectas o curvas de equilibrio y sus cruces
 * · 2 los autovalores en su plano complejo (círculo unidad en discreto, eje imaginario en continuo)
 * · 3 trayectorias: cómo se acercan o se alejan de cada equilibrio.
 */
import { crearGuion, avance } from "./base.js";
import { texto, linea, flecha, punto, trazo, rect, color } from "../figuras/comun.js";

const SISTEMAS = {
  discreto26: {
    discreto: true,
    rango: [-1, 5, -2, 4],
    F: (x, y) => [0.5 * x - 0.5 * y + 1.5, 0.5 * x + 0.5 * y - 0.5],
    curvas: [
      { recta: [1, 1, 3], rotulo: "x + y = 3", tono: "--dato-0" },
      { recta: [-1, 1, -1], rotulo: "−x + y = −1", tono: "--dato-1" },
    ],
    equilibrios: [{ x: 2, y: 1, rotulo: "(2, 1) espiral estable", tono: "--exito", autovalores: [[0.5, 0.5], [0.5, -0.5]] }],
    semillas: [[-0.5, 3.5], [4.5, -1.5]],
  },
  continuo26: {
    discreto: false,
    rango: [-1, 5, 0, 6],
    F: (x, y) => [-2 * x + y + 1, x - 2 * y + 4],
    curvas: [
      { recta: [-2, 1, -1], rotulo: "ẋ = 0", tono: "--dato-0" },
      { recta: [1, -2, -4], rotulo: "ẏ = 0", tono: "--dato-1" },
    ],
    equilibrios: [{ x: 2, y: 3, rotulo: "(2, 3) nodo estable", tono: "--exito", autovalores: [[-1, 0], [-3, 0]], direcciones: [[1, 1], [1, -1]] }],
    semillas: [[-0.8, 5.6], [4.8, 0.4], [-0.8, 0.4], [4.8, 5.6], [2, 0.2], [0.2, 3]],
  },
  noLineal25: {
    discreto: false,
    rango: [-0.4, 3.4, -0.4, 3.6],
    F: (x, y) => [x * (2 - x - y), y * (3 - y - 2 * x)],
    curvas: [
      { recta: [1, 0, 0], rotulo: "x = 0", tono: "--dato-0" },
      { recta: [1, 1, 2], rotulo: "x + y = 2", tono: "--dato-0" },
      { recta: [0, 1, 0], rotulo: "y = 0", tono: "--dato-1" },
      { recta: [2, 1, 3], rotulo: "2x + y = 3", tono: "--dato-1" },
    ],
    equilibrios: [
      { x: 0, y: 0, rotulo: "(0,0) nodo inestable", tono: "--error", autovalores: [[2, 0], [3, 0]] },
      { x: 0, y: 3, rotulo: "(0,3) nodo estable", tono: "--exito", autovalores: [[-1, 0], [-3, 0]] },
      { x: 2, y: 0, rotulo: "(2,0) nodo estable", tono: "--exito", autovalores: [[-2, 0], [-1, 0]] },
      { x: 1, y: 1, rotulo: "(1,1) silla", tono: "--alerta", autovalores: [[-1 + Math.SQRT2, 0], [-1 - Math.SQRT2, 0]] },
    ],
    semillas: [[0.1, 0.12], [0.12, 0.1], [3.2, 3.4], [0.3, 3.4], [3.2, 0.3], [1.6, 3.4], [3.2, 1.6], [0.05, 1.5], [1.5, 0.05]],
  },
  discreto25: {
    discreto: true,
    rango: [-0.5, 0.7, -0.4, 0.6],
    F: (x, y) => [0.5 * x + y, x * x + 0.5 * y],
    curvas: [
      { f: (x) => 0.5 * x, rotulo: "y = x/2", tono: "--dato-0" },
      { f: (x) => 2 * x * x, rotulo: "y = 2x²", tono: "--dato-1" },
    ],
    equilibrios: [
      { x: 0, y: 0, rotulo: "(0,0) estable", tono: "--exito", autovalores: [[0.5, 0], [0.5, 0]] },
      { x: 0.25, y: 0.125, rotulo: "(¼,⅛) silla", tono: "--alerta", autovalores: [[0.5 + Math.SQRT1_2, 0], [0.5 - Math.SQRT1_2, 0]] },
    ],
    semillas: [[0.2, 0.05], [-0.3, 0.2], [0.3, 0.2], [0.22, 0.11]],
  },
};

function trayectoria(s, x0, y0) {
  const puntos = [[x0, y0]];
  let x = x0, y = y0;
  const [xa, xb, ya, yb] = s.rango;
  const lejos = (px, py) => px < xa - 2 || px > xb + 2 || py < ya - 2 || py > yb + 2;
  if (s.discreto) {
    for (let i = 0; i < 30; i += 1) { [x, y] = s.F(x, y); if (lejos(x, y)) break; puntos.push([x, y]); }
    return puntos;
  }
  const h = 0.02;
  for (let i = 0; i < 600; i += 1) {
    const k1 = s.F(x, y), k2 = s.F(x + h * k1[0] / 2, y + h * k1[1] / 2), k3 = s.F(x + h * k2[0] / 2, y + h * k2[1] / 2), k4 = s.F(x + h * k3[0], y + h * k3[1]);
    x += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    y += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    if (lejos(x, y)) break;
    puntos.push([x, y]);
  }
  return puntos;
}

export function crear(envoltura, datos) {
  const s = SISTEMAS[datos.sistema];
  const caminos = s.semillas.map(([x, y]) => trayectoria(s, x, y));
  return crearGuion(envoltura, datos, 0.9, (c, ancho, alto, estado) => {
    const p = (k) => avance(estado, k);
    const e = estado.etapa;
    const [xa, xb, ya, yb] = s.rango;
    const m = 26;
    const X = (v) => m + ((v - xa) / (xb - xa)) * (ancho - 2 * m);
    const Y = (v) => alto - m - ((v - ya) / (yb - ya)) * (alto - 2 * m);
    // Ejes
    if (xa <= 0 && xb >= 0) linea(c, X(0), m, X(0), alto - m, { tono: "--borde-fuerte" });
    if (ya <= 0 && yb >= 0) linea(c, m, Y(0), ancho - m, Y(0), { tono: "--borde-fuerte" });
    texto(c, "x", ancho - m + 6, (ya <= 0 && yb >= 0 ? Y(0) : alto - m) + 4, { tamano: 10.5, tono: "--texto-3" });
    texto(c, "y", (xa <= 0 && xb >= 0 ? X(0) : m) - 4, m - 8, { tamano: 10.5, tono: "--texto-3", alinear: "center" });
    // Campo: hacia dónde empuja (en discreto, el salto de un paso)
    const filas = 9, columnas = 11;
    const alfaCampo = e === 0 ? 0.25 + 0.45 * p(0) : 0.22;
    for (let i = 0; i <= columnas; i += 1) {
      for (let j = 0; j <= filas; j += 1) {
        const x = xa + ((xb - xa) * i) / columnas, y = ya + ((yb - ya) * j) / filas;
        const [fx, fy] = s.F(x, y);
        let dx = s.discreto ? fx - x : fx, dy = s.discreto ? fy - y : fy;
        const largo = Math.hypot(X(x + dx) - X(x), Y(y + dy) - Y(y));
        if (largo < 1e-6) continue;
        const k = 11 / largo;
        flecha(c, X(x), Y(y), X(x) + (X(x + dx) - X(x)) * k, Y(y) + (Y(y + dy) - Y(y)) * k, { tono: "--texto-3", grosor: 1, punta: 4, alfa: alfaCampo });
      }
    }
    if (e === 0) texto(c, s.discreto ? "flechas: hacia dónde salta en un paso" : "flechas: hacia dónde empuja el sistema", ancho / 2, 14, { alinear: "center", tamano: 10.5, tono: "--texto-2", peso: 600 });
    // Curvas de equilibrio y cruces
    if (e >= 1) {
      const q = p(1);
      s.curvas.forEach((curva, n) => {
        const pts = [];
        if (curva.recta) {
          const [a, b, k] = curva.recta;
          if (Math.abs(b) < 1e-9) { const x = k / a; pts.push([X(x), Y(ya)], [X(x), Y(ya + (yb - ya) * q)]); }
          else for (let i = 0; i <= 40; i += 1) { const x = xa + ((xb - xa) * i * q) / 40; pts.push([X(x), Y((k - a * x) / b)]); }
        } else for (let i = 0; i <= 80; i += 1) { const x = xa + ((xb - xa) * i * q) / 80; pts.push([X(x), Y(curva.f(x))]); }
        c.save(); c.beginPath(); c.rect(m, m, ancho - 2 * m, alto - 2 * m); c.clip();
        trazo(c, pts, { tono: curva.tono, grosor: 1.6, alfa: 0.85 });
        c.restore();
        if (e === 1 && q > 0.9) texto(c, curva.rotulo, m + 4, m + 12 + 13 * n, { tamano: 10, tono: curva.tono, peso: 650 });
      });
      s.equilibrios.forEach((eq) => {
        punto(c, X(eq.x), Y(eq.y), 5, e >= 2 ? eq.tono : "--texto", q);
        if (e >= 2) texto(c, eq.rotulo, X(eq.x) + 8, Y(eq.y) - 8, { tamano: 10.5, tono: eq.tono, peso: 700, alfa: e === 2 ? p(2) : 1 });
        else if (q > 0.9) texto(c, `(${+eq.x.toFixed(3)}, ${+eq.y.toFixed(3)})`, X(eq.x) + 8, Y(eq.y) - 8, { tamano: 10.5, tono: "--texto", peso: 700 });
      });
    }
    // Trayectorias
    if (e >= 3) {
      const q = p(3);
      caminos.forEach((camino) => {
        const n = Math.max(2, Math.round(camino.length * q));
        const pts = camino.slice(0, n).map(([x, y]) => [X(x), Y(y)]);
        c.save(); c.beginPath(); c.rect(m, m, ancho - 2 * m, alto - 2 * m); c.clip();
        if (s.discreto) {
          trazo(c, pts, { tono: "--dato-3", grosor: 0.8, alfa: 0.5 });
          pts.forEach(([px, py], i) => punto(c, px, py, i === 0 ? 3.5 : 2.4, "--dato-3", i === 0 ? 1 : 0.85));
        } else trazo(c, pts, { tono: "--dato-3", grosor: 1.8 });
        c.restore();
      });
      s.equilibrios.forEach((eq) => (eq.direcciones || []).forEach(([dx, dy], i) => {
        const k = 1.6;
        linea(c, X(eq.x - dx * k), Y(eq.y - dy * k), X(eq.x + dx * k), Y(eq.y + dy * k), { tono: i ? "--dato-2" : "--dato-0", punteada: true, alfa: q });
      }));
    }
    // Autovalores en un recuadro (al final, para quedar encima de las trayectorias)
    if (e >= 2) {
      const lado = Math.min(118, ancho * 0.3);
      const bx = ancho - m - lado, by = m;
      const a = e === 2 ? p(2) : 0.9;
      c.save(); c.globalAlpha = a; c.fillStyle = color("--bg"); c.fillRect(bx, by, lado, lado); c.restore();
      c.save(); c.globalAlpha = a; c.strokeStyle = color("--borde-fuerte"); c.strokeRect(bx, by, lado, lado); c.restore();
      const radio = lado * 0.27, cx = bx + lado / 2, cy = by + lado / 2 + 6;
      const todos = s.equilibrios.flatMap((eq) => eq.autovalores);
      const maximo = Math.max(1.5, ...todos.map(([re, im]) => Math.max(Math.abs(re), Math.abs(im)))) * (s.discreto ? 1 : 1.15);
      const esc = (lado / 2 - 10) / maximo;
      linea(c, bx + 6, cy, bx + lado - 6, cy, { tono: "--borde-fuerte", alfa: a });
      linea(c, cx, by + 16, cx, by + lado - 4, { tono: "--borde-fuerte", alfa: a });
      if (s.discreto) {
        c.save(); c.globalAlpha = a; c.strokeStyle = color("--exito"); c.setLineDash([3, 3]); c.beginPath(); c.arc(cx, cy, esc, 0, Math.PI * 2); c.stroke(); c.restore();
        texto(c, "|λ| = 1", bx + 5, by + 12, { tamano: 9.5, tono: "--exito", alfa: a, peso: 650 });
      } else {
        rect(c, bx + 1, by + 16, cx - bx - 1, lado - 17, "--exito", 0.1 * a);
        texto(c, "Re λ < 0: estable", bx + 5, by + 12, { tamano: 9.5, tono: "--exito", alfa: a, peso: 650 });
      }
      s.equilibrios.forEach((eq) => eq.autovalores.forEach(([re, im]) => punto(c, cx + re * esc, cy - im * esc, 3.6, eq.tono, a)));
      void radio;
    }
  });
}
