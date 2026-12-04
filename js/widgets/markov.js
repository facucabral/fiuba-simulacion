/**
 * Cadena de Markov de 2 estados (Teórica 5, p. 12): P = [[1-α, α], [β, 1-β]].
 * Muestra p(n) = p(0) Pⁿ paso a paso, el límite π = (β, α)/(α+β) y el autovalor 1-α-β que controla la convergencia.
 */
import { crearMarcoWidget, crear, deslizador, boton, escribirTex, prepararLienzo, alCambiarAspecto, reducirMovimiento } from "../nucleo/utilidades.js";
import { crearPlano, dibujarEjes, dibujarTrazo, dibujarPunto, limpiar, dibujarFuncion } from "../nucleo/graficos.js";

const PASOS = 30;

export function montar(contenedor) {
  let alfa = 0.3;
  let beta = 0.1;
  let p0 = 1;
  let n = 0;
  let animacion = null;

  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "Cadena de dos estados" });
  const grafo = crear("div", { clase: "grafo-markov" });
  const formula = crear("div", { clase: "formula-widget" });
  const metricas = crear("div", { clase: "metricas" });
  const aviso = crear("div", { clase: "veredicto" });
  const lienzo = crear("canvas", { "aria-label": "Evolución de la probabilidad del estado 0" });

  const controlAlfa = deslizador({ etiqueta: "α = P(0 → 1)", min: 0, max: 1, paso: 0.05, valor: alfa, formato: (v) => v.toFixed(2), alCambiar: (v) => { alfa = v; actualizar(); } });
  const controlBeta = deslizador({ etiqueta: "β = P(1 → 0)", min: 0, max: 1, paso: 0.05, valor: beta, formato: (v) => v.toFixed(2), alCambiar: (v) => { beta = v; actualizar(); } });
  const controlInicio = deslizador({ etiqueta: "p₀(0): arranca en 0 con prob.", min: 0, max: 1, paso: 0.05, valor: p0, formato: (v) => v.toFixed(2), alCambiar: (v) => { p0 = v; actualizar(); } });
  const controlPaso = deslizador({ etiqueta: "Paso n", min: 0, max: PASOS, paso: 1, valor: n, alCambiar: (v) => { n = v; actualizar(); } });

  const reproducir = boton("▶ Reproducir", () => {
    if (animacion) return detener();
    n = 0;
    reproducir.textContent = "■ Detener";
    const avanzar = () => {
      n += 1;
      controlPaso.fijar(n);
      actualizar();
      if (n >= PASOS) return detener();
      animacion = setTimeout(avanzar, reducirMovimiento() ? 0 : 220);
    };
    animacion = setTimeout(avanzar, 100);
  }, "boton chico primario");
  function detener() { clearTimeout(animacion); animacion = null; reproducir.textContent = "▶ Reproducir"; }

  const casos = crear("div", { clase: "fila-botones" }, [
    crear("span", { clase: "chico texto-2", texto: "Casos:" }),
    boton("Converge", () => fijar(0.3, 0.1)),
    boton("Converge oscilando (α+β>1)", () => fijar(0.8, 0.9)),
    boton("Periódica (α=β=1)", () => fijar(1, 1)),
    boton("Absorbente (β=0)", () => fijar(0.2, 0)),
    boton("Guía 3 · Ej. 4", () => fijar(0.05, 0.4)),
  ]);
  function fijar(a, b) { alfa = a; beta = b; controlAlfa.fijar(a); controlBeta.fijar(b); actualizar(); }

  cuerpo.append(
    crear("div", { clase: "widget-columnas" }, [
      crear("div", {}, [grafo, controlAlfa, controlBeta, controlInicio, crear("div", { clase: "fila-botones" }, [reproducir]), controlPaso]),
      crear("div", {}, [formula, metricas, aviso]),
    ]),
    casos,
    crear("div", { clase: "lienzo-envoltura" }, [lienzo]),
    crear("div", { clase: "leyenda" }, [crear("span", { html: '<i style="background:var(--dato-0)"></i>p₀(n): prob. de estar en 0' }), crear("span", { html: '<i style="background:var(--exito)"></i>π₀ = β/(α+β)' })]),
  );

  function distribucion(paso) {
    let p = [p0, 1 - p0];
    for (let k = 0; k < paso; k += 1) p = [p[0] * (1 - alfa) + p[1] * beta, p[0] * alfa + p[1] * (1 - beta)];
    return p;
  }

  function actualizar() {
    const p = distribucion(n);
    const suma = alfa + beta;
    const lambda2 = 1 - alfa - beta;
    grafo.innerHTML = `
      <svg viewBox="0 0 320 120" role="img" aria-label="Grafo de la cadena">
        <defs><marker id="punta-mk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>
        <g class="arista"><path d="M95 48 Q160 10 225 48" marker-end="url(#punta-mk)"/><text x="160" y="22">α = ${alfa.toFixed(2)}</text></g>
        <g class="arista"><path d="M225 72 Q160 110 95 72" marker-end="url(#punta-mk)"/><text x="160" y="112">β = ${beta.toFixed(2)}</text></g>
        <g class="arista"><path d="M58 42 C 20 0, 0 60, 46 60" marker-end="url(#punta-mk)"/><text x="6" y="18">${(1 - alfa).toFixed(2)}</text></g>
        <g class="arista"><path d="M262 42 C 300 0, 320 60, 274 60" marker-end="url(#punta-mk)"/><text x="276" y="18">${(1 - beta).toFixed(2)}</text></g>
        <circle class="nodo n0" cx="70" cy="60" r="${14 + 16 * p[0]}"/><text class="etiqueta-nodo" x="70" y="64">0</text>
        <circle class="nodo n1" cx="250" cy="60" r="${14 + 16 * p[1]}"/><text class="etiqueta-nodo" x="250" y="64">1</text>
      </svg>`;
    escribirTex(formula, `P=\\begin{bmatrix}${(1 - alfa).toFixed(2)} & ${alfa.toFixed(2)}\\\\ ${beta.toFixed(2)} & ${(1 - beta).toFixed(2)}\\end{bmatrix},\\quad \\mathbf{p}(${n}) = (${p[0].toFixed(3)},\\ ${p[1].toFixed(3)})`, true);
    const pi = suma > 0 ? [beta / suma, alfa / suma] : null;
    metricas.replaceChildren(
      crear("div", { clase: "metrica" }, [crear("small", { texto: "autovalores de P" }), crear("strong", { texto: `1 y ${lambda2.toFixed(2)}` })]),
      crear("div", { clase: "metrica" }, [crear("small", { texto: "π = (β, α)/(α+β)" }), crear("strong", { texto: pi ? `(${pi[0].toFixed(3)}, ${pi[1].toFixed(3)})` : "indefinido" })]),
    );
    if (Math.abs(lambda2) < 1 - 1e-9) {
      aviso.className = "veredicto ok";
      aviso.innerHTML = `<small>|1−α−β| = ${Math.abs(lambda2).toFixed(2)} &lt; 1</small><strong>Converge a π sin importar p(0)</strong><p class="chico">El término que sobra decae como (${lambda2.toFixed(2)})ⁿ${lambda2 < 0 ? ": como es negativo, se acerca oscilando." : "."}</p>`;
    } else if (alfa === 1 && beta === 1) {
      aviso.className = "veredicto error";
      aviso.innerHTML = `<small>1−α−β = −1</small><strong>No converge: salta 0 → 1 → 0 …</strong><p class="chico">π = (0.5, 0.5) resuelve π = πP, pero p(n) nunca llega ahí. Cadena periódica (período 2), no ergódica.</p>`;
    } else {
      aviso.className = "veredicto neutro";
      aviso.innerHTML = `<small>1−α−β = 1</small><strong>${alfa === 0 && beta === 0 ? "Se queda donde arrancó" : "Hay un estado absorbente"}</strong><p class="chico">${alfa === 0 && beta === 0 ? "P = I: nada se mueve; π depende de p(0)." : "Hay un autovalor 1 doble o un estado del que no se sale: el límite depende de la estructura, no de la fórmula de π."}</p>`;
    }
    dibujar(pi);
  }

  function dibujar(pi) {
    const { contexto, ancho, alto } = prepararLienzo(lienzo, 0.38);
    limpiar(contexto, ancho, alto);
    const plano = crearPlano(contexto, { x: 34, y: 10, ancho: ancho - 44, alto: alto - 32 }, { xmin: 0, xmax: PASOS, ymin: 0, ymax: 1 });
    dibujarEjes(plano, { marcasX: [0, 5, 10, 15, 20, 25, 30], marcasY: [0, 0.5, 1], etiquetaX: "n" });
    if (pi) dibujarFuncion(plano, () => pi[0], { color: "--exito", punteada: true, grosor: 1.5 });
    const puntos = [];
    for (let k = 0; k <= PASOS; k += 1) puntos.push([k, distribucion(k)[0]]);
    dibujarTrazo(plano, puntos, { color: "--dato-0", grosor: 1.5, marcas: true, radio: 2.5 });
    dibujarPunto(plano, n, distribucion(n)[0], { color: "--dato-0", radio: 6, relleno: false });
  }

  actualizar();
  alCambiarAspecto(contenedor, () => dibujar(alfa + beta > 0 ? [beta / (alfa + beta)] : null));
}
