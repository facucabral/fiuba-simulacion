/**
 * De la recta 0–1 a la acumulada en escalera, y de la escalera a la curva.
 * Modo "opciones": formas de pago con probabilidades editables; un número U rebota en la escalera F_k y elige una opción.
 * Modo "demora": el tiempo de cobro (0–15 s) partido en N tramos; con muchos tramos la escalera se vuelve la acumulada continua.
 */
import { crearMarcoWidget, crear, boton, segmentado, deslizador, prepararLienzo, alCambiarAspecto, colorDelTema, crearAleatorio } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarFuncion, limpiar } from "../nucleo/graficos.js";

const COLORES = ["--dato-0", "--dato-2", "--dato-1", "--dato-3", "--acento", "--exito"];
const PRESETS = {
  tres: { nombres: ["Efectivo", "Débito", "Transferencia"], probabilidades: [0.6, 0.25, 0.15] },
  caja: { nombres: ["Efectivo", "Transferencia"], probabilidades: [0.8, 0.2] },
  dado: { nombres: ["1", "2", "3", "4", "5", "6"], probabilidades: [1, 1, 1, 1, 1, 1].map((x) => x / 6) },
};
// Demora con media cercana a 4 s, recortada a 0–15 s.
const acumuladaDemora = (t) => (1 - Math.exp(-t / 4)) / (1 - Math.exp(-15 / 4));

