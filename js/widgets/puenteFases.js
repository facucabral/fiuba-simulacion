/**
 * Del gráfico en el tiempo al espacio de fases: la misma evolución x_t = A x_{t-1} vista de dos formas.
 * Izquierda: x₁(t) y x₂(t) contra t. Derecha: el estado (x₁, x₂) como un punto que se mueve en el plano.
 * Casos: la terminal de Markov (sobre la recta p₀ + p₁ = 1), la heladera, una espiral y uno que explota.
 */
import { crearMarcoWidget, crear, boton, segmentado, prepararLienzo, alCambiarAspecto, reducirMovimiento } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarTrazo, dibujarPunto, dibujarFuncion, limpiar, marcasEntre } from "../nucleo/graficos.js";

const PASOS = 30;
const CASOS = {
  markov: {
    texto: "Terminal (Markov)",
    nombres: ["p₀ trabajando", "p₁ rota"],
    // p(n) = p(n-1) P con P = [[0.95, 0.05], [0.4, 0.6]] → como vector columna se usa Pᵀ.
    matriz: [[0.95, 0.4], [0.05, 0.6]],
    inicio: [0, 1],
    rango: [-0.1, 1.1],
    nota: "Arranca rota (0, 1). El punto se mueve sobre la recta p₀ + p₁ = 1 y frena en el estacionario (8/9, 1/9).",
  },
  heladera: {
    texto: "Heladera",
    nombres: ["x heladera", "y freezer"],
    matriz: [[0.8, 0.1], [0.05, 0.85]],
    inicio: [5, -3],
    rango: [-4, 6],
    nota: "Arranca 5 °C arriba en la heladera y 3 °C abajo en el freezer. Las dos vuelven a 0: el punto termina en el origen.",
  },
  espiral: {
    texto: "Oscila y se apaga",
    nombres: ["x₁", "x₂"],
    matriz: [[0.75, -0.45], [0.45, 0.75]],
    inicio: [4, 0],
    rango: [-4.5, 4.5],
    nota: "Contra el tiempo, dos ondas que se achican. En el plano, una espiral hacia el centro.",
  },
  explota: {
    texto: "Se descontrola",
    nombres: ["x₁", "x₂"],
    matriz: [[1.1, 0], [0, 0.6]],
    inicio: [0.3, 4],
    rango: [-1, 6],
    nota: "Una dirección se achica (×0.6) y la otra crece (×1.1): el punto se acerca y después se escapa.",
  },
};

