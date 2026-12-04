/**
 * Resolución paso a paso que se escribe sola.
 * Uso:
 *   <div data-widget="secuencia" data-titulo="Guía 1, ejercicio 1" data-guion="lcg" data-a="1" data-c="7" data-m="10" data-x0="7">
 *     <div class="paso-visual" data-titulo="El generador">…</div>
 *     …
 *   </div>
 * - Los pasos viven en una caja de alto fijo (el del gráfico, o ~40 % de la pantalla): cada paso nuevo aparece abajo,
 *   la caja se desplaza sola hasta él y los anteriores se difuminan arriba (se puede volver con scroll o tocándolos).
 *   Los que faltan no ocupan lugar, así los botones quedan siempre debajo del paso actual.
 * - Arranca sola cuando la secuencia entra en pantalla y avanza con un tiempo proporcional al texto.
 *   Cualquier toque la pausa; ▶ la retoma.
 * - `data-guion` (opcional): js/guiones/<nombre>.js dibuja un gráfico al costado, sincronizado con el paso.
 *   El módulo exporta crear(envoltura, datos) → { mostrar(indice) }.
 * Dentro de las fórmulas, \htmlClass{q-cambio}{…} resalta lo que cambia en ese paso.
 */
import { crear, boton, reducirMovimiento } from "../nucleo/utilidades.js";

