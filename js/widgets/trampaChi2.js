/**
 * "¿Por qué pasar χ² no alcanza?": las mismas 200 uniformes en tres órdenes distintos.
 * El histograma por bandejas (lo que mira χ²) es idéntico; el gráfico de pares (U_n, U_{n+1}) delata el orden.
 */
import { crearMarcoWidget, crear, segmentado, prepararLienzo, alCambiarAspecto, crearAleatorio } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarBarras, dibujarPunto, limpiar } from "../nucleo/graficos.js";
import { estadisticoChi2 } from "../nucleo/estadistica.js";

const N = 200;
const BANDEJAS = 10;

function secuencias() {
  const aleatorio = crearAleatorio(42);
  const buena = Array.from({ length: N }, () => aleatorio());
  const ordenada = [...buena].sort((a, b) => a - b);
  // Guía 1, Ej. 1 escalado: sumar 0.7 y quedarse con la parte decimal (más un poco de ruido para que no sean 10 valores).
  const sumando = buena.map((_, i) => ((buena[0] + 0.7 * i + 0.013 * Math.floor(i / 10)) % 1));
  return { buena, ordenada, sumando };
}

export function montar(contenedor) {
  const datos = secuencias();
  let elegida = "buena";
  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "Los mismos números, otro orden" });
  const histograma = crear("canvas", { "aria-label": "Histograma por bandejas" });
  const pares = crear("canvas", { "aria-label": "Pares consecutivos" });
  const primeros = crear("p", { clase: "mono chico texto-2" });
  const veredicto = crear("div", { clase: "veredicto" });

  cuerpo.append(
    segmentado([
      { valor: "buena", texto: "Generador bueno" },
      { valor: "ordenada", texto: "Los mismos, ordenados" },
      { valor: "sumando", texto: "Sumar 0.7 (Guía 1, Ej. 1)" },
    ], elegida, (v) => { elegida = v; dibujar(); }, "Secuencia"),
    primeros,
    crear("div", { clase: "widget-columnas" }, [
      crear("div", {}, [crear("h5", { clase: "subtitulo-widget", texto: "Lo que mira χ²: cuántos caen en cada bandeja" }), crear("div", { clase: "lienzo-envoltura" }, [histograma])]),
      crear("div", {}, [crear("h5", { clase: "subtitulo-widget", texto: "Lo que mira el test serial: pares (Uₙ, Uₙ₊₁)" }), crear("div", { clase: "lienzo-envoltura cuadrado chico-lienzo" }, [pares])]),
    ]),
    veredicto,
  );

  function dibujar() {
    const serie = datos[elegida];
    primeros.textContent = `Primeros: ${serie.slice(0, 8).map((u) => u.toFixed(2)).join(", ")} …`;
    const cuentas = new Array(BANDEJAS).fill(0);
    for (const u of serie) cuentas[Math.min(BANDEJAS - 1, Math.floor(u * BANDEJAS))] += 1;
    const { d2 } = estadisticoChi2(cuentas, cuentas.map(() => 1 / BANDEJAS));
    const pasa = d2 < 16.919;
    veredicto.className = `veredicto ${elegida === "buena" ? "ok" : "neutro"}`;
    veredicto.innerHTML = `<small>χ² con 10 bandejas: D² = ${d2.toFixed(2)} (umbral 16.92 al 5 %)</small><strong>${pasa ? "χ² dice: parece uniforme" : "χ² rechaza"}${elegida === "buena" ? " · y los pares se ven desordenados ✓" : " · pero los pares muestran un patrón clarísimo ✗"}</strong>`;

    {
      const { contexto, ancho, alto } = prepararLienzo(histograma, 0.62);
      limpiar(contexto, ancho, alto);
      const plano = crearPlano(contexto, { x: 28, y: 8, ancho: ancho - 36, alto: alto - 28 }, { xmin: 0, xmax: 1, ymin: 0, ymax: 40 });
      dibujarEjes(plano, { marcasX: [0, 0.5, 1], marcasY: [0, 20, 40] });
      dibujarBarras(plano, cuentas.map((cuenta, i) => ({ x: (i + 0.5) / BANDEJAS, alto: cuenta, ancho: 1 / BANDEJAS, color: "--dato-0", opacidad: 0.6 })));
    }
    {
      const { contexto, ancho, alto } = prepararLienzo(pares, 1);
      limpiar(contexto, ancho, alto);
      const plano = crearPlano(contexto, { x: 24, y: 8, ancho: ancho - 32, alto: alto - 30 }, { xmin: 0, xmax: 1, ymin: 0, ymax: 1 });
      dibujarEjes(plano, { marcasX: [0, 0.5, 1], marcasY: [0, 0.5, 1] });
      for (let i = 0; i + 1 < serie.length; i += 1) dibujarPunto(plano, serie[i], serie[i + 1], { color: "--dato-2", radio: 2.2 });
    }
  }

  dibujar();
  alCambiarAspecto(contenedor, dibujar);
}