export function montar(contenedor) {
  let clave = "heladera";
  let paso = 0;
  let temporizador = null;
  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "La misma evolución, dos dibujos" });
  const tiempo = crear("canvas", { "aria-label": "Variables contra el tiempo" });
  const fases = crear("canvas", { "aria-label": "Espacio de fases" });
  const nota = crear("p", { clase: "chico texto-2" });
  const lectura = crear("p", { clase: "mono chico" });
  const reproducir = boton("▶ Play", alternar, "boton chico primario");

  cuerpo.append(
    segmentado(Object.entries(CASOS).map(([valor, c]) => ({ valor, texto: c.texto })), clave, (v) => { clave = v; detener(); paso = 0; dibujar(); }, "Caso"),
    nota,
    crear("div", { clase: "fila-botones" }, [reproducir, boton("Un paso", () => { detener(); paso = Math.min(PASOS, paso + 1); dibujar(); }), boton("Reiniciar", () => { detener(); paso = 0; dibujar(); }), lectura]),
    crear("div", { clase: "widget-columnas" }, [
      crear("div", {}, [crear("h5", { clase: "subtitulo-widget", texto: "Contra el tiempo" }), crear("div", { clase: "lienzo-envoltura" }, [tiempo])]),
      crear("div", {}, [crear("h5", { clase: "subtitulo-widget", texto: "Espacio de fases: el estado es un punto" }), crear("div", { clase: "lienzo-envoltura cuadrado" }, [fases])]),
    ]),
    crear("div", { clase: "leyenda" }, [crear("span", { html: '<i style="background:var(--dato-0)"></i>primera variable' }), crear("span", { html: '<i style="background:var(--dato-1)"></i>segunda variable' }), crear("span", { html: '<i style="background:var(--alerta)"></i>estado actual' })]),
  );

  function trayectoria() {
    const { matriz: [[a, b], [c, d]], inicio } = CASOS[clave];
    const puntos = [inicio];
    for (let k = 0; k < PASOS; k += 1) {
      const [x, y] = puntos.at(-1);
      puntos.push([a * x + b * y, c * x + d * y]);
    }
    return puntos;
  }

  function alternar() {
    if (temporizador) return detener();
    if (paso >= PASOS) paso = 0;
    reproducir.textContent = "■ Pausa";
    const avanzar = () => {
      paso += 1;
      dibujar();
      if (paso >= PASOS) return detener();
      temporizador = setTimeout(avanzar, reducirMovimiento() ? 0 : 260);
    };
    temporizador = setTimeout(avanzar, 100);
  }
  function detener() { clearTimeout(temporizador); temporizador = null; reproducir.textContent = "▶ Play"; }

  function dibujar() {
    const caso = CASOS[clave];
    const puntos = trayectoria();
    const visibles = puntos.slice(0, paso + 1);
    const actual = visibles.at(-1);
    nota.textContent = caso.nota;
    lectura.textContent = `t = ${paso} · (${actual[0].toFixed(2)}, ${actual[1].toFixed(2)})`;
    const [minimo, maximo] = caso.rango;

    {
      const { contexto, ancho, alto } = prepararLienzo(tiempo, 0.75);
      limpiar(contexto, ancho, alto);
      const plano = crearPlano(contexto, { x: 34, y: 8, ancho: ancho - 42, alto: alto - 28 }, { xmin: 0, xmax: PASOS, ymin: minimo, ymax: maximo });
      dibujarEjes(plano, { marcasX: [0, 10, 20, 30], marcasY: marcasEntre(minimo, maximo, 4), etiquetaX: "t", cruzarEnCero: true });
      dibujarTrazo(plano, visibles.map(([x], t) => [t, x]), { color: "--dato-0", grosor: 1.5, marcas: true, radio: 2.5 });
      dibujarTrazo(plano, visibles.map(([, y], t) => [t, y]), { color: "--dato-1", grosor: 1.5, marcas: true, radio: 2.5 });
      contexto.save();
      contexto.font = "11px Inter, system-ui, sans-serif";
      contexto.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--texto-3");
      contexto.fillText(caso.nombres.join(" · "), plano.x + 6, plano.y + plano.alto - 6);
      contexto.restore();
    }
    {
      const { contexto, ancho, alto } = prepararLienzo(fases, 1);
      limpiar(contexto, ancho, alto);
      const plano = crearPlano(contexto, { x: 30, y: 8, ancho: ancho - 38, alto: alto - 30 }, { xmin: minimo, xmax: maximo, ymin: minimo, ymax: maximo });
      dibujarEjes(plano, { marcasX: marcasEntre(minimo, maximo, 4), marcasY: marcasEntre(minimo, maximo, 4), etiquetaX: caso.nombres[0].split(" ")[0], etiquetaY: caso.nombres[1].split(" ")[0], cruzarEnCero: true });
      if (clave === "markov") dibujarFuncion(plano, (x) => 1 - x, { color: "--borde-fuerte", grosor: 1, punteada: true });
      dibujarTrazo(plano, visibles, { color: "--dato-2", grosor: 1.2, marcas: true, radio: 2.5 });
      dibujarPunto(plano, actual[0], actual[1], { color: "--alerta", radio: 6 });
    }
  }

  dibujar();
  alCambiarAspecto(contenedor, dibujar);
}
