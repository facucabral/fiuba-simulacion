/**
 * Test χ² a mano: frecuencias editables, cada término (N_i − n p_i)²/(n p_i), D², grados de libertad y valor crítico.
 * Casos cargados: guía telefónica de la Teórica 2 (p. 15) y Guía 1 Ej. 18 y 19.
 */
import { crearMarcoWidget, crear, segmentado, prepararLienzo, alCambiarAspecto } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarBarras, limpiar, marcasEntre } from "../nucleo/graficos.js";
import { estadisticoChi2, TABLA_CHI2 } from "../nucleo/estadistica.js";
import { dibujarCurvaChi2 } from "../figuras/curvaChi2.js";

const CASOS = [
  { id: "t2", nombre: "Teórica 2 · últimos dígitos (n=114)", etiquetas: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], observados: [17, 16, 13, 10, 8, 12, 12, 12, 7, 7], alfa: 0.01 },
  { id: "g19", nombre: "Guía 1 · Ej. 19 (dado, 96 tiros)", etiquetas: [1, 2, 3, 4, 5, 6], observados: [25, 8, 17, 20, 13, 13], alfa: 0.05 },
  { id: "g18", nombre: "Guía 1 · Ej. 18 (primer dígito)", etiquetas: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], observados: [0, 0, 24, 2, 25, 3, 32, 15, 2, 2], alfa: 0.01 },
  { id: "g18b", nombre: "Ej. 18 con dígitos 2 a 9", etiquetas: [2, 3, 4, 5, 6, 7, 8, 9], observados: [24, 2, 25, 3, 32, 15, 2, 2], alfa: 0.01 },
];

