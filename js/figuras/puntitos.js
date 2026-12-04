/**
 * Un mismo cliente da dos datos: cómo paga (discreta) y cuánto tarda (continua).
 * Los puntitos caen a la vez en las dos filas: arriba se apilan en dos cajas, abajo sobre una recta
 * de 0 a 15 s. Al final aparece la densidad como contorno de la pila.
 */
import { uniformes, texto, linea, punto, trazo, tramo, escala } from "./comun.js";

export const alto = 1.1;
export const duracion = 13;
export const estatico = 12;

const N = 70;
const U = uniformes(N, 7);
const V = uniformes(N, 11);
const clientes = U.map((u, i) => {
  const efectivo = u < 0.8;
  return { efectivo, tiempo: efectivo ? 5 * V[i] : 6 + 9 * V[i], sale: i * 0.13 };
});
const CAIDA = 0.55;

export function dibujar(c, ancho, altoPx, t) {
  const margen = 12;
  const yTecho = 26;
  const yPiso1 = altoPx * 0.42;
  const yPiso2 = altoPx - 26;
  texto(c, "Discreta: ¿cómo paga?", margen, 14, { tono: "--texto-2", peso: 600 });
  texto(c, "Continua: ¿cuánto tarda?", margen, yPiso1 + 34, { tono: "--texto-2", peso: 600 });

  // ── Fila discreta: dos cajas
  const cajas = [
    { x0: margen + 4, x1: ancho * 0.5 - 8, nombre: "efectivo", tono: "--dato-0" },
    { x0: ancho * 0.5 + 8, x1: ancho - margen - 4, nombre: "transferencia", tono: "--dato-1" },
  ];
  cajas.forEach((caja) => {
    linea(c, caja.x0, yPiso1, caja.x1, yPiso1, { tono: "--borde-fuerte", grosor: 1.5 });
  });
  const paso = 6;
  const columnas = 7;
  const conteo = [0, 0];

  // ── Fila continua: recta de 0 a 15 s con cajitas de 0.5 s
  const x = escala(0, 15, margen + 4, ancho - margen - 4);
  const yRecta = yPiso2;
  const pilas = new Array(30).fill(0);
  linea(c, x(0), yRecta, x(15), yRecta, { tono: "--borde-fuerte", grosor: 1.5 });
  for (const s of [0, 5, 6, 15]) {
    linea(c, x(s), yRecta, x(s), yRecta + 4);
    texto(c, `${s}`, x(s), yRecta + 15, { alinear: "center" });
  }
  texto(c, "segundos", x(10.5), yRecta + 15, { alinear: "center", tamano: 10 });

  for (const cliente of clientes) {
    const progreso = (t - cliente.sale) / CAIDA;
    if (progreso < 0) break;
    const caja = cliente.efectivo ? 0 : 1;
    const tono = cajas[caja].tono;
    // Destino arriba
    const k = conteo[caja];
    const xa = (cajas[caja].x0 + cajas[caja].x1) / 2 + ((k % columnas) - (columnas - 1) / 2) * paso;
    const ya = yPiso1 - 4 - Math.floor(k / columnas) * paso;
    // Destino abajo
    const b = Math.min(29, Math.floor(cliente.tiempo / 0.5));
    const xb = x(cliente.tiempo);
    const yb = yRecta - 4 - pilas[b] * 5;
    if (progreso >= 1) {
      conteo[caja] += 1;
      pilas[b] += 1;
      punto(c, xa, ya, 2.4, tono);
      punto(c, xb, yb, 2.4, tono);
    } else {
      const caer = progreso * progreso;
      punto(c, xa, yTecho + (ya - yTecho) * caer, 2.6, tono);
      punto(c, xb, yPiso1 + 42 + (yb - yPiso1 - 42) * caer, 2.6, tono);
    }
  }
  const total = conteo[0] + conteo[1];
  cajas.forEach((caja, i) => {
    const pct = total ? Math.round((100 * conteo[i]) / total) : 0;
    texto(c, `${caja.nombre} ${pct}%`, (caja.x0 + caja.x1) / 2, yPiso1 + 13, { alinear: "center", tono: caja.tono, peso: 600 });
  });

  // Densidad como contorno de la pila (aparece al final)
  const aparece = tramo(t, 9.6, 10.6);
  if (aparece > 0) {
    const porCajita = (p, largo) => (N * p) / (largo / 0.5);
    const hE = porCajita(0.8, 5) * 5;
    const hT = porCajita(0.2, 9) * 5;
    const yE = yRecta - 2 - hE;
    const yT = yRecta - 2 - hT;
    trazo(c, [[x(0), yRecta], [x(0), yE], [x(5), yE], [x(5), yRecta], [x(6), yRecta], [x(6), yT], [x(15), yT], [x(15), yRecta]], { tono: "--alerta", grosor: 2, alfa: aparece });
    texto(c, "densidad f(x): el contorno de la pila", x(7), yE + 4, { tono: "--alerta", tamano: 10.5, alfa: aparece, peso: 600 });
  }
}
