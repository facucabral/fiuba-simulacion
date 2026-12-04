/**
 * Aceptación y rechazo (Teórica 3, p. 7–9): puntos candidatos (t, u·c·f_Y(t)) bajo la curva c·f_Y.
 * Verde si caen bajo f_X (se acepta t), rojo si no. Tasa empírica de aceptación contra 1/c.
 */
import { crearMarcoWidget, crear, boton, segmentado, deslizador, escribirTex, prepararLienzo, alCambiarAspecto, colorDelTema, crearAleatorio } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarFuncion, dibujarBarras, limpiar, marcasEntre } from "../nucleo/graficos.js";

const CASOS = {
  beta: {
    texto: "Teórica 3 · f_X = 20t(1−t)³",
    rango: [0, 1],
    fX: (t) => (t < 0 || t > 1 ? 0 : 20 * t * (1 - t) ** 3),
    fY: (t) => (t < 0 || t > 1 ? 0 : 1),
    generarY: (u) => u,
    cOptimo: 135 / 64,
    tex: "f_Y(t)=1 \\text{ en } [0,1],\\quad c^*=\\max \\tfrac{f_X}{f_Y}=f_X(\\tfrac14)=\\tfrac{135}{64}\\approx 2.11",
  },
  medioNormal: {
    texto: "|N(0,1)| con f_Y = e^{-t} (Guía 1 · Ej. 16)",
    rango: [0, 5],
    fX: (t) => (t < 0 ? 0 : Math.sqrt(2 / Math.PI) * Math.exp(-t * t / 2)),
    fY: (t) => (t < 0 ? 0 : Math.exp(-t)),
    generarY: (u) => -Math.log(1 - u),
    cOptimo: Math.sqrt(2 * Math.E / Math.PI),
    tex: "f_Y(t)=e^{-t},\\quad c^*=\\sqrt{2e/\\pi}\\approx 1.315 \\text{ (en } t=1)",
  },
};

