/** Estadística chica para los interactivos y las pruebas: χ², Poisson, factoriales. */

/** Valores críticos χ²_{k, 1-α} (tabla estándar) para los grados de libertad que aparecen en las guías. */
export const TABLA_CHI2 = {
  0.05: { 1: 3.841, 2: 5.991, 3: 7.815, 4: 9.488, 5: 11.07, 6: 12.592, 7: 14.067, 8: 15.507, 9: 16.919, 10: 18.307, 11: 19.675, 12: 21.026, 15: 24.996, 19: 30.144 },
  0.01: { 1: 6.635, 2: 9.21, 3: 11.345, 4: 13.277, 5: 15.086, 6: 16.812, 7: 18.475, 8: 20.09, 9: 21.666, 10: 23.209, 11: 24.725, 12: 26.217, 15: 30.578, 19: 36.191 },
};

/** Estadístico de Pearson D² = Σ (N_i - n p_i)² / (n p_i). */
export function estadisticoChi2(observados, probabilidades) {
  const n = observados.reduce((a, b) => a + b, 0);
  const terminos = observados.map((obs, i) => {
    const esperado = n * probabilidades[i];
    return { observado: obs, esperado, termino: (obs - esperado) ** 2 / esperado };
  });
  return { n, terminos, d2: terminos.reduce((a, t) => a + t.termino, 0), gradosLibertad: observados.length - 1 };
}

export function factorial(k) {
  let r = 1;
  for (let i = 2; i <= k; i += 1) r *= i;
  return r;
}

/** P(N = k) para Poisson de media m. */
export const pmfPoisson = (k, m) => Math.exp(-m) * m ** k / factorial(k);

/** P(N ≤ k). */
export function acumuladaPoisson(k, m) {
  let s = 0;
  for (let i = 0; i <= k; i += 1) s += pmfPoisson(i, m);
  return s;
}

/** Γ(k/2) para k entero ≥ 1 (lo que necesita la densidad χ²). */
function gammaMitad(k) {
  if (k === 1) return Math.sqrt(Math.PI);
  if (k === 2) return 1;
  return (k / 2 - 1) * gammaMitad(k - 2);
}

/** Densidad de la χ² con k grados de libertad. */
export function densidadChi2(x, k) {
  if (x <= 0) return k === 1 ? Infinity : k === 2 ? 0.5 : 0;
  return (x ** (k / 2 - 1) * Math.exp(-x / 2)) / (2 ** (k / 2) * gammaMitad(k));
}
