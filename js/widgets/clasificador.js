/**
 * Clasificador de equilibrios de sistemas lineales 2×2 (o linealizados con la Jacobiana).
 * Matriz → autovalores → celda de la tabla de la cátedra → trayectorias en el plano de fases.
 * data-tipo="discreto" | "continuo" fija el modo inicial.
 */
import { crearMarcoWidget, crear, segmentado, escribirTex, prepararLienzo, alCambiarAspecto, colorDelTema } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarTrazo, dibujarPunto, limpiar, dibujarFlecha } from "../nucleo/graficos.js";
import { autovalores2x2, clasificar, modulo, pasoDiscreto, pasoContinuo, formatoComplejo } from "../nucleo/lineal.js";

const EJEMPLOS = {
  discreto: [
    { nombre: "Atractor", matriz: [[0.5, 0.2], [0.1, 0.6]] },
    { nombre: "Saddle", matriz: [[1.2, 0], [0, 0.5]] },
    { nombre: "Espiral estable", matriz: [[0.6, -0.5], [0.5, 0.6]] },
    { nombre: "Espiral inestable", matriz: [[0.9, -0.6], [0.6, 0.9]] },
    { nombre: "Centro (rotación)", matriz: [[0, -1], [1, 0]] },
    { nombre: "Fibonacci", matriz: [[1, 1], [1, 0]] },
  ],
  continuo: [
    { nombre: "Atractor", matriz: [[-1, 0.5], [0.2, -2]] },
    { nombre: "Saddle", matriz: [[1, 0], [0, -1]] },
    { nombre: "Espiral estable", matriz: [[-0.3, -1], [1, -0.3]] },
    { nombre: "Espiral inestable", matriz: [[0.2, -1], [1, 0.2]] },
    { nombre: "Centro (péndulo lineal)", matriz: [[0, 1], [-1, 0]] },
    { nombre: "Trampa del módulo", matriz: [[-2, 0], [0, -3]] },
  ],
};

const COLORES_TRAYECTORIA = ["--dato-0", "--dato-1", "--dato-2", "--dato-3", "--acento", "--exito"];

