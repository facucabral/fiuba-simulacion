/**
 * Guía 1, Ej. 8: un dado con una moneda. Tres tiradas = un número binario de 0 a 7 (8 hojas, cada una 1/8).
 * Se aceptan 0…5 (cara 1…6 del dado) y se descartan 6 y 7 (se vuelve a tirar).
 */
import { texto, linea, punto, tramo } from "./comun.js";

export const alto = 0.7;
export const duracion = 9;
export const estatico = 8.5;

export function dibujar(c, ancho, altoPx, t) {
  const arriba = 16, abajo = altoPx - 58;
  const niveles = [arriba, arriba + (abajo - arriba) / 3, arriba + (2 * (abajo - arriba)) / 3, abajo];
  const xHoja = (k) => 16 + ((k + 0.5) / 8) * (ancho - 32);
  const xNodo = (nivel, i) => { const ancho1 = 8 / 2 ** nivel; return xHoja(i * ancho1 + ancho1 / 2 - 0.5); };
  for (let nivel = 0; nivel < 3; nivel += 1) {
    const aparece = tramo(t, 0.3 + nivel * 0.9, 1.1 + nivel * 0.9);
    for (let i = 0; i < 2 ** nivel; i += 1) {
      for (const lado of [0, 1]) {
        const hijo = 2 * i + lado;
        const x1 = xNodo(nivel, i), y1 = niveles[nivel];
        const x2 = xNodo(nivel + 1, hijo), y2 = niveles[nivel + 1];
        linea(c, x1, y1, x1 + (x2 - x1) * aparece, y1 + (y2 - y1) * aparece, { tono: "--borde-fuerte", grosor: 1.2 });
        if (aparece >= 1 && nivel === 0) texto(c, lado ? "ceca (1)" : "cara (0)", (x1 + x2) / 2 + (lado ? 8 : -8), (y1 + y2) / 2, { alinear: lado ? "left" : "right", tamano: 9.5 });
      }
    }
  }
  punto(c, xNodo(0, 0), arriba, 4, "--texto-2");
  const hojas = tramo(t, 3, 3.6);
  const tachar = tramo(t, 4.6, 5.2);
  for (let k = 0; k < 8; k += 1) {
    if (hojas <= 0) break;
    const acepta = k < 6;
    const x = xHoja(k);
    punto(c, x, abajo, 5, tachar > 0 && !acepta ? "--error" : acepta && tachar > 0 ? "--exito" : "--dato-0", hojas);
    texto(c, k.toString(2).padStart(3, "0"), x, abajo + 16, { alinear: "center", tamano: 9.5, alfa: hojas });
    texto(c, acepta ? `cara ${k + 1}` : "otra vez", x, abajo + 30, { alinear: "center", tamano: 9.5, tono: tachar > 0 ? (acepta ? "--exito" : "--error") : "--texto-3", alfa: hojas, peso: 600 });
    if (!acepta && tachar > 0) linea(c, x - 8, abajo - 8, x - 8 + 16 * tachar, abajo + 8, { tono: "--error", grosor: 2 });
  }
  if (t > 6) texto(c, "cada cara: (1/8) ÷ (6/8) = 1/6", ancho / 2, altoPx - 6, { alinear: "center", tamano: 11, tono: "--exito", peso: 650 });
}