export function montar(contenedor) {
  let modo = "opciones";
  let preset = "tres";
  let probabilidades = [...PRESETS.tres.probabilidades];
  let tramos = 3;
  let dardo = null;
  const aleatorio = crearAleatorio(5);

  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "La recta 0–1 se vuelve escalera" });
  const controles = crear("div");
  const lienzo = crear("canvas", { "aria-label": "Acumulada en escalera y dardo" });
  const resultado = crear("div", { clase: "veredicto" });

  cuerpo.append(
    segmentado([{ valor: "opciones", texto: "Elegir una opción" }, { valor: "demora", texto: "Elegir una demora" }], modo, (v) => { modo = v; dardo = null; pintarControles(); dibujar(); }, "Modo"),
    controles,
    crear("div", { clase: "fila-botones" }, [boton("Sacar un número U", () => { dardo = aleatorio(); dibujar(); }, "boton chico primario")]),
    crear("div", { clase: "lienzo-envoltura" }, [lienzo]),
    resultado,
  );

  function pintarControles() {
    if (modo === "opciones") {
      const nombres = PRESETS[preset].nombres;
      const entradas = probabilidades.map((p, i) => {
        const entrada = crear("input", { type: "number", min: 0, max: 1, step: 0.05, value: p.toFixed(2), "aria-label": `Probabilidad de ${nombres[i]}` });
        entrada.addEventListener("change", () => {
          probabilidades[i] = Math.max(0, Number(entrada.value) || 0);
          const ultima = probabilidades.length - 1;
          if (i !== ultima) probabilidades[ultima] = Math.max(0, 1 - probabilidades.slice(0, ultima).reduce((a, b) => a + b, 0));
          pintarControles(); dibujar();
        });
        return crear("label", { clase: "campo" }, [crear("span", { texto: nombres[i] }), entrada]);
      });
      controles.replaceChildren(
        crear("div", { clase: "fila-botones" }, [crear("span", { clase: "chico texto-2", texto: "Ejemplos:" }),
          ...Object.entries({ tres: "Tres formas de pago", caja: "Caja 80/20", dado: "Dado" }).map(([clave, texto]) => boton(texto, () => { preset = clave; probabilidades = [...PRESETS[clave].probabilidades]; dardo = null; pintarControles(); dibujar(); }))]),
        crear("div", { clase: "campos-lcg" }, entradas),
        crear("p", { clase: "chico texto-2", texto: "La última probabilidad se recalcula sola para que sumen 1." }),
      );
    } else {
      controles.replaceChildren(
        deslizador({ etiqueta: "Cantidad de tramos de tiempo", min: 2, max: 60, paso: 1, valor: tramos, alCambiar: (v) => { tramos = v; dibujar(); } }),
        crear("p", { clase: "chico texto-2", texto: "Cada tramo es un rango de segundos con su probabilidad. Subí los tramos y mirá qué pasa con la escalera." }),
      );
    }
  }

  function dibujar() {
    const { contexto: c, ancho, alto } = prepararLienzo(lienzo, 0.55);
    limpiar(c, ancho, alto);
    if (modo === "opciones") dibujarOpciones(c, ancho, alto);
    else dibujarDemora(c, ancho, alto);
  }

  function dibujarOpciones(c, ancho, alto) {
    const nombres = PRESETS[preset].nombres;
    const K = probabilidades.length;
    const acumuladas = probabilidades.reduce((lista, p) => [...lista, (lista.at(-1) || 0) + p], []);
    // Barra vertical 0–1 a la izquierda (la recta de siempre, parada) y escalera a la derecha.
    const plano = crearPlano(c, { x: 70, y: 10, ancho: ancho - 84, alto: alto - 40 }, { xmin: 0, xmax: K, ymin: 0, ymax: 1 });
    dibujarEjes(plano, { marcasY: [0, ...acumuladas.map((v) => Number(v.toFixed(2)))], etiquetaY: "F" });
    acumuladas.forEach((F, k) => {
      const anterior = k ? acumuladas[k - 1] : 0;
      c.fillStyle = colorDelTema(COLORES[k % COLORES.length]);
      c.globalAlpha = 0.85;
      c.fillRect(20, plano.aY(F), 22, plano.aY(anterior) - plano.aY(F));
      c.globalAlpha = 0.18;
      c.fillRect(plano.aX(k), plano.aY(F), plano.aX(k + 1) - plano.aX(k), plano.aY(0) - plano.aY(F));
      c.globalAlpha = 1;
      c.strokeStyle = colorDelTema(COLORES[k % COLORES.length]);
      c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(plano.aX(k), plano.aY(F)); c.lineTo(plano.aX(k + 1), plano.aY(F)); c.stroke();
      c.fillStyle = colorDelTema("--texto-2");
      c.font = "11px Inter, system-ui, sans-serif";
      c.textAlign = "center";
      c.fillText(nombres[k], plano.aX(k + 0.5), alto - 10);
    });
    let elegido = null;
    if (dardo !== null) {
      elegido = acumuladas.findIndex((F) => dardo <= F);
      c.strokeStyle = colorDelTema("--alerta");
      c.lineWidth = 1.5;
      c.setLineDash([4, 3]);
      c.beginPath(); c.moveTo(42, plano.aY(dardo)); c.lineTo(plano.aX(elegido + 0.5), plano.aY(dardo)); c.lineTo(plano.aX(elegido + 0.5), plano.aY(0)); c.stroke();
      c.setLineDash([]);
      c.fillStyle = colorDelTema("--alerta");
      c.beginPath(); c.arc(31, plano.aY(dardo), 5, 0, Math.PI * 2); c.fill();
    }
    resultado.className = "veredicto";
    resultado.innerHTML = dardo === null
      ? "<small>La barra de la izquierda es la recta 0–1 parada: cada color mide su probabilidad. Los escalones a la derecha son las probabilidades sumadas.</small><strong>Sacá un número U</strong>"
      : `<small>U = ${dardo.toFixed(3)} cae entre F = ${(elegido ? acumuladas[elegido - 1] : 0).toFixed(2)} y F = ${acumuladas[elegido].toFixed(2)}</small><strong>Resultado: ${nombres[elegido]}</strong>`;
  }

  function dibujarDemora(c, ancho, alto) {
    const bordes = Array.from({ length: tramos + 1 }, (_, i) => (15 * i) / tramos);
    const plano = crearPlano(c, { x: 40, y: 10, ancho: ancho - 52, alto: alto - 36 }, { xmin: 0, xmax: 15, ymin: 0, ymax: 1 });
    dibujarEjes(plano, { marcasX: [0, 5, 10, 15], marcasY: [0, 0.5, 1], etiquetaX: "segundos", etiquetaY: "F" });
    dibujarFuncion(plano, acumuladaDemora, { color: "--texto-3", grosor: 1, punteada: true });
    c.strokeStyle = colorDelTema("--dato-0");
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i < tramos; i += 1) {
      const F = acumuladaDemora(bordes[i + 1]);
      // Dentro del tramo el tiempo se reparte parejo: la acumulada sube en línea recta (escalón inclinado).
      c.moveTo(plano.aX(bordes[i]), plano.aY(acumuladaDemora(bordes[i])));
      c.lineTo(plano.aX(bordes[i + 1]), plano.aY(F));
    }
    c.stroke();
    if (tramos <= 15) {
      c.fillStyle = colorDelTema("--dato-0");
      bordes.forEach((b) => { c.beginPath(); c.arc(plano.aX(b), plano.aY(acumuladaDemora(b)), 3, 0, Math.PI * 2); c.fill(); });
    }
    let tiempo = null;
    if (dardo !== null) {
      const k = bordes.findIndex((b, i) => i > 0 && dardo <= acumuladaDemora(b)) - 1;
      const [F0, F1] = [acumuladaDemora(bordes[k]), acumuladaDemora(bordes[k + 1])];
      tiempo = bordes[k] + ((dardo - F0) / (F1 - F0)) * (bordes[k + 1] - bordes[k]);
      c.strokeStyle = colorDelTema("--alerta");
      c.lineWidth = 1.5;
      c.setLineDash([4, 3]);
      c.beginPath(); c.moveTo(plano.aX(0), plano.aY(dardo)); c.lineTo(plano.aX(tiempo), plano.aY(dardo)); c.lineTo(plano.aX(tiempo), plano.aY(0)); c.stroke();
      c.setLineDash([]);
    }
    resultado.className = "veredicto";
    resultado.innerHTML = `<small>${tramos} tramos de ${(15 / tramos).toFixed(2)} s. La línea punteada es la acumulada “real”.</small><strong>${tiempo === null ? (tramos > 25 ? "Con muchos tramos, la escalera ya es la curva" : "Tirá un dardo y subí los tramos") : `U = ${dardo.toFixed(3)} → tarda ${tiempo.toFixed(2)} s`}</strong>`;
  }

  pintarControles();
  dibujar();
  alCambiarAspecto(contenedor, dibujar);
}