export function montar(contenedor) {
  let tipo = contenedor.dataset.tipo === "continuo" ? "continuo" : "discreto";
  let matriz = EJEMPLOS[tipo][0].matriz.map((fila) => [...fila]);
  let inicialesExtra = [];

  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "Clasificador de equilibrios" });

  // ── Controles ──
  const selectorTipo = segmentado(
    [{ valor: "discreto", texto: "Tiempo discreto" }, { valor: "continuo", texto: "Tiempo continuo" }],
    tipo,
    (valor) => { tipo = valor; pintarEjemplos(); actualizar(); },
    "Tipo de sistema",
  );
  const entradas = [[null, null], [null, null]];
  const grillaMatriz = crear("div", { clase: "matriz-entrada", role: "group", "aria-label": "Matriz A" });
  for (let i = 0; i < 2; i += 1) {
    for (let j = 0; j < 2; j += 1) {
      const entrada = crear("input", { type: "number", step: "0.1", value: matriz[i][j], "aria-label": `a${i + 1}${j + 1}` });
      entrada.addEventListener("input", () => {
        const valor = Number(entrada.value);
        if (Number.isFinite(valor)) { matriz[i][j] = valor; inicialesExtra = []; actualizar(); }
      });
      entradas[i][j] = entrada;
      grillaMatriz.append(entrada);
    }
  }
  const ecuacion = crear("div", { clase: "ecuacion-sistema" });
  const filaEjemplos = crear("div", { clase: "fila-botones" });

  function pintarEjemplos() {
    filaEjemplos.replaceChildren(crear("span", { clase: "chico texto-2", texto: "Ejemplos:" }), ...EJEMPLOS[tipo].map((ejemplo) =>
      crear("button", { type: "button", clase: "boton chico", texto: ejemplo.nombre, alclick: () => cargar(ejemplo.matriz) })));
  }
  function cargar(nueva) {
    matriz = nueva.map((fila) => [...fila]);
    entradas.forEach((fila, i) => fila.forEach((entrada, j) => { entrada.value = matriz[i][j]; }));
    inicialesExtra = [];
    actualizar();
  }

  // ── Salidas ──
  const lienzoFases = crear("canvas", { "aria-label": "Plano de fases con trayectorias" });
  const lienzoAutovalores = crear("canvas", { "aria-label": "Autovalores en el plano complejo" });
  const metricas = crear("div", { clase: "metricas" });
  const veredicto = crear("div", { clase: "veredicto" });
  const tabla = crear("div", { clase: "tabla-clasificacion" });

  cuerpo.append(
    crear("div", { clase: "fila-botones" }, [selectorTipo]),
    crear("div", { clase: "widget-columnas" }, [
      crear("div", {}, [
        crear("h5", { clase: "subtitulo-widget", texto: "Matriz del sistema (o Jacobiana en el equilibrio)" }),
        crear("div", { clase: "matriz-con-ecuacion" }, [crear("span", { clase: "corchete", texto: "A =" }), grillaMatriz]),
        ecuacion,
        filaEjemplos,
        metricas,
        veredicto,
      ]),
      crear("div", {}, [
        crear("div", { clase: "lienzo-envoltura cuadrado" }, [lienzoFases]),
        crear("p", { clase: "chico texto-2 centrado", texto: "Tocá el plano para largar una trayectoria desde ese punto." }),
      ]),
    ]),
    crear("h5", { clase: "subtitulo-widget", texto: "Dónde cae en la tabla de la cátedra" }),
    crear("div", { clase: "widget-columnas" }, [tabla, crear("div", { clase: "lienzo-envoltura cuadrado chico-lienzo" }, [lienzoAutovalores])]),
  );

  lienzoFases.addEventListener("click", (evento) => {
    const caja = lienzoFases.getBoundingClientRect();
    const px = evento.clientX - caja.left;
    const py = evento.clientY - caja.top;
    const lado = caja.width;
    const x = ((px / lado) * 2 - 1) * 1.2;
    const y = (1 - (py / lado) * 2) * 1.2;
    inicialesExtra.push([x, y]);
    if (inicialesExtra.length > 6) inicialesExtra.shift();
    dibujarFases();
  });

  function actualizar() {
    const datos = autovalores2x2(matriz);
    const resultado = clasificar(matriz, tipo);
    const [l1, l2] = datos.valores;
    escribirTex(ecuacion, tipo === "discreto"
      ? "\\mathbf{y}_t = A\\,\\mathbf{y}_{t-1} \\qquad (\\mathbf{y} = \\mathbf{x}-\\mathbf{x}^*)"
      : "\\dfrac{d\\mathbf{y}}{dt} = A\\,\\mathbf{y} \\qquad (\\mathbf{y} = \\mathbf{x}-\\mathbf{x}^*)", true);

    const medidaTexto = (v) => (tipo === "discreto" ? `|λ| = ${modulo(v).toFixed(3)}` : `Re(λ) = ${v.re.toFixed(3)}`);
    metricas.replaceChildren(
      crear("div", { clase: "metrica" }, [crear("small", { texto: "traza · determinante" }), crear("strong", { texto: `${datos.traza.toFixed(2)} · ${datos.determinante.toFixed(2)}` })]),
      crear("div", { clase: "metrica" }, [crear("small", { texto: `λ₁ (${medidaTexto(l1)})` }), crear("strong", { texto: formatoComplejo(l1, 3) })]),
      crear("div", { clase: "metrica" }, [crear("small", { texto: `λ₂ (${medidaTexto(l2)})` }), crear("strong", { texto: formatoComplejo(l2, 3) })]),
    );
    const claseColumna = { estable: "ok", inestable: "error", lyapunov: "neutro" }[resultado.columna];
    veredicto.className = `veredicto ${claseColumna}`;
    veredicto.innerHTML = `<small>Se mira ${resultado.criterio}</small><strong>${resultado.nombre}</strong>`;
    if (tipo === "continuo" && datos.valores.some((v) => modulo(v) > 1) && resultado.columna === "estable") {
      const grandes = datos.valores.filter((v) => modulo(v) > 1).map((v) => modulo(v).toFixed(2));
      veredicto.innerHTML += `<p class="chico">Ojo: hay un autovalor con módulo ${grandes[0]} (mayor que 1) y aun así es <strong>estable</strong>, porque en continuo manda el signo de la parte real. Es el error que la cátedra vio en el parcial.</p>`;
    }
    pintarTabla(resultado);
    dibujarFases();
    dibujarAutovalores(datos);
  }

  function pintarTabla(resultado) {
    const umbral = tipo === "discreto" ? ["|λ| < 1", "|λ| = 1", "|λ| > 1"] : ["Re(λ) < 0", "Re(λ) = 0", "Re(λ) > 0"];
    const celdas = [
      ["estable", "Estable", umbral[0], [["estable", "Punto estable"], ["espiral-estable", "Espiral estable"]]],
      ["lyapunov", "Lyapunov estable", umbral[1], [["neutral", "Punto neutral"], ["centro", "Centro"]]],
      ["inestable", "Inestable", umbral[2], [["saddle", "Saddle"], ["inestable", "Punto inestable"], ["espiral-inestable", "Espiral inestable"]]],
    ];
    tabla.replaceChildren(...celdas.map(([columna, titulo, condicion, casos]) =>
      crear("div", { clase: `columna-tabla ${columna}${resultado.columna === columna ? " activa" : ""}` }, [
        crear("strong", { texto: titulo }),
        crear("small", { texto: condicion }),
        ...casos.map(([clave, nombre]) => crear("span", { clase: `caso${resultado.clave === clave ? " activo" : ""}`, texto: nombre })),
      ])));
  }

  function trayectoria(inicio) {
    const puntos = [inicio];
    let actual = inicio;
    const pasos = tipo === "discreto" ? 40 : 400;
    for (let k = 0; k < pasos; k += 1) {
      actual = tipo === "discreto" ? pasoDiscreto(matriz, actual) : pasoContinuo(matriz, actual, 0.03);
      if (!Number.isFinite(actual[0]) || Math.hypot(...actual) > 20) break;
      puntos.push(actual);
    }
    return puntos;
  }

  function dibujarFases() {
    const { contexto, ancho, alto } = prepararLienzo(lienzoFases, 1);
    limpiar(contexto, ancho, alto);
    const plano = crearPlano(contexto, { x: 0, y: 0, ancho, alto }, { xmin: -1.2, xmax: 1.2, ymin: -1.2, ymax: 1.2 });
    dibujarEjes(plano, { cruzarEnCero: true, etiquetaX: "y₁", etiquetaY: "y₂" });
    // Campo de direcciones suave (solo en continuo, donde tiene sentido "flujo").
    if (tipo === "continuo") {
      for (let gx = -1; gx <= 1.001; gx += 0.25) {
        for (let gy = -1; gy <= 1.001; gy += 0.25) {
          const [dx, dy] = pasoDiscreto(matriz, [gx, gy]);
          const largo = Math.hypot(dx, dy) || 1;
          dibujarFlecha(plano, gx, gy, gx + (dx / largo) * 0.09, gy + (dy / largo) * 0.09, { color: "--borde-fuerte", punta: 4 });
        }
      }
    }
    const iniciales = [[1, 0.2], [-0.8, 0.7], [0.3, -1], [-0.6, -0.5], ...inicialesExtra];
    iniciales.forEach((inicio, i) => {
      const puntos = trayectoria(inicio);
      dibujarTrazo(plano, puntos, { color: COLORES_TRAYECTORIA[i % COLORES_TRAYECTORIA.length], grosor: tipo === "discreto" ? 1 : 2, marcas: tipo === "discreto", radio: 2.5 });
      dibujarPunto(plano, inicio[0], inicio[1], { color: COLORES_TRAYECTORIA[i % COLORES_TRAYECTORIA.length], radio: 4, relleno: false });
    });
    dibujarPunto(plano, 0, 0, { color: "--texto", radio: 4, etiqueta: "x*" });
  }

  function dibujarAutovalores(datos) {
    const { contexto, ancho, alto } = prepararLienzo(lienzoAutovalores, 1);
    limpiar(contexto, ancho, alto);
    const extremo = Math.max(1.6, ...datos.valores.map((v) => Math.max(Math.abs(v.re), Math.abs(v.im)) * 1.2));
    const plano = crearPlano(contexto, { x: 8, y: 8, ancho: ancho - 16, alto: alto - 16 }, { xmin: -extremo, xmax: extremo, ymin: -extremo, ymax: extremo });
    contexto.save();
    contexto.fillStyle = colorDelTema("--exito");
    contexto.globalAlpha = 0.12;
    if (tipo === "discreto") {
      contexto.beginPath();
      contexto.arc(plano.aX(0), plano.aY(0), plano.aX(1) - plano.aX(0), 0, Math.PI * 2);
      contexto.fill();
    } else {
      contexto.fillRect(plano.x, plano.y, plano.aX(0) - plano.x, plano.alto);
    }
    contexto.restore();
    dibujarEjes(plano, { cruzarEnCero: true, etiquetaX: "Re", etiquetaY: "Im" });
    if (tipo === "discreto") {
      contexto.save();
      contexto.strokeStyle = colorDelTema("--exito");
      contexto.setLineDash([4, 4]);
      contexto.beginPath();
      contexto.arc(plano.aX(0), plano.aY(0), plano.aX(1) - plano.aX(0), 0, Math.PI * 2);
      contexto.stroke();
      contexto.restore();
    }
    datos.valores.forEach((v, i) => dibujarPunto(plano, v.re, v.im, { color: i ? "--dato-1" : "--dato-0", radio: 5, etiqueta: `λ${i + 1}` }));
    contexto.save();
    contexto.font = "11px Inter, system-ui, sans-serif";
    contexto.fillStyle = colorDelTema("--texto-3");
    contexto.fillText(tipo === "discreto" ? "verde: |λ| < 1 (estable)" : "verde: Re(λ) < 0 (estable)", 12, alto - 12);
    contexto.restore();
  }

  // ── Modo práctica: matriz al azar, el lector elige la clase antes de ver la respuesta ──
  const practica = crear("div", { clase: "practica-clasificador" });
  const OPCIONES = [["estable", "Punto estable"], ["inestable", "Punto inestable"], ["saddle", "Saddle"], ["espiral-estable", "Espiral estable"], ["espiral-inestable", "Espiral inestable"], ["centro", "Centro / neutral"]];
  const valorAzar = () => Math.round((Math.random() * 4 - 2) * 2) / 2 / (tipo === "discreto" ? 1.6 : 1);
  function nuevaPregunta() {
    let candidata;
    do { candidata = [[valorAzar(), valorAzar()], [valorAzar(), valorAzar()]]; } while (["neutral", "centro"].includes(clasificar(candidata, tipo).clave) && Math.random() < 0.8);
    candidata = candidata.map((fila) => fila.map((v) => Number(v.toFixed(2))));
    const correcta = clasificar(candidata, tipo).clave;
    const tex = `A=\\begin{bmatrix}${candidata[0][0]} & ${candidata[0][1]}\\\\ ${candidata[1][0]} & ${candidata[1][1]}\\end{bmatrix}`;
    const enunciado = crear("div", { clase: "formula-widget" });
    escribirTex(enunciado, tex, true);
    const respuesta = crear("div");
    const botones = OPCIONES.map(([clave, nombre]) => crear("button", { type: "button", clase: "boton chico", texto: nombre, alclick: () => {
      const acierto = clave === correcta || (clave === "centro" && correcta === "neutral");
      respuesta.className = `veredicto ${acierto ? "ok" : "error"}`;
      respuesta.innerHTML = `<strong>${acierto ? "¡Bien!" : `No: es ${clasificar(candidata, tipo).nombre.toLowerCase()}`}</strong><small>Cargué la matriz arriba para que veas autovalores y trayectorias.</small>`;
      cargar(candidata);
    } }));
    practica.replaceChildren(
      crear("p", { clase: "chico texto-2", html: `Sistema <strong>${tipo}</strong>. ¿Qué tipo de equilibrio tiene? Hacelo a mano y elegí.` }),
      enunciado, crear("div", { clase: "fila-botones" }, botones), respuesta,
    );
  }
  cuerpo.append(
    crear("h5", { clase: "subtitulo-widget", texto: "Practicá: clasificá antes de ver" }),
    crear("div", { clase: "fila-botones" }, [crear("button", { type: "button", clase: "boton chico primario", texto: "Nueva matriz al azar", alclick: nuevaPregunta })]),
    practica,
  );

  pintarEjemplos();
  actualizar();
  alCambiarAspecto(contenedor, () => { dibujarFases(); dibujarAutovalores(autovalores2x2(matriz)); });
}
