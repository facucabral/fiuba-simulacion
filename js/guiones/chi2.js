/**
 * Guion del test χ² a mano (Guía 1, Ej. 19: dado de 96 tiros).
 * Paso 0: barras de lo contado. Paso 1: línea de lo esperado (16). Paso 2: cada cara aporta
 * (N − 16)²/16 y los aportes se apilan en una barra "D²". Paso 3: D² sobre la curva χ² con el umbral.
 */
import { crearPlanoLienzo } from "./lienzo.js";
import { texto, linea, rect, flecha, animar } from "../figuras/comun.js";
import { dibujarCurvaChi2 } from "../figuras/curvaChi2.js";

const OBS = [25, 8, 17, 20, 13, 13];
const ESP = 16;
const APORTES = OBS.map((n) => (n - ESP) ** 2 / ESP);
const COLORES = ["--dato-0", "--dato-1", "--dato-2", "--dato-3", "--u-colas", "--u-extra"];

export function crear(envoltura) {
  let estado = { paso: 0, progreso: 1 };
  let cancelar = () => {};
  const lienzo = crearPlanoLienzo(envoltura, 0.9, pintar);

  function pintar(c, ancho, alto) {
    const { paso, progreso } = estado;
    const p = (k) => (paso > k ? 1 : paso === k ? progreso : 0);
    // ── Barras
    const izq = 30, der = ancho - 70, arriba = 22, abajo = alto * 0.5;
    const Y = (v) => abajo - (v / 28) * (abajo - arriba);
    const anchoCara = (der - izq) / 6;
    texto(c, "tiradas por cara", izq, 12, { tamano: 10.5, tono: "--texto-2", peso: 600 });
    linea(c, izq, abajo, der, abajo, { tono: "--borde-fuerte" });
    for (const v of [0, 8, 16, 24]) texto(c, String(v), izq - 5, Y(v) + 4, { alinear: "right", tamano: 10 });
    OBS.forEach((n, i) => {
      const xc = izq + anchoCara * (i + 0.5);
      const h = n * Math.min(1, p(0) * 1.2);
      rect(c, xc - anchoCara * 0.28, Y(h), anchoCara * 0.56, abajo - Y(h), "--dato-0", 0.75);
      texto(c, String(i + 1), xc, abajo + 13, { alinear: "center", tamano: 10.5 });
      if (p(0) >= 1) texto(c, String(n), xc, Y(n) - 4, { alinear: "center", tamano: 10, tono: "--texto-2" });
      if (p(2) > 0) {
        const tramo = Math.min(1, Math.max(0, p(2) * 6 - i));
        if (tramo > 0) {
          flecha(c, xc + anchoCara * 0.34, Y(ESP), xc + anchoCara * 0.34, Y(ESP + (n - ESP) * tramo), { tono: COLORES[i], grosor: 2, punta: 5 });
          if (tramo >= 1) texto(c, APORTES[i].toFixed(2), xc, abajo + 27, { alinear: "center", tamano: 10, tono: COLORES[i], peso: 650 });
        }
      }
    });
    if (p(1) > 0) {
      linea(c, izq, Y(ESP), izq + (der - izq) * p(1), Y(ESP), { tono: "--dato-1", grosor: 2 });
      texto(c, "esperado 16", der + 4, Y(ESP) + 4, { tamano: 10, tono: "--dato-1", peso: 600, alfa: p(1) });
    }
    if (p(2) > 0) texto(c, "aporte de cada cara: (N − 16)² / 16", izq, abajo + 42, { tamano: 10, tono: "--texto-3" });

    // ── Abajo: barra D² apilada (paso 2) o curva (paso 3)
    const y0 = alto * 0.68, y1 = alto - 24;
    if (paso === 2) {
      const total = APORTES.reduce((a, b) => a + b, 0);
      const escalaX = (ancho - 60) / 13;
      let acumulado = 0;
      texto(c, "D² = suma de los aportes", 10, y0 - 4, { tamano: 10.5, tono: "--texto-2", peso: 600 });
      APORTES.forEach((v, i) => {
        const tramo = Math.min(1, Math.max(0, progreso * 6 - i));
        if (tramo <= 0) return;
        rect(c, 10 + acumulado * escalaX, y0 + 8, v * escalaX * tramo, 22, COLORES[i], 0.8);
        acumulado += v * tramo;
      });
      linea(c, 10 + 11.07 * escalaX, y0 + 2, 10 + 11.07 * escalaX, y0 + 38, { tono: "--texto-2", punteada: true });
      texto(c, "t = 11.07", 10 + 11.07 * escalaX, y0 + 50, { alinear: "center", tamano: 10, tono: "--texto-2" });
      texto(c, `${acumulado.toFixed(2)}${progreso >= 1 ? ` = ${total.toFixed(2)}` : ""}`, 10, y0 + 50, { tamano: 11, peso: 700, tono: "--texto" });
    } else if (paso === 3) {
      dibujarCurvaChi2(c, { x: 12, y: y0 - 10, ancho: ancho - 24, alto: y1 - y0 }, { gl: 5, umbral: 11.07, alfa: 0.05, d2: 11.25, alfaMarca: progreso });
    }
  }

  return {
    mostrar(paso) {
      cancelar();
      const anterior = estado.paso;
      estado = { paso, progreso: paso === anterior + 1 || paso === 0 ? 0 : 1 };
      if (estado.progreso === 0) cancelar = animar((p) => { estado.progreso = p; lienzo.pintar(); }, paso === 2 ? 2600 : 900);
      else lienzo.pintar();
    },
  };
}
