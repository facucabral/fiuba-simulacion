/** Tablero de práctica: qué hay para practicar y cuánto lleva hecho el lector. */
import { crear } from "../nucleo/utilidades.js";
import { resumenPractica } from "../nucleo/progresoPractica.js";

const TARJETAS = [
  { id: "ejercicios", tipo: "Guías de la cátedra", titulo: "Ejercicios resueltos", texto: "Los de cuenta de las guías 1 a 4, paso a paso.", tinte: "--u-practica", dato: (r) => r.guias, unidad: "resueltos", detalle: true },
  { id: "parciales", tipo: "Exámenes reales", titulo: "Parciales 2026 y 2025", texto: "Los de la cátedra, resueltos.", tinte: "--u-aleatorio", dato: (r) => r.parciales, unidad: "ejercicios" },
  { id: "simulacro", tipo: "Formato del 9/10", titulo: "Simulacro", texto: "Un examen completo para hacer con reloj.", tinte: "--u-dinamica", dato: (r) => r.simulacro, unidad: "ejercicios" },
  { id: "quiz", tipo: "Conceptos", titulo: "Quiz por tema", texto: "Preguntas rápidas con explicación.", tinte: "--u-extra", dato: (r) => r.quiz, unidad: "mejor ronda" },
  { id: "machete", tipo: "Repaso", titulo: "Machete", texto: "Todo en una hoja: fórmulas, recetas y trampas.", tinte: "--u-procesos", dato: null, unidad: "" },
];

export function montar(contenedor) {
  contenedor.className = "panel-practica";
  const pintar = () => {
    const resumen = resumenPractica();
    contenedor.replaceChildren(...TARJETAS.map((t) => {
      const dato = t.dato?.(resumen);
      const progreso = dato && dato.total ? dato.hechos / dato.total : 0;
      const tarjeta = crear("a", { clase: "tarjeta-practica", href: `#/${t.id}`, style: `--tinte: var(${t.tinte})` }, [
        crear("span", { clase: "tipo", texto: t.tipo }),
        crear("h4", { texto: t.titulo }),
        crear("p", { texto: t.texto }),
      ]);
      if (dato) {
        tarjeta.append(crear("div", { clase: "estado" }, [crear("strong", { texto: `${dato.hechos}/${dato.total}` }), crear("span", { texto: t.unidad })]));
        tarjeta.append(crear("div", { clase: "barra" }, [crear("span", { style: `width:${Math.round(progreso * 100)}%` })]));
        if (t.detalle) tarjeta.append(crear("div", { clase: "detalle", "aria-hidden": "true" }, dato.detalle.map((si) => crear("i", { clase: si ? "si" : "" }))));
      } else {
        tarjeta.append(crear("div", { clase: "estado" }, [crear("strong", { texto: "1 hoja" }), crear("span", { texto: "para la noche anterior" })]));
      }
      return tarjeta;
    }));
  };
  pintar();
  window.addEventListener("progreso-practica", pintar);
}
