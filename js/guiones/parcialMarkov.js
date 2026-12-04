/**
 * Parcial 1C 2026, Ej. 2: máquina con estados 0 operativa, 1 degradada, 2 fuera de servicio.
 * Etapas: 0 el grafo · 1 los intervalos de cada fila · 2, 3, 4 los tres turnos con U = 0.83, 0.45, 0.62
 * · 5 la estacionaria π = (4/7, 2/7, 1/7) · 6 ergodicidad y porcentaje del tiempo.
 */
import { crearGuion, avance } from "./base.js";
import { texto, linea, punto, rect, color } from "../figuras/comun.js";

const P = [[0.75, 0.25, 0], [0.5, 0.25, 0.25], [0, 0.5, 0.5]];
const NOMBRES = ["0 operativa", "1 degradada", "2 fuera de servicio"];
const TONOS = ["--exito", "--alerta", "--error"];
const TURNOS = [{ desde: 0, u: 0.83, hasta: 1 }, { desde: 1, u: 0.45, hasta: 0 }, { desde: 0, u: 0.62, hasta: 0 }];
const PI = [4 / 7, 2 / 7, 1 / 7];

function arco(c, x1, y1, x2, y2, curva, { tono, grosor = 1.5, alfa = 1 }) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - curva;
  c.save();
  c.globalAlpha = alfa;
  c.strokeStyle = c.fillStyle = color(tono);
  c.lineWidth = grosor;
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2); c.stroke();
  const angulo = Math.atan2(y2 - my, x2 - mx);
  c.beginPath();
  c.moveTo(x2, y2);
  c.lineTo(x2 - 7 * Math.cos(angulo - 0.45), y2 - 7 * Math.sin(angulo - 0.45));
  c.lineTo(x2 - 7 * Math.cos(angulo + 0.45), y2 - 7 * Math.sin(angulo + 0.45));
  c.closePath(); c.fill();
  c.restore();
  return [mx, (y1 + y2) / 2 - curva / 2];
}

function lazo(c, x, y, radio, { tono, grosor = 1.5, alfa = 1 }) {
  c.save();
  c.globalAlpha = alfa;
  c.strokeStyle = color(tono);
  c.lineWidth = grosor;
  c.beginPath(); c.arc(x, y - radio - 9, 9, 0.75 * Math.PI, 2.25 * Math.PI); c.stroke();
  c.restore();
}

