/**
 * Transformada inversa: cada U ~ U(0,1) se marca en el eje vertical de F_X, rebota en la curva y cae en X = F⁻¹(U).
 * El histograma de las X generadas se compara con la densidad f_X.
 */
import { crearMarcoWidget, crear, boton, segmentado, deslizador, escribirTex, prepararLienzo, alCambiarAspecto, colorDelTema, crearAleatorio, reducirMovimiento } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarFuncion, dibujarBarras, limpiar, marcasEntre } from "../nucleo/graficos.js";

const DISTRIBUCIONES = {
  exponencial: {
    texto: "Exponencial",
    parametro: { etiqueta: "λ · tasa (llegadas por unidad de tiempo; espera media 1/λ)", min: 0.5, max: 3, paso: 0.25, valor: 1 },
    rango: (l) => [0, 5 / l],
    F: (x, l) => (x < 0 ? 0 : 1 - Math.exp(-l * x)),
    f: (x, l) => (x < 0 ? 0 : l * Math.exp(-l * x)),
    inversa: (u, l) => -Math.log(1 - u) / l,
    tex: (l) => `F_X(x)=1-e^{-${l}x}\\ \\Rightarrow\\ X=-\\tfrac{1}{${l}}\\ln(1-U)`,
  },
  guia11: {
    texto: "Guía 1 · Ej. 11",
    parametro: null,
    rango: () => [1, 5],
    F: (x) => (x < 1 ? 0 : x > 5 ? 1 : 1.25 * (1 - 1 / x)),
    f: (x) => (x < 1 || x > 5 ? 0 : 1.25 / (x * x)),
    inversa: (u) => 5 / (5 - 4 * u),
    tex: () => "f_X(x)=\\tfrac54x^{-2}\\ \\Rightarrow\\ F_X(x)=\\tfrac54\\left(1-\\tfrac1x\\right)\\ \\Rightarrow\\ X=\\tfrac{5}{5-4U}",
  },
  triangular: {
    texto: "Triangular (Ej. 14)",
    parametro: { etiqueta: "a · medio ancho del triángulo", min: 0.5, max: 2, paso: 0.25, valor: 1 },
    rango: (a) => [-a, a],
    F: (x, a) => (x <= -a ? 0 : x >= a ? 1 : x < 0 ? (x + a) ** 2 / (2 * a * a) : 1 - (a - x) ** 2 / (2 * a * a)),
    f: (x, a) => (Math.abs(x) >= a ? 0 : (a - Math.abs(x)) / (a * a)),
    inversa: (u, a) => (u < 0.5 ? -a + a * Math.sqrt(2 * u) : a - a * Math.sqrt(2 * (1 - u))),
    tex: (a) => `X=\\begin{cases}-${a}+${a}\\sqrt{2U} & U<\\tfrac12\\\\ ${a}-${a}\\sqrt{2(1-U)} & U\\ge\\tfrac12\\end{cases}`,
  },
  pareto: {
    texto: "Pareto (x_m = 1)",
    parametro: { etiqueta: "α · peso de la cola (más chico = valores grandes más seguidos)", min: 1.5, max: 3, paso: 0.5, valor: 2 },
    rango: () => [1, 6],
    F: (x, a) => (x < 1 ? 0 : 1 - x ** -a),
    f: (x, a) => (x < 1 ? 0 : a * x ** (-a - 1)),
    inversa: (u, a) => (1 - u) ** (-1 / a),
    tex: (a) => `F_X(x)=1-x^{-${a}}\\ \\Rightarrow\\ X=(1-U)^{-1/${a}}`,
  },
};

