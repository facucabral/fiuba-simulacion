/**
 * Base común de los guiones de parciales: lienzo, estado { etapa, progreso } y animación al avanzar.
 * `data-etapas="0,1,1,2"` traduce el índice del paso de la secuencia a una etapa del dibujo,
 * así varios pasos de texto pueden compartir el mismo gráfico.
 */
import { crearPlanoLienzo } from "./lienzo.js";
import { animar } from "../figuras/comun.js";

export function crearGuion(envoltura, datos, altoRelativo, dibujar, ms = 1300) {
  const etapas = (datos.etapas || "").split(",").filter(Boolean).map(Number);
  const etapaDe = (paso) => (etapas.length ? etapas[Math.min(paso, etapas.length - 1)] : paso);
  let estado = { etapa: 0, progreso: 1 };
  let cancelar = () => {};
  const lienzo = crearPlanoLienzo(envoltura, altoRelativo, (c, ancho, alto) => dibujar(c, ancho, alto, estado));
  return {
    mostrar(paso) {
      cancelar();
      const anterior = estado.etapa;
      const etapa = etapaDe(paso);
      const anima = etapa !== anterior || paso === 0;
      estado = { etapa, progreso: anima ? 0 : 1 };
      if (anima) cancelar = animar((q) => { estado.progreso = q; lienzo.pintar(); }, ms);
      else lienzo.pintar();
    },
  };
}

/** Progreso de una etapa: 1 si ya pasó, el progreso actual si es la etapa en curso, 0 si falta. */
export const avance = (estado, k) => (estado.etapa > k ? 1 : estado.etapa === k ? estado.progreso : 0);