export function crear(envoltura, datos) {
  return crearGuion(envoltura, datos, 1.0, (c, ancho, alto, estado) => {
    const p = (k) => avance(estado, k);
    const e = estado.etapa;
    // Grafo arriba
    const yN = alto * 0.2, r = 15;
    const xs = [ancho * 0.17, ancho * 0.5, ancho * 0.83];
    const turno = e >= 2 && e <= 4 ? TURNOS[e - 2] : null;
    const resaltaArista = (i, j) => turno && turno.desde === i && turno.hasta === j && estado.progreso > 0.6;
    const tonoArista = (i, j) => (resaltaArista(i, j) ? "--texto" : "--borde-fuerte");
    const grosor = (i, j) => (resaltaArista(i, j) ? 2.6 : 1.3);
    const rotulo = (pos, s, i, j) => texto(c, s, pos[0], pos[1] + 4, { alinear: "center", tamano: 10, tono: resaltaArista(i, j) ? "--texto" : "--texto-3", peso: resaltaArista(i, j) ? 700 : 400 });
    rotulo(arco(c, xs[0] + r, yN - 4, xs[1] - r, yN - 4, 24, { tono: tonoArista(0, 1), grosor: grosor(0, 1) }), "0.25", 0, 1);
    rotulo(arco(c, xs[1] - r, yN + 4, xs[0] + r, yN + 4, -24, { tono: tonoArista(1, 0), grosor: grosor(1, 0) }), "0.5", 1, 0);
    rotulo(arco(c, xs[1] + r, yN - 4, xs[2] - r, yN - 4, 24, { tono: tonoArista(1, 2), grosor: grosor(1, 2) }), "0.25", 1, 2);
    rotulo(arco(c, xs[2] - r, yN + 4, xs[1] + r, yN + 4, -24, { tono: tonoArista(2, 1), grosor: grosor(2, 1) }), "0.5", 2, 1);
    [0.75, 0.25, 0.5].forEach((v, i) => {
      const aperiodica = e === 6;
      lazo(c, xs[i], yN, r, { tono: aperiodica ? "--dato-1" : tonoArista(i, i), grosor: aperiodica ? 2.6 : grosor(i, i) });
      texto(c, String(v), xs[i], yN - r - 22, { alinear: "center", tamano: 10, tono: resaltaArista(i, i) ? "--texto" : "--texto-3", peso: resaltaArista(i, i) ? 700 : 400 });
    });
    xs.forEach((x, i) => {
      const actual = turno && (estado.progreso < 0.6 ? turno.desde === i : turno.hasta === i);
      punto(c, x, yN, r, TONOS[i], actual ? 1 : 0.35);
      texto(c, String(i), x, yN + 4, { alinear: "center", tamano: 12, tono: "--bg", peso: 800 });
      texto(c, NOMBRES[i], x, yN + r + 26, { alinear: "center", tamano: 9.5, tono: "--texto-3" });
    });
    if (e === 6) texto(c, "lazos (p_ii > 0) → aperiódica · todos se comunican → irreducible", ancho / 2, yN + r + 42, { alinear: "center", tamano: 10, tono: "--dato-1", peso: 650, alfa: p(6) });

    // Abajo: rectas, simulación o barras
    const izq = 30, der = ancho - 16;
    const X = (u) => izq + u * (der - izq);
    const recta = (fila, y, alfa, conRotulos) => {
      let acum = 0;
      P[fila].forEach((v, j) => {
        if (v > 0) {
          rect(c, X(acum), y - 7, X(acum + v) - X(acum) - 1, 14, TONOS[j], 0.55 * alfa);
          if (conRotulos) texto(c, `→${j}`, (X(acum) + X(acum + v)) / 2, y + 4, { alinear: "center", tamano: 10, tono: "--texto", peso: 700, alfa });
        }
        acum += v;
      });
      texto(c, `fila ${fila}`, izq - 4, y + 4, { alinear: "right", tamano: 9.5, tono: "--texto-3", alfa });
    };
    const ejeU = (y) => { for (const v of [0, 0.25, 0.5, 0.75, 1]) texto(c, String(v), X(v), y + 20, { alinear: "center", tamano: 9.5, tono: "--texto-3" }); };
    if (e === 1) {
      const y0 = alto * 0.55;
      [0, 1, 2].forEach((fila) => recta(fila, y0 + fila * 38, Math.min(1, p(1) * 3 - fila), true));
      ejeU(y0 + 2 * 38);
      texto(c, "cada fila corta la recta 0–1 acumulando sus probabilidades", ancho / 2, y0 - 22, { alinear: "center", tamano: 10.5, tono: "--texto-2", peso: 600 });
    }
    if (turno) {
      const y0 = alto * 0.62;
      texto(c, `Turno ${e - 1}: estoy en ${turno.desde} → uso la fila ${turno.desde}`, ancho / 2, y0 - 26, { alinear: "center", tamano: 11, tono: "--texto-2", peso: 650 });
      recta(turno.desde, y0, 1, true);
      ejeU(y0);
      const caida = Math.min(1, estado.progreso * 1.6);
      linea(c, X(turno.u), y0 - 40 + 33 * caida, X(turno.u), y0 - 40, { tono: "--texto", grosor: 1.2 });
      punto(c, X(turno.u), y0 - 40 + 33 * caida, 4.5, "--texto");
      texto(c, `U = ${turno.u}`, X(turno.u), y0 - 46, { alinear: "center", tamano: 10.5, tono: "--texto", peso: 700 });
      const camino = ["0", ...TURNOS.slice(0, e - 1).map((t) => String(t.hasta))].join(" → ");
      if (estado.progreso > 0.6) texto(c, `cae en →${turno.hasta}: el turno ${e - 1} está en ${turno.hasta}`, ancho / 2, y0 + 44, { alinear: "center", tamano: 11, tono: TONOS[turno.hasta], peso: 700 });
      texto(c, `recorrido: ${camino}`, ancho / 2, alto - 10, { alinear: "center", tamano: 11, tono: "--texto-2", peso: 650 });
    }
    if (e >= 5) {
      const base = alto - 30, techo = alto * 0.56;
      const anchoBarra = Math.min(70, (der - izq) / 5);
      const etiquetas = ["4/7 ≈ 0.571", "2/7 ≈ 0.286", "1/7 ≈ 0.143"];
      if (e === 5) {
        PI.forEach((v, i) => {
          const x = ancho * (0.25 + 0.25 * i) - anchoBarra / 2;
          const h = (base - techo) * (v / 0.6) * p(5);
          rect(c, x, base - h, anchoBarra, h, TONOS[i], 0.8);
          texto(c, `π${i} = ${etiquetas[i]}`, x + anchoBarra / 2, base - h - 6, { alinear: "center", tamano: 10.5, tono: "--texto", peso: 650 });
          texto(c, `estado ${i}`, x + anchoBarra / 2, base + 14, { alinear: "center", tamano: 9.5, tono: "--texto-3" });
        });
      } else {
        // Una sola barra apilada: la fracción del tiempo
        const y = alto * 0.72, x0 = izq, x1 = der;
        let acum = 0;
        PI.forEach((v, i) => {
          rect(c, x0 + acum * (x1 - x0), y, v * (x1 - x0) * p(6) - 1, 24, TONOS[i], 0.8);
          acum += v * p(6);
        });
        texto(c, "produce (0 o 1): 6/7 ≈ 85.7 %", x0, y - 8, { tamano: 11, tono: "--exito", peso: 700, alfa: p(6) });
        texto(c, "fuera: 1/7 ≈ 14.3 %", x1, y + 42, { alinear: "right", tamano: 11, tono: "--error", peso: 700, alfa: p(6) });
        texto(c, "a la larga, fracción del tiempo en cada estado = π", ancho / 2, alto - 8, { alinear: "center", tamano: 10.5, tono: "--texto-2", alfa: p(6) });
      }
    }
    if (e === 0) texto(c, "P: fila = desde, columna = hacia; cada fila suma 1", ancho / 2, alto * 0.7, { alinear: "center", tamano: 11, tono: "--texto-2", peso: 600, alfa: p(0) });
  });
}
