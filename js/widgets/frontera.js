/**
 * Un mismo autovalor real λ, dos mundos: λᵗ (discreto, paso a paso) contra e^{λt} (continuo).
 * Arriba, la recta real con las dos zonas estables: |λ| < 1 (discreto) y λ < 0 (continuo).
 * Abajo, las dos curvas en el tiempo. Ataca el error del parcial: mirar el módulo en continuo.
 */
import { crearMarcoWidget, crear, boton, deslizador, prepararLienzo, alCambiarAspecto, colorDelTema } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarFuncion, dibujarTrazo, limpiar } from "../nucleo/graficos.js";

export function montar(contenedor) {
  let lambda = -2;
  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "Un mismo λ: discreto contra continuo" });
  const recta = crear("canvas", { "aria-label": "Zonas estables en la recta real" });
  const curvas = crear("canvas", { "aria-label": "λ elevado a t contra e a la λt" });
  const veredictos = crear("div", { clase: "grilla dos" });
  const control = deslizador({ etiqueta: "λ", min: -2.5, max: 1.5, paso: 0.05, valor: lambda, formato: (v) => v.toFixed(2), alCambiar: (v) => { lambda = v; dibujar(); } });

  cuerpo.append(
    control,
    crear("div", { clase: "fila-botones" }, [
      crear("span", { clase: "chico texto-2", texto: "Casos:" }),
      ...[[-2, "Trampa del parcial: λ = −2"], [0.5, "λ = 0.5"], [-0.5, "λ = −0.5"], [1.2, "λ = 1.2"]].map(([v, t]) => boton(t, () => { lambda = v; control.fijar(v); dibujar(); })),
    ]),
    crear("div", { clase: "lienzo-envoltura" }, [recta]),
    veredictos,
    crear("div", { clase: "lienzo-envoltura" }, [curvas]),
    crear("div", { clase: "leyenda" }, [crear("span", { html: '<i style="background:var(--dato-0)"></i>discreto: λᵗ (un punto por paso)' }), crear("span", { html: '<i style="background:var(--dato-1)"></i>continuo: e^{λt}' })]),
  );

  function dibujar() {
    const estableDiscreto = Math.abs(lambda) < 1;
    const estableContinuo = lambda < 0;
    veredictos.replaceChildren(
      crear("div", { clase: `veredicto ${estableDiscreto ? "ok" : "error"}` }, [crear("small", { texto: `Discreto: |λ| = ${Math.abs(lambda).toFixed(2)} ${estableDiscreto ? "<" : "≥"} 1` }), crear("strong", { texto: estableDiscreto ? "Se apaga (estable)" : Math.abs(lambda) === 1 ? "No crece ni se apaga" : `Explota${lambda < 0 ? ", cambiando de signo" : ""}` })]),
      crear("div", { clase: `veredicto ${estableContinuo ? "ok" : "error"}` }, [crear("small", { texto: `Continuo: λ = ${lambda.toFixed(2)} ${estableContinuo ? "<" : "≥"} 0` }), crear("strong", { texto: estableContinuo ? "Se apaga (estable)" : lambda === 0 ? "Se queda constante" : "Crece (inestable)" })]),
    );

    {
      const { contexto: c, ancho, alto } = prepararLienzo(recta, 0.2);
      limpiar(c, ancho, alto);
      const plano = crearPlano(c, { x: 14, y: 6, ancho: ancho - 28, alto: alto - 24 }, { xmin: -2.5, xmax: 1.5, ymin: 0, ymax: 1 });
      const banda = (desde, hasta, y0, y1, color) => {
        c.fillStyle = colorDelTema(color);
        c.globalAlpha = 0.22;
        c.fillRect(plano.aX(desde), plano.aY(y1), plano.aX(hasta) - plano.aX(desde), plano.aY(y0) - plano.aY(y1));
        c.globalAlpha = 1;
      };
      banda(-1, 1, 0.55, 0.95, "--dato-0");
      banda(-2.5, 0, 0.1, 0.5, "--dato-1");
      c.font = "11px Inter, system-ui, sans-serif";
      c.fillStyle = colorDelTema("--dato-0"); c.fillText("estable en discreto: −1 < λ < 1", plano.aX(-0.95), plano.aY(0.68));
      c.fillStyle = colorDelTema("--dato-1"); c.fillText("estable en continuo: λ < 0", plano.aX(-2.45), plano.aY(0.22));
      dibujarEjes(plano, { marcasX: [-2, -1, 0, 1] });
      c.strokeStyle = colorDelTema("--alerta"); c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(plano.aX(lambda), plano.y); c.lineTo(plano.aX(lambda), plano.y + plano.alto); c.stroke();
    }
    {
      const { contexto, ancho, alto } = prepararLienzo(curvas, 0.42);
      limpiar(contexto, ancho, alto);
      const plano = crearPlano(contexto, { x: 34, y: 8, ancho: ancho - 42, alto: alto - 28 }, { xmin: 0, xmax: 8, ymin: -3, ymax: 3 });
      dibujarEjes(plano, { marcasX: [0, 2, 4, 6, 8], marcasY: [-3, -1, 0, 1, 3], etiquetaX: "t", cruzarEnCero: true });
      dibujarFuncion(plano, (t) => Math.exp(lambda * t), { color: "--dato-1", grosor: 2.5 });
      const puntos = [];
      for (let t = 0; t <= 8; t += 1) puntos.push([t, Math.max(-50, Math.min(50, lambda ** t))]);
      dibujarTrazo(plano, puntos, { color: "--dato-0", grosor: 1.2, marcas: true, radio: 4 });
    }
  }

  dibujar();
  alCambiarAspecto(contenedor, dibujar);
}