export function montar(contenedor) {
  let clave = contenedor.dataset.distribucion || "exponencial";
  let parametro = DISTRIBUCIONES[clave].parametro?.valor ?? 1;
  let muestras = [];
  let ultimas = [];
  const aleatorio = crearAleatorio(7);

  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "De U(0,1) a cualquier distribución" });
  const formula = crear("div", { clase: "formula-widget" });
  const controlParametro = crear("div");
  const lienzoF = crear("canvas", { "aria-label": "Acumulada con los rebotes" });
  const lienzoHist = crear("canvas", { "aria-label": "Histograma contra densidad" });
  const contador = crear("span", { clase: "chico texto-2" });

  const selector = segmentado(Object.entries(DISTRIBUCIONES).map(([valor, d]) => ({ valor, texto: d.texto })), clave, (v) => {
    clave = v;
    parametro = DISTRIBUCIONES[clave].parametro?.valor ?? 1;
    pintarParametro();
    reiniciar();
  }, "Distribución");

  function pintarParametro() {
    const p = DISTRIBUCIONES[clave].parametro;
    controlParametro.replaceChildren(p ? deslizador({ ...p, valor: parametro, alCambiar: (v) => { parametro = v; reiniciar(); } }) : crear("span"));
  }
  function generar(cantidad) {
    const d = DISTRIBUCIONES[clave];
    ultimas = [];
    for (let i = 0; i < cantidad; i += 1) {
      const u = aleatorio();
      const x = d.inversa(u, parametro);
      muestras.push(x);
      ultimas.push([u, x]);
    }
    ultimas = ultimas.slice(-12);
    dibujar();
  }
  function reiniciar() { muestras = []; ultimas = []; dibujar(); }

  cuerpo.append(
    crear("div", { clase: "fila-botones" }, [selector]),
    controlParametro,
    formula,
    crear("div", { clase: "fila-botones" }, [
      boton("1 número", () => generar(1), "boton chico primario"),
      boton("+10", () => generar(10)),
      boton("+1000", () => generar(1000)),
      boton("Reiniciar", reiniciar),
      contador,
    ]),
    crear("div", { clase: "widget-columnas" }, [
      crear("div", {}, [crear("h5", { clase: "subtitulo-widget", texto: "1. U en el eje vertical, rebota en F_X" }), crear("div", { clase: "lienzo-envoltura" }, [lienzoF])]),
      crear("div", {}, [crear("h5", { clase: "subtitulo-widget", texto: "2. Las X caen con densidad f_X" }), crear("div", { clase: "lienzo-envoltura" }, [lienzoHist])]),
    ]),
  );

  function dibujar() {
    const d = DISTRIBUCIONES[clave];
    escribirTex(formula, d.tex(parametro), true);
    contador.textContent = `${muestras.length} números generados`;
    const [a, b] = d.rango(parametro);

    // Acumulada con flechas U → F → X.
    {
      const { contexto, ancho, alto } = prepararLienzo(lienzoF, 0.8);
      limpiar(contexto, ancho, alto);
      const plano = crearPlano(contexto, { x: 30, y: 10, ancho: ancho - 40, alto: alto - 30 }, { xmin: a, xmax: b, ymin: 0, ymax: 1 });
      dibujarEjes(plano, { marcasX: marcasEntre(a, b, 4), marcasY: [0, 0.5, 1], etiquetaX: "x", etiquetaY: "F_X(x)" });
      dibujarFuncion(plano, (x) => d.F(x, parametro), { color: "--dato-0", grosor: 2.5 });
      contexto.save();
      contexto.lineWidth = 1.2;
      ultimas.forEach(([u, x], i) => {
        contexto.globalAlpha = 0.3 + (0.7 * (i + 1)) / ultimas.length;
        contexto.strokeStyle = colorDelTema("--alerta");
        const px = plano.aX(Math.min(b, Math.max(a, x)));
        contexto.beginPath();
        contexto.moveTo(plano.aX(a), plano.aY(u));
        contexto.lineTo(px, plano.aY(u));
        contexto.lineTo(px, plano.aY(0));
        contexto.stroke();
        contexto.fillStyle = colorDelTema("--alerta");
        contexto.beginPath(); contexto.arc(plano.aX(a), plano.aY(u), 3, 0, Math.PI * 2); contexto.fill();
        contexto.fillStyle = colorDelTema("--dato-1");
        contexto.beginPath(); contexto.arc(px, plano.aY(0), 3.5, 0, Math.PI * 2); contexto.fill();
      });
      contexto.restore();
    }
    // Histograma normalizado contra la densidad.
    {
      const { contexto, ancho, alto } = prepararLienzo(lienzoHist, 0.8);
      limpiar(contexto, ancho, alto);
      const cajas = 30;
      const anchoCaja = (b - a) / cajas;
      const cuentas = new Array(cajas).fill(0);
      for (const x of muestras) {
        const k = Math.floor((x - a) / anchoCaja);
        if (k >= 0 && k < cajas) cuentas[k] += 1;
      }
      const alturas = cuentas.map((cuenta) => (muestras.length ? cuenta / (muestras.length * anchoCaja) : 0));
      let maximo = 0;
      for (let i = 0; i <= 200; i += 1) maximo = Math.max(maximo, d.f(a + ((b - a) * i) / 200 + 1e-9, parametro));
      maximo = Math.max(maximo, ...alturas) * 1.1;
      const plano = crearPlano(contexto, { x: 30, y: 10, ancho: ancho - 40, alto: alto - 30 }, { xmin: a, xmax: b, ymin: 0, ymax: maximo });
      dibujarEjes(plano, { marcasX: marcasEntre(a, b, 4), marcasY: marcasEntre(0, maximo, 3), etiquetaX: "x" });
      dibujarBarras(plano, alturas.map((h, i) => ({ x: a + (i + 0.5) * anchoCaja, alto: h, ancho: anchoCaja, color: "--dato-1", opacidad: 0.55 })));
      dibujarFuncion(plano, (x) => d.f(x, parametro), { color: "--texto", grosor: 2, desde: a + 1e-6 });
    }
  }

  pintarParametro();
  if (!reducirMovimiento()) generar(0);
  dibujar();
  alCambiarAspecto(contenedor, dibujar);
}
