/**
 * Cómo se lee el gráfico de pares: cada número se junta con el siguiente y forma un punto
 * (U actual en horizontal, U siguiente en vertical).
 * Primera mitad: un generador bueno → nube pareja, no se puede adivinar el siguiente.
 * Segunda mitad: "sumar 0.7" (Guía 1, Ej. 1) → los puntos caen sobre dos rectas: se adivina.
 */
import { uniformes, texto, linea, punto, rect } from "./comun.js";

export const alto = 0.82;
export const duracion = 16;
export const estatico = 15;

const bueno = uniformes(41, 23);
const malo = [];
{ let u = 0.12; for (let i = 0; i < 41; i += 1) { malo.push(u); u = (u + 0.7031) % 1; } }

export function dibujar(c, ancho, altoPx, t) {
  const fase = t < 8 ? 0 : 1;
  const local = t - fase * 8;
  const serie = fase === 0 ? bueno : malo;
  const cuantos = Math.min(40, Math.floor(local * 6) + 1);
  const titulo = fase === 0 ? "generador bueno" : "sumar 0.7 (Guía 1, Ej. 1)";
  texto(c, titulo, 12, 14, { tono: fase === 0 ? "--exito" : "--error", peso: 650, tamano: 11 });

  // Tira de números con el par actual resaltado
  const yTira = 34;
  const visibles = 5;
  const desde = Math.max(0, cuantos - visibles);
  for (let k = 0; k < visibles + 1; k += 1) {
    const i = desde + k;
    if (i > cuantos) break;
    const x = 14 + k * 46;
    const esPar = i === cuantos - 1 || i === cuantos;
    if (esPar) rect(c, x - 3, yTira - 12, 40, 17, "--alerta", 0.18);
    texto(c, serie[i].toFixed(2), x, yTira, { tamano: 11.5, tono: esPar ? "--alerta" : "--texto-3", peso: esPar ? 650 : 400 });
  }

  // Cuadrado de pares
  const lado = Math.min(ancho - 60, altoPx - yTira - 44);
  const px = 34, py = yTira + 16;
  linea(c, px, py + lado, px + lado, py + lado, { tono: "--borde-fuerte" });
  linea(c, px, py, px, py + lado, { tono: "--borde-fuerte" });
  texto(c, "U actual →", px + lado, py + lado + 13, { alinear: "right", tamano: 10 });
  c.save(); c.translate(px - 8, py + lado); c.rotate(-Math.PI / 2); texto(c, "U siguiente →", 0, 0, { tamano: 10 }); c.restore();
  for (let i = 0; i < cuantos; i += 1) {
    const x = px + serie[i] * lado, y = py + lado - serie[i + 1] * lado;
    const ultimo = i === cuantos - 1;
    if (ultimo) {
      linea(c, x, py + lado, x, y, { tono: "--alerta", punteada: true, alfa: 0.8 });
      linea(c, px, y, x, y, { tono: "--alerta", punteada: true, alfa: 0.8 });
    }
    punto(c, x, y, ultimo ? 4.5 : 3, ultimo ? "--alerta" : fase === 0 ? "--exito" : "--error");
  }
  if (local > 6) texto(c, fase === 0 ? "nube pareja: no hay patrón" : "rayas: el siguiente se adivina", px + 6, py + 12, { tamano: 10.5, tono: fase === 0 ? "--exito" : "--error", peso: 600 });
}
