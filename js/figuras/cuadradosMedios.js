/**
 * Cuadrados medios de Von Neumann como máquina: entra un número de 4 cifras, se eleva al cuadrado
 * (8 cifras), se toman las 4 del medio y esa es la salida, que cae en la recta 0–1 (÷ 10000) y vuelve a entrar.
 * Desde 6100: 2100, 4100, 8100 y otra vez 6100.
 */
import { texto, linea, punto, flecha, rect, tramo } from "./comun.js";

export const alto = 0.62;
export const duracion = 12;
export const estatico = 11.5;

const semilla = 6100;
const pasos = [];
{
  let x = semilla;
  for (let i = 0; i < 4; i += 1) {
    const cuadrado = String(x * x).padStart(8, "0");
    const sale = Number(cuadrado.slice(2, 6));
    pasos.push({ entra: x, cuadrado, sale });
    x = sale;
  }
}

export function dibujar(c, ancho, altoPx, t) {
  const i = Math.min(3, Math.floor(t / 2.6));
  const local = t - i * 2.6;
  const { entra, cuadrado, sale } = pasos[i];
  const mono = (s, x, y, opciones = {}) => texto(c, s, x, y, { tamano: 15, ...opciones });

  texto(c, `paso ${i + 1}`, 12, 16, { tono: "--texto-3", tamano: 10.5 });
  mono(`entra ${entra}`, 12, 42, { tono: "--texto", peso: 650 });
  // Cuadrado con las 4 del medio resaltadas
  const aparece = tramo(local, 0.3, 0.9);
  if (aparece > 0) {
    const x0 = 12, ancho1 = 15;
    texto(c, `${entra}² =`, x0, 72, { tamano: 12, tono: "--texto-2", alfa: aparece });
    for (let k = 0; k < 8; k += 1) {
      const centro = k >= 2 && k < 6;
      const x = x0 + 70 + k * ancho1;
      if (centro && local > 1.1) rect(c, x - 2, 58, ancho1, 20, "--alerta", 0.25);
      texto(c, cuadrado[k], x + 5, 73, { tamano: 15, alinear: "center", tono: centro && local > 1.1 ? "--alerta" : "--texto-3", peso: centro ? 650 : 400, alfa: aparece });
    }
  }
  if (local > 1.4) mono(`sale ${String(sale).padStart(4, "0")}`, 12, 104, { tono: "--alerta", peso: 650 });

  // Recta 0–1 con las salidas hasta ahora
  const izq = 16, der = ancho - 16, y = altoPx - 30;
  linea(c, izq, y, der, y, { tono: "--borde-fuerte", grosor: 1.5 });
  for (const v of [0, 0.5, 1]) texto(c, String(v), izq + v * (der - izq), y + 15, { alinear: "center", tamano: 10 });
  texto(c, "U = salida ÷ 10000", der, y - 10, { alinear: "right", tamano: 10 });
  for (let k = 0; k <= i; k += 1) {
    if (k === i && local < 1.6) break;
    const u = pasos[k].sale / 10000;
    const caida = k === i ? tramo(local, 1.6, 2.1) : 1;
    punto(c, izq + u * (der - izq), y - 4 - 30 * (1 - caida), 4.5, k === i ? "--alerta" : "--dato-0");
  }
  if (i === 3 && local > 1.6) {
    texto(c, "¡volvió a 6100 en 4 pasos!", ancho - 12, 42, { alinear: "right", tono: "--error", peso: 650, tamano: 12 });
    flecha(c, ancho - 60, 50, ancho - 60, 70, { tono: "--error" });
    texto(c, "y repite todo igual", ancho - 12, 86, { alinear: "right", tono: "--error", tamano: 11 });
  }
}
