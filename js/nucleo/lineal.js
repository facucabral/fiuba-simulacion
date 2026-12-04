/**
 * Álgebra de 2×2 para sistemas dinámicos lineales y la clasificación de la cátedra
 * (tablas de la Teórica 7: p. 10 para tiempo discreto, p. 24 para tiempo continuo).
 */

const CERO = 1e-9;

/** Autovalores de [[a, b], [c, d]] como { re, im } (complejos conjugados si el discriminante es negativo). */
export function autovalores2x2([[a, b], [c, d]]) {
  const traza = a + d;
  const determinante = a * d - b * c;
  const discriminante = traza * traza - 4 * determinante;
  if (discriminante >= -CERO) {
    const raiz = Math.sqrt(Math.max(0, discriminante));
    return { traza, determinante, discriminante, complejos: false, valores: [{ re: (traza + raiz) / 2, im: 0 }, { re: (traza - raiz) / 2, im: 0 }] };
  }
  const imaginaria = Math.sqrt(-discriminante) / 2;
  return { traza, determinante, discriminante, complejos: true, valores: [{ re: traza / 2, im: imaginaria }, { re: traza / 2, im: -imaginaria }] };
}

export const modulo = ({ re, im }) => Math.hypot(re, im);

/** Compara con tolerancia: -1, 0 o 1. */
const comparar = (valor, referencia) => (Math.abs(valor - referencia) < 1e-6 ? 0 : valor < referencia ? -1 : 1);

/**
 * Clasifica el equilibrio. `tipo`: "discreto" (mira |λ| contra 1) o "continuo" (mira Re(λ) contra 0).
 * Devuelve { clave, nombre, columna, criterio } con los nombres de las tablas de la cátedra.
 */
export function clasificar(matriz, tipo) {
  const { valores, complejos } = autovalores2x2(matriz);
  const medida = tipo === "discreto" ? valores.map(modulo) : valores.map((v) => v.re);
  const referencia = tipo === "discreto" ? 1 : 0;
  const signos = medida.map((m) => comparar(m, referencia));
  const criterio = tipo === "discreto" ? "|λ| comparado con 1" : "Re(λ) comparada con 0";

  if (complejos) {
    if (signos[0] < 0) return { clave: "espiral-estable", nombre: "Espiral estable (foco)", columna: "estable", criterio, medida };
    if (signos[0] > 0) return { clave: "espiral-inestable", nombre: "Espiral inestable (foco)", columna: "inestable", criterio, medida };
    return { clave: "centro", nombre: "Centro neutral", columna: "lyapunov", criterio, medida };
  }
  const [s1, s2] = signos;
  if (s1 < 0 && s2 < 0) return { clave: "estable", nombre: "Punto estable (atractor)", columna: "estable", criterio, medida };
  if (s1 > 0 && s2 > 0) return { clave: "inestable", nombre: "Punto inestable (repulsor)", columna: "inestable", criterio, medida };
  if ((s1 > 0 && s2 < 0) || (s1 < 0 && s2 > 0)) return { clave: "saddle", nombre: "Punto silla (saddle)", columna: "inestable", criterio, medida };
  if (s1 > 0 || s2 > 0) return { clave: "inestable", nombre: "Inestable (un autovalor en el borde)", columna: "inestable", criterio, medida };
  return { clave: "neutral", nombre: "Punto neutral", columna: "lyapunov", criterio, medida };
}

/** Un paso del sistema discreto y_t = A y_{t-1}. */
export const pasoDiscreto = ([[a, b], [c, d]], [x, y]) => [a * x + b * y, c * x + d * y];

/** Un paso de Runge-Kutta 4 para dy/dt = A y. */
export function pasoContinuo(matriz, punto, dt) {
  const f = (p) => pasoDiscreto(matriz, p);
  const suma = (p, q, k) => [p[0] + k * q[0], p[1] + k * q[1]];
  const k1 = f(punto);
  const k2 = f(suma(punto, k1, dt / 2));
  const k3 = f(suma(punto, k2, dt / 2));
  const k4 = f(suma(punto, k3, dt));
  return [
    punto[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    punto[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
  ];
}

/** Punto fijo del sistema discreto x_t = A x_{t-1} + b: x* = (I - A)^{-1} b. Null si I - A es singular. */
export function puntoFijoDiscreto([[a, b], [c, d]], [b1, b2]) {
  const m = [[1 - a, -b], [-c, 1 - d]];
  const det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
  if (Math.abs(det) < CERO) return null;
  return [(m[1][1] * b1 - m[0][1] * b2) / det, (-m[1][0] * b1 + m[0][0] * b2) / det];
}

export const formatoComplejo = ({ re, im }, decimales = 3) => {
  const r = Number(re.toFixed(decimales));
  const i = Number(Math.abs(im).toFixed(decimales));
  if (i === 0) return `${r}`;
  return `${r} ${im < 0 ? "-" : "+"} ${i}i`;
};
