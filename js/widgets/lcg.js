/**
 * Generador congruencial lineal X_{n+1} = (a X_n + c) mod m como un reloj de m posiciones.
 * Muestra la secuencia, el período, las condiciones del Teorema A (Hull–Dobell) y los pares (U_n, U_{n+1}).
 */
import { crearMarcoWidget, crear, boton, prepararLienzo, alCambiarAspecto, colorDelTema, reducirMovimiento } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarPunto, limpiar } from "../nucleo/graficos.js";

const CASOS = [
  { nombre: "Teórica 2 (m=10, a=c=X₀=7)", m: 10, a: 7, c: 7, x0: 7 },
  { nombre: "Guía 1 · Ej. 1a", m: 10, a: 1, c: 7, x0: 7 },
  { nombre: "Teorema A cumplido (m=16, a=5, c=3)", m: 16, a: 5, c: 3, x0: 0 },
  { nombre: "Multiplicativo m=13, a=7", m: 13, a: 7, c: 0, x0: 1 },
  { nombre: "Guía 1 · Ej. 3 (m=150, a=3)", m: 150, a: 3, c: 0, x0: 5 },
  { nombre: "Mal elegido (m=64, a=8, c=1)", m: 64, a: 8, c: 1, x0: 1 },
];

const mcd = (x, y) => (y === 0 ? Math.abs(x) : mcd(y, x % y));
function factoresPrimos(n) {
  const primos = [];
  for (let p = 2; p * p <= n; p += 1) {
    if (n % p === 0) { primos.push(p); while (n % p === 0) n /= p; }
  }
  if (n > 1) primos.push(n);
  return primos;
}

/** Secuencia desde X₀ hasta que algún valor se repite; devuelve la secuencia, el inicio del ciclo y el período. */
export function recorrerLcg({ m, a, c, x0 }, limite = 4096) {
  const vistos = new Map();
  const secuencia = [];
  let x = x0;
  while (!vistos.has(x) && secuencia.length < limite) {
    vistos.set(x, secuencia.length);
    secuencia.push(x);
    x = (a * x + c) % m;
  }
  const inicioCiclo = vistos.has(x) ? vistos.get(x) : 0;
  return { secuencia, inicioCiclo, periodo: secuencia.length - inicioCiclo };
}

export function condicionesTeoremaA({ m, a, c }) {
  const primos = factoresPrimos(m);
  return [
    { texto: `c = ${c} y m = ${m} coprimos (mcd = ${mcd(c, m)})`, cumple: c !== 0 && mcd(c, m) === 1 },
    { texto: `a − 1 = ${a - 1} múltiplo de cada primo que divide a m (${primos.join(", ") || "—"})`, cumple: primos.every((p) => (a - 1) % p === 0) },
    { texto: m % 4 === 0 ? `m es múltiplo de 4 → a − 1 = ${a - 1} debe ser múltiplo de 4` : "m no es múltiplo de 4 → esta condición no aplica", cumple: m % 4 !== 0 || (a - 1) % 4 === 0 },
  ];
}