export function montar(contenedor) {
  let clave = "beta";
  let factor = 1;
  let candidatos = [];
  const aleatorio = crearAleatorio(11);

  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "Puntos candidatos bajo c·f_Y" });
  const formula = crear("div", { clase: "formula-widget" });
  const lienzo = crear("canvas", { "aria-label": "Puntos aceptados y rechazados" });
  const lienzoHist = crear("canvas", { "aria-label": "Histograma de aceptados" });
  const metricas = crear("div", { clase: "metricas" });
  const controlFactor = deslizador({ etiqueta: "Constante c (como múltiplo del mínimo c*)", min: 0.6, max: 3, paso: 0.1, valor: factor, formato: (v) => `${v.toFixed(1)} × c*`, alCambiar: (v) => { factor = v; candidatos = []; dibujar(); } });

  const selector = segmentado(Object.entries(CASOS).map(([valor, c]) => ({ valor, texto: c.texto })), clave, (v) => { clave = v; candidatos = []; dibujar(); }, "Caso");

  function tirar(cantidad) {
    const caso = CASOS[clave];
    const c = caso.cOptimo * factor;
    for (let i = 0; i < cantidad; i += 1) {
      const t = caso.generarY(aleatorio());
      const u = aleatorio();
      const altura = u * c * caso.fY(t);
      candidatos.push({ t, altura, acepta: altura <= caso.fX(t) });
    }
    if (candidatos.length > 6000) candidatos = candidatos.slice(-6000);
    dibujar();
  }

  cuerpo.append(
    crear("div", { clase: "fila-botones" }, [selector]),
    formula,
    controlFactor,
    crear("div", { clase: "fila-botones" }, [boton("1 candidato", () => tirar(1), "boton chico primario"), boton("+50", () => tirar(50)), boton("+2000", () => tirar(2000)), boton("Reiniciar", () => { candidatos = []; dibujar(); })]),
    crear("div", { clase: "widget-columnas" }, [crear("div", { clase: "lienzo-envoltura" }, [lienzo]), crear("div", {}, [metricas, crear("div", { clase: "lienzo-envoltura" }, [lienzoHist])])]),
    crear("div", { clase: "leyenda" }, [
      crear("span", { html: '<i style="background:var(--texto)"></i>f_X: la densidad que queremos' }),
      crear("span", { html: '<i style="background:var(--dato-0)"></i>c·f_Y: la curva que la cubre' }),
      crear("span", { html: '<i style="background:var(--exito)"></i>aceptado (quedó bajo f_X)' }),
      crear("span", { html: '<i style="background:var(--error)"></i>rechazado (entre f_X y c·f_Y)' }),
    ]),
  );

  function dibujar() {
    const caso = CASOS[clave];
    const c = caso.cOptimo * factor;
    escribirTex(formula, caso.tex, true);
    const [a, b] = caso.rango;
    const aceptados = candidatos.filter((d) => d.acepta);
    const tasa = candidatos.length ? aceptados.length / candidatos.length : 0;
    metricas.replaceChildren(
      crear("div", { clase: "metrica" }, [crear("small", { texto: "c usado" }), crear("strong", { texto: c.toFixed(3) })]),
      crear("div", { clase: "metrica" }, [crear("small", { texto: "aceptación teórica 1/c" }), crear("strong", { texto: factor < 1 ? "—" : `${(100 / c).toFixed(1)} %` })]),
      crear("div", { clase: `metrica${factor < 1 ? " error" : ""}` }, [crear("small", { texto: `aceptación medida (${candidatos.length})` }), crear("strong", { texto: candidatos.length ? `${(tasa * 100).toFixed(1)} %` : "—" })]),
    );
    if (factor < 1) metricas.append(crear("p", { clase: "chico error-texto", texto: "Con c menor que el máximo de f_X/f_Y la curva c·f_Y queda por debajo de f_X: la muestra sale deformada (le faltan valores donde f_X es alta)." }));

    {
      const { contexto, ancho, alto } = prepararLienzo(lienzo, 0.75);
      limpiar(contexto, ancho, alto);
      let maximo = 0;
      for (let i = 0; i <= 200; i += 1) {
        const t = a + ((b - a) * i) / 200;
        maximo = Math.max(maximo, c * caso.fY(t), caso.fX(t));
      }
      const plano = crearPlano(contexto, { x: 30, y: 10, ancho: ancho - 40, alto: alto - 30 }, { xmin: a, xmax: b, ymin: 0, ymax: maximo * 1.08 });
      dibujarEjes(plano, { marcasX: marcasEntre(a, b, 4), marcasY: marcasEntre(0, maximo, 3), etiquetaX: "t" });
      contexto.save();
      for (const d of candidatos.slice(-1500)) {
        contexto.fillStyle = colorDelTema(d.acepta ? "--exito" : "--error");
        contexto.globalAlpha = 0.6;
        contexto.fillRect(plano.aX(d.t) - 1.5, plano.aY(d.altura) - 1.5, 3, 3);
      }
      contexto.restore();
      dibujarFuncion(plano, (t) => c * caso.fY(t), { color: "--dato-0", grosor: 2 });
      dibujarFuncion(plano, caso.fX, { color: "--texto", grosor: 2.5 });
    }
    {
      const { contexto, ancho, alto } = prepararLienzo(lienzoHist, 0.55);
      limpiar(contexto, ancho, alto);
      const cajas = 25;
      const anchoCaja = (b - a) / cajas;
      const cuentas = new Array(cajas).fill(0);
      for (const d of aceptados) { const k = Math.floor((d.t - a) / anchoCaja); if (k >= 0 && k < cajas) cuentas[k] += 1; }
      const alturas = cuentas.map((n) => (aceptados.length ? n / (aceptados.length * anchoCaja) : 0));
      let maximo = Math.max(...alturas);
      for (let i = 0; i <= 100; i += 1) maximo = Math.max(maximo, caso.fX(a + ((b - a) * i) / 100));
      const plano = crearPlano(contexto, { x: 30, y: 8, ancho: ancho - 40, alto: alto - 26 }, { xmin: a, xmax: b, ymin: 0, ymax: maximo * 1.1 });
      dibujarEjes(plano, { marcasX: marcasEntre(a, b, 4), marcasY: marcasEntre(0, maximo, 2) });
      dibujarBarras(plano, alturas.map((h, i) => ({ x: a + (i + 0.5) * anchoCaja, alto: h, ancho: anchoCaja, color: "--exito", opacidad: 0.5 })));
      dibujarFuncion(plano, caso.fX, { color: "--texto", grosor: 2 });
    }
  }

  dibujar();
  alCambiarAspecto(contenedor, dibujar);
}
