/**
 * Mapa logístico x_t = r x_{t-1} (1 - x_{t-1}): diagrama de telaraña, serie temporal y diagrama de bifurcación.
 * Muestra el camino punto fijo → período 2 → 4 → … → caos al subir r (Teóricas 8 y 9).
 */
import { crearMarcoWidget, crear, deslizador, prepararLienzo, alCambiarAspecto, colorDelTema } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarFuncion, dibujarTrazo, limpiar, dibujarPunto } from "../nucleo/graficos.js";

export function montar(contenedor) {
  let r = 2.8;
  let x0 = 0.2;
  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "Mapa logístico" });
  const telarana = crear("canvas", { "aria-label": "Diagrama de telaraña" });
  const serie = crear("canvas", { "aria-label": "Serie temporal" });
  const bifurcacion = crear("canvas", { "aria-label": "Diagrama de bifurcación" });
  const estado = crear("div", { clase: "veredicto" });

  cuerpo.append(
    deslizador({ etiqueta: "r", min: 0.5, max: 4, paso: 0.01, valor: r, formato: (v) => v.toFixed(2), alCambiar: (v) => { r = v; dibujar(); } }),
    deslizador({ etiqueta: "x₀", min: 0.01, max: 0.99, paso: 0.01, valor: x0, formato: (v) => v.toFixed(2), alCambiar: (v) => { x0 = v; dibujar(); } }),
    estado,
    crear("div", { clase: "widget-columnas" }, [
      crear("div", {}, [crear("h5", { clase: "subtitulo-widget", texto: "Telaraña: x_t contra x_{t-1}" }), crear("div", { clase: "lienzo-envoltura cuadrado" }, [telarana])]),
      crear("div", {}, [crear("h5", { clase: "subtitulo-widget", texto: "Serie temporal" }), crear("div", { clase: "lienzo-envoltura" }, [serie]), crear("h5", { clase: "subtitulo-widget", texto: "Bifurcación: valores a largo plazo según r" }), crear("div", { clase: "lienzo-envoltura" }, [bifurcacion])]),
    ]),
  );

  const f = (x) => r * x * (1 - x);
  let fondoBifurcacion = null;

  function describir() {
    if (r < 1) return ["ok", "Se extingue: x* = 0 es estable (|f'(0)| = r < 1)."];
    if (r < 3) return ["ok", `Punto fijo estable x* = 1 − 1/r = ${(1 - 1 / r).toFixed(3)} (|f'(x*)| = |2 − r| < 1).`];
    if (r < 3.449) return ["neutro", "Período 2: el punto fijo perdió estabilidad en r = 3 (duplicación de período)."];
    if (r < 3.5699) return ["neutro", "Períodos 4, 8, 16…: la cascada de duplicaciones."];
    return ["error", "Caos (salvo ventanas periódicas): sensible a condiciones iniciales. Mové x₀ un poquito y la serie cambia por completo."];
  }

  function dibujar() {
    const [clase, texto] = describir();
    estado.className = `veredicto ${clase}`;
    estado.innerHTML = `<small>r = ${r.toFixed(2)}</small><strong>${texto}</strong>`;
    {
      const { contexto, ancho, alto } = prepararLienzo(telarana, 1);
      limpiar(contexto, ancho, alto);
      const plano = crearPlano(contexto, { x: 26, y: 8, ancho: ancho - 34, alto: alto - 30 }, { xmin: 0, xmax: 1, ymin: 0, ymax: 1 });
      dibujarEjes(plano, { marcasX: [0, 0.5, 1], marcasY: [0, 0.5, 1] });
      dibujarFuncion(plano, (x) => x, { color: "--borde-fuerte", grosor: 1 });
      dibujarFuncion(plano, f, { color: "--dato-0", grosor: 2 });
      const puntos = [[x0, 0]];
      let x = x0;
      for (let k = 0; k < 60; k += 1) { const y = f(x); puntos.push([x, y], [y, y]); x = y; }
      dibujarTrazo(plano, puntos, { color: "--alerta", grosor: 1 });
    }
    {
      const { contexto, ancho, alto } = prepararLienzo(serie, 0.42);
      limpiar(contexto, ancho, alto);
      const plano = crearPlano(contexto, { x: 26, y: 8, ancho: ancho - 34, alto: alto - 26 }, { xmin: 0, xmax: 50, ymin: 0, ymax: 1 });
      dibujarEjes(plano, { marcasX: [0, 25, 50], marcasY: [0, 0.5, 1], etiquetaX: "t" });
      const puntos = [];
      let x = x0;
      for (let t = 0; t <= 50; t += 1) { puntos.push([t, x]); x = f(x); }
      dibujarTrazo(plano, puntos, { color: "--dato-1", grosor: 1.2, marcas: true, radio: 2 });
    }
    {
      const { contexto, ancho, alto } = prepararLienzo(bifurcacion, 0.5);
      if (!fondoBifurcacion || fondoBifurcacion.ancho !== ancho || fondoBifurcacion.tema !== colorDelTema("--dato-2")) {
        limpiar(contexto, ancho, alto);
        const plano = crearPlano(contexto, { x: 26, y: 8, ancho: ancho - 34, alto: alto - 26 }, { xmin: 2.5, xmax: 4, ymin: 0, ymax: 1 });
        dibujarEjes(plano, { marcasX: [2.5, 3, 3.5, 4], marcasY: [0, 0.5, 1], etiquetaX: "r" });
        contexto.fillStyle = colorDelTema("--dato-2");
        contexto.globalAlpha = 0.35;
        for (let px = 0; px < plano.ancho; px += 1) {
          const rr = plano.deX(plano.x + px);
          let x = 0.5;
          for (let k = 0; k < 300; k += 1) x = rr * x * (1 - x);
          for (let k = 0; k < 120; k += 1) { x = rr * x * (1 - x); contexto.fillRect(plano.x + px, plano.aY(x), 1, 1); }
        }
        contexto.globalAlpha = 1;
        fondoBifurcacion = { ancho, tema: colorDelTema("--dato-2"), imagen: contexto.getImageData(0, 0, bifurcacion.width, bifurcacion.height), plano };
      } else {
        contexto.putImageData(fondoBifurcacion.imagen, 0, 0);
      }
      const { plano } = fondoBifurcacion;
      if (r >= 2.5) {
        contexto.save();
        contexto.strokeStyle = colorDelTema("--alerta");
        contexto.beginPath(); contexto.moveTo(plano.aX(r), plano.y); contexto.lineTo(plano.aX(r), plano.y + plano.alto); contexto.stroke();
        contexto.restore();
      }
    }
  }

  dibujar();
  alCambiarAspecto(contenedor, () => { fondoBifurcacion = null; dibujar(); });
}