export function montar(contenedor) {
  let parametros = { ...CASOS[0] };
  let mostrados = 0;
  let animacion = null;

  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "Reloj del generador congruencial" });
  const entradas = {};
  const campos = crear("div", { clase: "campos-lcg" }, ["a", "c", "m", "x0"].map((clave) => {
    const entrada = crear("input", { type: "number", min: clave === "m" ? 2 : 0, step: 1, value: parametros[clave], "aria-label": clave });
    entrada.addEventListener("change", () => {
      parametros[clave] = Math.max(clave === "m" ? 2 : 0, Math.round(Number(entrada.value) || 0));
      if (parametros.m > 256) parametros.m = 256;
      parametros.a %= parametros.m; parametros.c %= parametros.m; parametros.x0 %= parametros.m;
      sincronizar();
      reiniciar();
    });
    entradas[clave] = entrada;
    return crear("label", { clase: "campo" }, [crear("span", { texto: clave === "x0" ? "X₀" : clave }), entrada]);
  }));
  const selector = crear("select", { "aria-label": "Ejemplo" }, CASOS.map((c, i) => crear("option", { value: i, texto: c.nombre })));
  selector.addEventListener("change", () => { parametros = { ...CASOS[Number(selector.value)] }; sincronizar(); reiniciar(); });
  const formula = crear("div", { clase: "formula-widget mono" });
  const reloj = crear("canvas", { "aria-label": "Reloj modular" });
  const pares = crear("canvas", { "aria-label": "Pares consecutivos" });
  const secuenciaTexto = crear("div", { clase: "secuencia-numeros" });
  const metricas = crear("div", { clase: "metricas" });
  const condiciones = crear("ul", { clase: "lista-condiciones" });
  const botonPaso = boton("Siguiente salto", () => { detener(); avanzar(); });
  const botonTodo = boton("▶ Recorrer", () => { if (animacion) return detener(); botonTodo.textContent = "■ Detener"; correr(); }, "boton chico primario");

  cuerpo.append(
    crear("div", { clase: "fila-botones" }, [selector]),
    campos,
    formula,
    crear("div", { clase: "widget-columnas" }, [
      crear("div", {}, [crear("div", { clase: "lienzo-envoltura cuadrado" }, [reloj]), crear("div", { clase: "fila-botones centrado" }, [botonPaso, botonTodo])]),
      crear("div", {}, [metricas, crear("h5", { clase: "subtitulo-widget", texto: "Teorema A (período completo m)" }), condiciones, crear("h5", { clase: "subtitulo-widget", texto: "Pares (Uₙ, Uₙ₊₁)" }), crear("div", { clase: "lienzo-envoltura cuadrado chico-lienzo" }, [pares])]),
    ]),
    secuenciaTexto,
  );

  function sincronizar() { for (const clave of Object.keys(entradas)) entradas[clave].value = parametros[clave]; }
  function detener() { clearTimeout(animacion); animacion = null; botonTodo.textContent = "▶ Recorrer"; }
  function reiniciar() { detener(); mostrados = 1; actualizar(); }
  function avanzar() {
    const { secuencia } = recorrerLcg(parametros);
    mostrados = Math.min(secuencia.length + 1, mostrados + 1);
    actualizar();
    return mostrados <= secuencia.length;
  }
  function correr() {
    const sigue = avanzar();
    if (!sigue) return detener();
    animacion = setTimeout(correr, reducirMovimiento() ? 0 : Math.max(40, 500 - parametros.m * 6));
  }

  function actualizar() {
    const { m, a, c, x0 } = parametros;
    const recorrido = recorrerLcg(parametros);
    formula.textContent = `X(n+1) = (${a}·X(n) + ${c}) mod ${m},   X₀ = ${x0}`;
    const visibles = recorrido.secuencia.slice(0, mostrados);
    const completo = mostrados > recorrido.secuencia.length;
    secuenciaTexto.innerHTML = visibles.map((x, i) => `<span class="${i >= recorrido.inicioCiclo ? "en-ciclo" : "previo"}">${x}</span>`).join(" → ") +
      (completo ? ` → <span class="repite">${recorrido.secuencia[recorrido.inicioCiclo]} (se repite)</span>` : " …");
    const condicionesA = c === 0 ? null : condicionesTeoremaA(parametros);
    metricas.replaceChildren(
      crear("div", { clase: `metrica${recorrido.periodo === m ? " exito" : ""}` }, [crear("small", { texto: "período" }), crear("strong", { texto: completo ? `${recorrido.periodo}` : "?" })]),
      crear("div", { clase: "metrica" }, [crear("small", { texto: "máximo posible" }), crear("strong", { texto: c === 0 ? `${m - 1}` : `${m}` })]),
    );
    condiciones.replaceChildren(...(condicionesA
      ? condicionesA.map((cond) => crear("li", { clase: cond.cumple ? "cumple" : "no-cumple", texto: `${cond.cumple ? "✓" : "✗"} ${cond.texto}` }))
      : [crear("li", { clase: "neutro", texto: `Multiplicativo (c = 0): nunca llega a ${m}, porque X = 0 es un punto fijo. Período máximo m − 1, y solo si m es primo y a es raíz primitiva.` })]));
    dibujarReloj(visibles, recorrido);
    dibujarPares(recorrido.secuencia);
  }

  function dibujarReloj(visibles, recorrido) {
    const { contexto, ancho, alto } = prepararLienzo(reloj, 1);
    limpiar(contexto, ancho, alto);
    const { m } = parametros;
    const centro = [ancho / 2, alto / 2];
    const radio = ancho * 0.4;
    const posicion = (x) => {
      const angulo = -Math.PI / 2 + (2 * Math.PI * x) / m;
      return [centro[0] + radio * Math.cos(angulo), centro[1] + radio * Math.sin(angulo)];
    };
    contexto.save();
    contexto.strokeStyle = colorDelTema("--borde-fuerte");
    contexto.beginPath(); contexto.arc(centro[0], centro[1], radio, 0, Math.PI * 2); contexto.stroke();
    const visitados = new Set(visibles);
    contexto.font = `${m > 40 ? 0 : 11}px Inter, system-ui, sans-serif`;
    contexto.textAlign = "center"; contexto.textBaseline = "middle";
    for (let x = 0; x < m; x += 1) {
      const [px, py] = posicion(x);
      contexto.fillStyle = visitados.has(x) ? colorDelTema("--dato-0") : colorDelTema("--borde-fuerte");
      contexto.beginPath(); contexto.arc(px, py, m > 64 ? 2 : 4, 0, Math.PI * 2); contexto.fill();
      if (m <= 40) {
        contexto.fillStyle = colorDelTema(visitados.has(x) ? "--texto" : "--texto-3");
        const [lx, ly] = [centro[0] + (radio + 16) * Math.cos(-Math.PI / 2 + (2 * Math.PI * x) / m), centro[1] + (radio + 16) * Math.sin(-Math.PI / 2 + (2 * Math.PI * x) / m)];
        contexto.fillText(String(x), lx, ly);
      }
    }
    contexto.strokeStyle = colorDelTema("--dato-1");
    contexto.lineWidth = 1.5;
    contexto.globalAlpha = 0.8;
    for (let i = 1; i < visibles.length; i += 1) {
      const [x1, y1] = posicion(visibles[i - 1]);
      const [x2, y2] = posicion(visibles[i]);
      contexto.beginPath(); contexto.moveTo(x1, y1); contexto.lineTo(x2, y2); contexto.stroke();
    }
    if (mostrados > recorrido.secuencia.length && visibles.length) {
      const [x1, y1] = posicion(visibles[visibles.length - 1]);
      const [x2, y2] = posicion(recorrido.secuencia[recorrido.inicioCiclo]);
      contexto.strokeStyle = colorDelTema("--alerta");
      contexto.setLineDash([4, 3]);
      contexto.beginPath(); contexto.moveTo(x1, y1); contexto.lineTo(x2, y2); contexto.stroke();
    }
    contexto.globalAlpha = 1;
    if (visibles.length) {
      const [px, py] = posicion(visibles[visibles.length - 1]);
      contexto.fillStyle = colorDelTema("--alerta");
      contexto.beginPath(); contexto.arc(px, py, 7, 0, Math.PI * 2); contexto.fill();
    }
    contexto.restore();
  }

  function dibujarPares(secuencia) {
    const { contexto, ancho, alto } = prepararLienzo(pares, 1);
    limpiar(contexto, ancho, alto);
    const plano = crearPlano(contexto, { x: 24, y: 8, ancho: ancho - 32, alto: alto - 30 }, { xmin: 0, xmax: 1, ymin: 0, ymax: 1 });
    dibujarEjes(plano, { marcasX: [0, 0.5, 1], marcasY: [0, 0.5, 1] });
    const { m } = parametros;
    for (let i = 0; i + 1 < secuencia.length; i += 1) dibujarPunto(plano, secuencia[i] / m, secuencia[i + 1] / m, { color: "--dato-2", radio: 2.5 });
  }

  reiniciar();
  alCambiarAspecto(contenedor, actualizar);
}
