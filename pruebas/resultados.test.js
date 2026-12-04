/**
 * Verifica los números que se publican en el apunte (ejercicios de guía, simulacro, ejemplos).
 * Correr con: node --test pruebas/
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { estadisticoChi2, acumuladaPoisson, pmfPoisson, TABLA_CHI2 } from "../js/nucleo/estadistica.js";
import { autovalores2x2, clasificar, puntoFijoDiscreto, modulo } from "../js/nucleo/lineal.js";

// El widget lcg importa utilidades del DOM; acá se replica la recorrida mínima.
function periodoLcg(a, c, m, x0) {
  const vistos = new Map();
  let x = x0;
  let i = 0;
  while (!vistos.has(x)) { vistos.set(x, i++); x = (a * x + c) % m; }
  return i - vistos.get(x);
}
const cerca = (a, b, tolerancia = 1e-3) => assert.ok(Math.abs(a - b) < tolerancia, `${a} ≉ ${b}`);
const uniforme = (k) => new Array(k).fill(1 / k);

test("Generadores: Teórica 2 y Guía 1", () => {
  assert.equal(periodoLcg(7, 7, 10, 7), 4);
  assert.equal(periodoLcg(1, 7, 10, 7), 10);
  assert.equal(periodoLcg(4, 0, 7, 1), 3);
  assert.equal(periodoLcg(7, 0, 13, 1), 12);
  assert.equal(periodoLcg(3, 0, 150, 5), 4);
  assert.equal((7 * 5 + 4) % 9, 3);
});

test("Simulacro ej. 1: períodos", () => {
  assert.equal(periodoLcg(5, 3, 16, 7), 16);
  assert.equal(periodoLcg(7, 3, 16, 7), 4);
});

test("χ²: Teórica 2, Guía 1 y simulacro", () => {
  cerca(estadisticoChi2([17, 16, 13, 10, 8, 12, 12, 12, 7, 7], uniforme(10)).d2, 9.51, 0.01);
  cerca(estadisticoChi2([25, 8, 17, 20, 13, 13], uniforme(6)).d2, 11.25);
  cerca(estadisticoChi2([0, 0, 24, 2, 25, 3, 32, 15, 2, 2], uniforme(10)).d2, 130.33, 0.01);
  cerca(estadisticoChi2([24, 2, 25, 3, 32, 15, 2, 2], uniforme(8)).d2, 83.27, 0.01);
  cerca(estadisticoChi2([30, 18, 27, 21, 24], uniforme(5)).d2, 3.75);
  assert.equal(TABLA_CHI2[0.05][5], 11.07);
});

test("Poisson: Guía 2 y simulacro", () => {
  cerca(pmfPoisson(6, 5), 0.1462);
  cerca(1 - acumuladaPoisson(12, 12), 0.4240);
  cerca(Math.exp(-10 / 3), 0.0357);
  cerca(1 - acumuladaPoisson(1, 4), 0.9084);
  cerca(acumuladaPoisson(2, 2), 0.6767);
});

test("Markov: estacionarios publicados", () => {
  const pi0 = (alfa, beta) => beta / (alfa + beta);
  cerca(pi0(0.05, 0.4), 8 / 9);
  cerca(pi0(0.4, 0.2), 1 / 3);
  cerca(pi0(0.8, 0.4), 1 / 3); // estado 0 = tarde
  cerca(pi0(0.3, 0.2), 0.4);
  cerca(0.95 * 0.95 + 0.05 * 0.4, 0.9225);
});

test("Sistemas lineales: clasificaciones publicadas", () => {
  assert.equal(clasificar([[0.5, 0.2], [0.1, 0.6]], "discreto").clave, "estable");
  assert.equal(clasificar([[1, 1], [1, 0]], "discreto").clave, "saddle");
  assert.equal(clasificar([[0.5, -0.3], [0.3, 0.5]], "discreto").clave, "espiral-estable");
  cerca(modulo(autovalores2x2([[0.5, -0.3], [0.3, 0.5]]).valores[0]), Math.sqrt(0.34));
  assert.equal(clasificar([[1, 2], [3, 2]], "continuo").clave, "saddle");
  assert.equal(clasificar([[1, 2], [3, 2]], "discreto").columna, "inestable");
  assert.equal(clasificar([[-2, 0], [0, -3]], "continuo").clave, "estable");
  assert.equal(clasificar([[0, 1], [-1, -0.6]], "continuo").clave, "espiral-estable");
  assert.equal(clasificar([[0, -1], [1, 0]], "continuo").clave, "centro");
  const [x, y] = puntoFijoDiscreto([[0.5, 0.2], [0.1, 0.6]], [1, 2]);
  cerca(x, 0.8 / 0.18); cerca(y, 1.1 / 0.18);
  const [x2, y2] = puntoFijoDiscreto([[0.5, -0.3], [0.3, 0.5]], [2, 0]);
  cerca(x2, 1 / 0.34); cerca(y2, 0.6 / 0.34);
});