export async function montar(contenedor) {
  const pasos = [...contenedor.querySelectorAll(":scope > .paso-visual")];
  if (!pasos.length) return;
  let actual = 0;
  let temporizador = null;
  let reproduciendo = false;
  let grafico = null;

  const lista = crear("ol", { clase: "secuencia-escenario" });
  pasos.forEach((paso, i) => {
    paso.prepend(crear("div", { clase: "rotulo-paso", html: `<b>${i + 1}</b>${paso.dataset.titulo || `Paso ${i + 1}`}` }));
    paso.append(crear("div", { clase: "barra-tiempo" }));
    paso.addEventListener("click", () => { if (i <= actual || paso.classList.contains("visto")) { detener(); ir(i); } });
    lista.append(crear("li", {}, [paso]));
  });

  const anterior = boton("◀", () => { detener(); ir(actual - 1); }, "boton chico icono-solo");
  anterior.setAttribute("aria-label", "Paso anterior");
  const siguiente = boton("▶▶", () => { detener(); ir(actual + 1); }, "boton chico icono-solo");
  siguiente.setAttribute("aria-label", "Paso siguiente");
  const reproducir = boton("", alternar, "boton chico primario");
  const reiniciar = boton("↺", () => { detener(); ir(0); reproducirDesde(); }, "boton chico icono-solo");
  reiniciar.setAttribute("aria-label", "Empezar de nuevo");
  const contador = crear("span", { clase: "contador" });

  contenedor.classList.add("widget");
  contenedor.innerHTML = "";
  const cabecera = crear("div", { clase: "widget-cabecera" }, [crear("span", { clase: "rotulo", texto: "Paso a paso" }), crear("h4", { texto: contenedor.dataset.titulo || "" })]);
  const controles = crear("div", { clase: "controles-secuencia" }, [reiniciar, anterior, reproducir, siguiente, contador]);
  const cuerpo = crear("div", { clase: "widget-cuerpo" });
  contenedor.append(cabecera, cuerpo);

  if (contenedor.dataset.guion) {
    const envoltura = crear("div", { clase: "lienzo-envoltura grafico-secuencia" });
    cuerpo.append(crear("div", { clase: "secuencia-con-grafico" }, [crear("div", { clase: "columna-grafico" }, [envoltura]), lista]), controles);
    try {
      const modulo = await import(`../guiones/${contenedor.dataset.guion}.js`);
      grafico = modulo.crear(envoltura, contenedor.dataset);
    } catch (error) {
      console.error("Guion", contenedor.dataset.guion, error);
    }
  } else {
    cuerpo.append(lista, controles);
  }

  // Alto de la caja de pasos: el del gráfico si está al costado; si no, una fracción de la pantalla.
  const columnaGrafico = cuerpo.querySelector(".columna-grafico");
  function ajustarAlto() {
    if (!lista.offsetParent) return; // pestaña oculta: se mide cuando aparece
    const grilla = columnaGrafico?.parentElement;
    const alCostado = !!grilla && getComputedStyle(grilla).gridTemplateColumns.trim().split(/\s+/).length > 1;
    const alto = alCostado ? Math.max(260, columnaGrafico.offsetHeight) : Math.max(200, Math.min(320, window.innerHeight * 0.3));
    lista.style.maxHeight = `${Math.round(alto)}px`;
    llevarAlActual(false);
  }
  function llevarAlActual(suave = true) {
    const paso = pasos[actual].parentElement;
    const caja = lista.getBoundingClientRect(), item = paso.getBoundingClientRect();
    // Que el paso actual quede entero y lo más abajo posible (así se ven los anteriores arriba); si no entra, desde su comienzo.
    const destino = item.height > lista.clientHeight ? lista.scrollTop + item.top - caja.top : lista.scrollTop + item.bottom - caja.bottom + 4;
    lista.scrollTo({ top: Math.max(0, destino), behavior: suave && !reducirMovimiento() ? "smooth" : "auto" });
  }
  lista.addEventListener("scroll", () => lista.classList.toggle("hay-arriba", lista.scrollTop > 4), { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(ajustarAlto).observe(columnaGrafico || cuerpo);

  // Tiempo de lectura: ~2.6 s fijos más lo que lleva leer el texto (sin la copia MathML que KaTeX agrega a cada fórmula).
  const largoLeible = (paso) => {
    const copia = paso.cloneNode(true);
    copia.querySelectorAll(".katex-mathml, .rotulo-paso").forEach((el) => el.remove());
    return copia.textContent.replace(/\s+/g, " ").length;
  };
  const duracion = (paso) => Math.min(12000, 2800 + largoLeible(paso) * 45);

  function ir(indice) {
    actual = Math.max(0, Math.min(pasos.length - 1, indice));
    pasos.forEach((paso, i) => {
      paso.classList.toggle("activo", i === actual);
      paso.classList.toggle("visto", i < actual);
      paso.classList.toggle("pendiente", i > actual);
    });
    anterior.disabled = actual === 0;
    siguiente.disabled = actual === pasos.length - 1;
    contador.textContent = `${actual + 1} / ${pasos.length}`;
    grafico?.mostrar(actual);
    llevarAlActual();
    programar();
  }

  function programar() {
    clearTimeout(temporizador);
    const paso = pasos[actual];
    const barra = paso.querySelector(".barra-tiempo");
    pasos.forEach((p) => p.querySelector(".barra-tiempo").style.animation = "none");
    if (!reproduciendo) return pintarBoton();
    if (actual >= pasos.length - 1) { reproduciendo = false; return pintarBoton(); }
    const ms = duracion(paso);
    void barra.offsetWidth;
    barra.style.animation = `llenar-tiempo ${ms}ms linear forwards`;
    temporizador = setTimeout(() => { if (contenedor.isConnected) ir(actual + 1); }, ms);
    pintarBoton();
  }

  function pintarBoton() {
    reproducir.innerHTML = reproduciendo ? "❚❚ Pausa" : actual >= pasos.length - 1 ? "↺ De nuevo" : "▶ Seguir";
  }
  function reproducirDesde() { reproduciendo = true; programar(); }
  function alternar() {
    if (reproduciendo) return detener();
    if (actual >= pasos.length - 1) ir(0);
    reproducirDesde();
  }
  function detener() { reproduciendo = false; clearTimeout(temporizador); programar(); }

  ir(0);
  ajustarAlto();
  if (!reducirMovimiento() && "IntersectionObserver" in window) {
    const observador = new IntersectionObserver((entradas) => {
      // Arranca cuando se ve buena parte de la secuencia (o media pantalla, si es más alta que la pantalla).
      const visible = entradas.some((e) => e.isIntersecting && (e.intersectionRatio >= 0.4 || e.intersectionRect.height > window.innerHeight * 0.45));
      if (visible) { observador.disconnect(); reproducirDesde(); }
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.6] });
    observador.observe(contenedor);
  }
}
