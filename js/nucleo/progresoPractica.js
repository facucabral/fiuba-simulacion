/**
 * Estado de la práctica del lector (en su navegador): ejercicios marcados como resueltos y récord del quiz.
 * Cualquier cambio emite el evento "progreso-practica" para refrescar insignias y paneles.
 */
import { leerGuardado, guardar } from "./utilidades.js";

/** Ejercicios de guía resueltos en la página "ejercicios" (los ids van en `data-ejercicio`). */
export const ejerciciosDeGuia = [
  "g1-1", "g1-5", "g1-11", "g1-12", "g1-14", "g1-18", "g1-19",
  "g2-4", "g2-6", "g2-10", "g2-13", "g2-14", "g2-16", "g2-24",
  "g3-1", "g3-4", "g3-6", "g3-7", "g3-10",
  "g4-5", "g4-7", "g4-8", "g4-11", "g4-12", "g4-16b",
];
export const ejerciciosDelSimulacro = ["s-1", "s-2", "s-3", "s-4", "s-5"];
export const ejerciciosDeParciales = ["p26-1", "p26-2", "p26-3", "p26-4", "p25-1", "p25-2", "p25-3", "p25-4", "p25-5"];
export const PREGUNTAS_POR_RONDA = 10;

const leerResueltos = () => new Set(leerGuardado("resueltos", []));
const avisar = () => window.dispatchEvent(new CustomEvent("progreso-practica"));

export const estaResuelto = (id) => leerResueltos().has(id);

export function alternarResuelto(id) {
  const resueltos = leerResueltos();
  resueltos.has(id) ? resueltos.delete(id) : resueltos.add(id);
  guardar("resueltos", [...resueltos]);
  avisar();
  return resueltos.has(id);
}

export function guardarRecordQuiz(conjunto, aciertos) {
  if (aciertos > leerGuardado(`record-${conjunto}`, 0)) guardar(`record-${conjunto}`, aciertos);
  avisar();
}

const contar = (ids, resueltos) => ({ hechos: ids.filter((id) => resueltos.has(id)).length, total: ids.length, detalle: ids.map((id) => resueltos.has(id)) });

/** Resumen por sección de práctica: { hechos, total, detalle: [bool] } */
export function resumenPractica() {
  const resueltos = leerResueltos();
  return {
    guias: contar(ejerciciosDeGuia, resueltos),
    simulacro: contar(ejerciciosDelSimulacro, resueltos),
    parciales: contar(ejerciciosDeParciales, resueltos),
    quiz: { hechos: leerGuardado("record-general", 0), total: PREGUNTAS_POR_RONDA },
  };
}

/** Texto corto para la insignia de cada página de práctica en la barra lateral. */
export function insigniaDePagina(id) {
  const r = resumenPractica();
  const fraccion = ({ hechos, total }) => ({ texto: `${hechos}/${total}`, completa: hechos === total && total > 0 });
  if (id === "ejercicios") return fraccion(r.guias);
  if (id === "simulacro") return fraccion(r.simulacro);
  if (id === "parciales") return fraccion(r.parciales);
  if (id === "quiz") return r.quiz.hechos ? fraccion(r.quiz) : null;
  return null;
}
