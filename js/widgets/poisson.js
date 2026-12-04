/**
 * Proceso de Poisson: llegadas con interarribos exponenciales de dos flujos (λ₁ y λ₂).
 * Muestra la línea de tiempo, el conteo en [0, T] repetido muchas veces contra la pmf de Poisson(λT),
 * la unión (λ₁+λ₂) y la probabilidad de que la primera llegada sea del flujo 1: λ₁/(λ₁+λ₂).
 */
import { crearMarcoWidget, crear, boton, deslizador, prepararLienzo, alCambiarAspecto, colorDelTema, crearAleatorio } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarBarras, dibujarTrazo, limpiar, marcasEntre } from "../nucleo/graficos.js";
import { pmfPoisson } from "../nucleo/estadistica.js";

export function montar(contenedor) {
  let lambda1 = 1;
  let lambda2 = 0;
  let T = 5;
  let realizacion = [];
  let conteos = [];
  let primerosDel1 = 0;
  let conAlguna = 0;
  const aleatorio = crearAleatorio(3);

  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "Llegadas de Poisson" });
  const lineaTiempo = crear("canvas", { "aria-label": "Línea de tiempo de llegadas" });
  const lienzoConteo = crear("canvas", { "aria-label": "Histograma de conteos contra la pmf" });
  const metricas = crear("div", { clase: "metricas" });
  const controles = [
    deslizador({ etiqueta: "λ₁ · puerta principal (azul): clientes por minuto, en promedio", min: 0.2, max: 4, paso: 0.2, valor: lambda1, formato: (v) => v.toFixed(1), alCambiar: (v) => { lambda1 = v; reiniciar(); } }),
    deslizador({ etiqueta: "λ₂ · segunda puerta (violeta): clientes por minuto · 0 = cerrada", min: 0, max: 4, paso: 0.2, valor: lambda2, formato: (v) => v.toFixed(1), alCambiar: (v) => { lambda2 = v; reiniciar(); } }),
    deslizador({ etiqueta: "Minutos que miramos la puerta (T)", min: 1, max: 12, paso: 1, valor: T, alCambiar: (v) => { T = v; reiniciar(); } }),
  ];

  function llegadas(lambda, hasta) {
    const tiempos = [];
    if (lambda <= 0) return tiempos;
    let t = -Math.log(1 - aleatorio()) / lambda;
    while (t < hasta) { tiempos.push(t); t += -Math.log(1 - aleatorio()) / lambda; }
    return tiempos;
  }
  function simular(veces) {
    for (let i = 0; i < veces; i += 1) {
      const flujo1 = llegadas(lambda1, T);
      const flujo2 = llegadas(lambda2, T);
      realizacion = [...flujo1.map((t) => ({ t, flujo: 1 })), ...flujo2.map((t) => ({ t, flujo: 2 }))].sort((a, b) => a.t - b.t);
      conteos.push(realizacion.length);
      // Para estimar P(primera llegada es del flujo 1) se usa la primera llegada global (si la hubo en [0,T]).
      if (realizacion.length) conAlguna += 1;
      if (realizacion.length && realizacion[0].flujo === 1) primerosDel1 += 1;
    }
    dibujar();
  }
  function reiniciar() { realizacion = []; conteos = []; primerosDel1 = 0; conAlguna = 0; simular(1); }

  cuerpo.append(
    crear("div", { clase: "widget-columnas" }, [crear("div", {}, controles), metricas]),
    crear("div", { clase: "fila-botones" }, [boton("Mirar otros T minutos", () => simular(1), "boton chico primario"), boton("+500 veces (para el histograma)", () => simular(500)), boton("Reiniciar", reiniciar)]),
    crear("h5", { clase: "subtitulo-widget", texto: "Una observación de T minutos: cada punto es un cliente que entra" }),
    crear("div", { clase: "lienzo-envoltura" }, [lineaTiempo]),
    crear("h5", { clase: "subtitulo-widget", texto: "¿Cuántos clientes entraron en T minutos? Repetido muchas veces" }),
    crear("div", { clase: "lienzo-envoltura" }, [lienzoConteo]),
    crear("div", { clase: "leyenda" }, [crear("span", { html: '<i style="background:var(--dato-0)"></i>proporción de observaciones (simulado)' }), crear("span", { html: '<i style="background:var(--texto)"></i>fórmula de Poisson con media (λ₁+λ₂)·T' })]),
  );

  function dibujar() {
    const lambda = lambda1 + lambda2;
    const media = lambda * T;
    const promedio = conteos.length ? conteos.reduce((a, b) => a + b, 0) / conteos.length : 0;
    metricas.replaceChildren(
      crear("div", { clase: "metrica" }, [crear("small", { texto: "ritmo total λ₁+λ₂ (clientes/min)" }), crear("strong", { texto: lambda.toFixed(1) })]),
      crear("div", { clase: "metrica" }, [crear("small", { texto: "esperados en T min: λ·T" }), crear("strong", { texto: media.toFixed(1) })]),
      crear("div", { clase: "metrica" }, [crear("small", { texto: `promedio simulado (${conteos.length} obs.)` }), crear("strong", { texto: promedio.toFixed(2) })]),
      crear("div", { clase: "metrica" }, [crear("small", { texto: "minutos entre clientes, promedio: 1/λ" }), crear("strong", { texto: (1 / lambda).toFixed(2) })]),
    );
    if (lambda2 > 0 && conteos.length > 20) {
      metricas.append(crear("div", { clase: "metrica" }, [crear("small", { texto: "P(el primero entra por la principal): λ₁/(λ₁+λ₂) vs simulado" }), crear("strong", { texto: `${(lambda1 / lambda).toFixed(2)} vs ${(primerosDel1 / Math.max(1, conAlguna)).toFixed(2)}` })]));
    }

    {
      const { contexto, ancho, alto } = prepararLienzo(lineaTiempo, 0.16);
      limpiar(contexto, ancho, alto);
      const plano = crearPlano(contexto, { x: 14, y: 6, ancho: ancho - 28, alto: alto - 24 }, { xmin: 0, xmax: T, ymin: 0, ymax: 1 });
      dibujarEjes(plano, { marcasX: marcasEntre(0, T, Math.min(T, 8)) });
      contexto.save();
      realizacion.forEach((llegada, i) => {
        const px = plano.aX(llegada.t);
        contexto.fillStyle = colorDelTema(llegada.flujo === 1 ? "--dato-0" : "--dato-1");
        contexto.beginPath(); contexto.arc(px, plano.aY(0.45), 6, 0, Math.PI * 2); contexto.fill();
        if (i > 0) {
          contexto.strokeStyle = colorDelTema("--borde-fuerte");
          contexto.beginPath(); contexto.moveTo(plano.aX(realizacion[i - 1].t), plano.aY(0.85)); contexto.lineTo(px, plano.aY(0.85)); contexto.stroke();
        }
      });
      contexto.fillStyle = colorDelTema("--texto-3");
      contexto.font = "11px Inter, system-ui, sans-serif";
      contexto.fillText(`N(T) = ${realizacion.length}`, plano.x + plano.ancho - 70, plano.aY(0.95));
      contexto.restore();
    }
    {
      const { contexto, ancho, alto } = prepararLienzo(lienzoConteo, 0.38);
      limpiar(contexto, ancho, alto);
      const kMax = Math.max(8, Math.ceil(media + 4 * Math.sqrt(media)));
      const frecuencias = new Array(kMax + 1).fill(0);
      for (const n of conteos) if (n <= kMax) frecuencias[n] += 1;
      const teorica = frecuencias.map((_, k) => pmfPoisson(k, media));
      const relativas = frecuencias.map((f) => (conteos.length ? f / conteos.length : 0));
      const maximo = Math.max(...teorica, ...relativas) * 1.15;
      const plano = crearPlano(contexto, { x: 34, y: 8, ancho: ancho - 44, alto: alto - 28 }, { xmin: -0.6, xmax: kMax + 0.6, ymin: 0, ymax: maximo });
      dibujarEjes(plano, { marcasX: marcasEntre(0, kMax, 8), marcasY: marcasEntre(0, maximo, 3), etiquetaX: "clientes en T min" });
      dibujarBarras(plano, relativas.map((h, k) => ({ x: k, alto: h, ancho: 0.7, color: "--dato-0", opacidad: 0.6 })));
      dibujarTrazo(plano, teorica.map((p, k) => [k, p]), { color: "--texto", grosor: 1.5, marcas: true, radio: 3 });
    }
  }

  reiniciar();
  alCambiarAspecto(contenedor, dibujar);
}