export function montar(contenedor) {
  let caso = CASOS[0];
  let observados = [...caso.observados];
  let alfa = caso.alfa;

  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "Test χ² paso a paso" });
  const selectorCaso = crear("select", { "aria-label": "Caso" }, CASOS.map((c) => crear("option", { value: c.id, texto: c.nombre })));
  selectorCaso.addEventListener("change", () => cargar(CASOS.find((c) => c.id === selectorCaso.value)));
  const selectorAlfa = segmentado([{ valor: 0.05, texto: "α = 5 %" }, { valor: 0.01, texto: "α = 1 %" }], alfa, (v) => { alfa = v; actualizar(); }, "Nivel de significancia");
  const tabla = crear("div", { clase: "tabla-envoltura" });
  const lienzo = crear("canvas", { "aria-label": "Observado contra esperado" });
  const veredicto = crear("div", { clase: "veredicto" });
  const curva = crear("canvas", { "aria-label": "Curva χ² con el umbral y D²" });

  cuerpo.append(
    crear("div", { clase: "fila-botones" }, [selectorCaso, selectorAlfa]),
    crear("p", { clase: "chico texto-2", texto: "Hipótesis H₀: todas las categorías son equiprobables (p_i = 1/K). Podés editar las frecuencias observadas." }),
    tabla,
    crear("div", { clase: "widget-columnas" }, [
      crear("div", {}, [crear("h5", { clase: "subtitulo-widget", texto: "Contado contra esperado, por categoría" }), crear("div", { clase: "lienzo-envoltura" }, [lienzo]),
        crear("div", { clase: "leyenda" }, [crear("span", { html: '<i style="background:var(--dato-0)"></i>contado N_i' }), crear("span", { html: '<i style="background:var(--borde-fuerte)"></i>esperado n·p_i' })])]),
      crear("div", {}, [crear("h5", { clase: "subtitulo-widget", texto: "Dónde cae D² en la curva χ²" }), crear("div", { clase: "lienzo-envoltura" }, [curva]), veredicto]),
    ]),
  );

  function cargar(nuevo) {
    caso = nuevo;
    observados = [...nuevo.observados];
    alfa = nuevo.alfa;
    selectorAlfa.seleccionar(alfa);
    actualizar();
  }

  function actualizar() {
    const K = observados.length;
    const resultado = estadisticoChi2(observados, observados.map(() => 1 / K));
    const critico = TABLA_CHI2[alfa][resultado.gradosLibertad];
    const filas = resultado.terminos.map((t, i) => {
      const entrada = crear("input", { type: "number", min: 0, step: 1, value: t.observado, "aria-label": `Observado de ${caso.etiquetas[i]}`, clase: "entrada-tabla" });
      entrada.addEventListener("change", () => { observados[i] = Math.max(0, Math.round(Number(entrada.value) || 0)); actualizar(); });
      return crear("tr", {}, [
        crear("td", { texto: String(caso.etiquetas[i]) }),
        crear("td", {}, [entrada]),
        crear("td", { texto: t.esperado.toFixed(2) }),
        crear("td", { texto: (t.observado - t.esperado).toFixed(2) }),
        crear("td", { texto: t.termino.toFixed(3) }),
      ]);
    });
    tabla.replaceChildren(crear("table", { clase: "tabla-chi" }, [
      crear("thead", {}, [crear("tr", {}, ["i", "N_i (obs.)", "n·p_i (esp.)", "N_i − n·p_i", "(N_i − n·p_i)² / n·p_i"].map((t) => crear("th", { texto: t })))]),
      crear("tbody", {}, filas),
      crear("tfoot", {}, [crear("tr", {}, [crear("td", { texto: "Σ" }), crear("td", { texto: `n = ${resultado.n}` }), crear("td", { texto: "" }), crear("td", { texto: "" }), crear("td", {}, [crear("strong", { texto: `D² = ${resultado.d2.toFixed(3)}` })])])]),
    ]));

    const acepta = resultado.d2 < critico;
    const pocos = resultado.terminos.some((t) => t.esperado < 5);
    veredicto.className = `veredicto ${acepta ? "ok" : "error"}`;
    veredicto.innerHTML = `
      <small>K = ${K} categorías → ${resultado.gradosLibertad} grados de libertad</small>
      <small>Umbral t = χ²<sub>${resultado.gradosLibertad}; ${1 - alfa}</sub> = ${critico}</small>
      <strong>D² = ${resultado.d2.toFixed(2)} ${acepta ? "<" : "≥"} ${critico} → ${acepta ? "se acepta H₀" : "se rechaza H₀"}</strong>
      <p class="chico">${acepta ? "La diferencia entre lo contado y lo esperado se explica por azar al nivel elegido." : "Una diferencia así de grande es muy improbable si H₀ fuera cierta."}${pocos ? " Atención: hay categorías con n·p_i < 5, la aproximación χ² es dudosa." : ""}</p>`;
    dibujar(resultado);
  }

  function dibujar(resultado) {
    {
      const critico = TABLA_CHI2[alfa][resultado.gradosLibertad];
      const { contexto, ancho, alto } = prepararLienzo(curva, 0.5);
      limpiar(contexto, ancho, alto);
      dibujarCurvaChi2(contexto, { x: 8, y: 22, ancho: ancho - 16, alto: alto - 40 }, { gl: resultado.gradosLibertad, umbral: critico, alfa, d2: Number(resultado.d2.toFixed(2)) });
    }
    const { contexto, ancho, alto } = prepararLienzo(lienzo, 0.55);
    limpiar(contexto, ancho, alto);
    const K = observados.length;
    const maximo = Math.max(...observados, resultado.terminos[0].esperado) * 1.15;
    const plano = crearPlano(contexto, { x: 30, y: 8, ancho: ancho - 38, alto: alto - 28 }, { xmin: -0.6, xmax: K - 0.4, ymin: 0, ymax: maximo });
    dibujarEjes(plano, { marcasY: marcasEntre(0, maximo, 4) });
    dibujarBarras(plano, resultado.terminos.map((t, i) => ({ x: i - 0.18, alto: t.esperado, ancho: 0.34, color: "--borde-fuerte", opacidad: 1 })));
    dibujarBarras(plano, resultado.terminos.map((t, i) => ({ x: i + 0.18, alto: t.observado, ancho: 0.34, color: "--dato-0" })));
    contexto.save();
    contexto.font = "11px Inter, system-ui, sans-serif";
    contexto.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--texto-3");
    contexto.textAlign = "center";
    caso.etiquetas.forEach((e, i) => contexto.fillText(String(e), plano.aX(i), alto - 6));
    contexto.restore();
  }

  actualizar();
  alCambiarAspecto(contenedor, () => dibujar(estadisticoChi2(observados, observados.map(() => 1 / observados.length))));
}
