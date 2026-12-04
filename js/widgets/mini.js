/**
 * Figura chica de apoyo, animada en bucle mientras está en pantalla.
 * Uso:
 *   <figure class="figura" data-widget="mini" data-tipo="puntitos">
 *     <figcaption>…</figcaption>
 *   </figure>
 * Cada tipo vive en js/figuras/<tipo>.js y exporta:
 *   alto (alto relativo al ancho), duracion (s de un ciclo), estatico (instante a mostrar sin animación)
 *   y dibujar(contexto, ancho, alto, t, datos) con t en [0, duracion).
 * Con "reducir movimiento" se muestra un cuadro fijo. Tocar la figura la pausa o la reanuda.
 */
import { crear, prepararLienzo, reducirMovimiento } from "../nucleo/utilidades.js";

export async function montar(contenedor) {
  const figura = await import(`../figuras/${contenedor.dataset.tipo}.js`);
  const lienzo = crear("canvas", { role: "img", "aria-label": contenedor.querySelector("figcaption")?.textContent.trim() || "Figura" });
  const envoltura = crear("div", { clase: "lienzo-envoltura" }, [lienzo]);
  contenedor.prepend(envoltura);
  const datos = { ...contenedor.dataset };
  const quieto = reducirMovimiento();
  let visible = false;
  let pausado = false;
  let tiempo = figura.estatico ?? 0;
  let anterior = null;
  let medidas = null;

  function medir() { medidas = prepararLienzo(lienzo, Number(datos.alto) || figura.alto || 0.7); }
  function pintar() {
    const { contexto, ancho, alto } = medidas;
    contexto.clearRect(0, 0, ancho, alto);
    figura.dibujar(contexto, ancho, alto, tiempo, datos);
  }
  function cuadro(ahora) {
    if (!contenedor.isConnected) return;
    if (visible && !pausado && !quieto) {
      if (anterior !== null) tiempo = (tiempo + (ahora - anterior) / 1000) % figura.duracion;
      anterior = ahora;
      pintar();
    } else anterior = null;
    requestAnimationFrame(cuadro);
  }

  medir();
  pintar();
  contenedor.addEventListener("click", () => { pausado = !pausado; contenedor.classList.toggle("pausada", pausado); });
  new ResizeObserver(() => { medir(); pintar(); }).observe(envoltura);
  new IntersectionObserver((e) => { visible = e.some((x) => x.isIntersecting); }).observe(contenedor);
  if (!quieto) requestAnimationFrame(cuadro);
}
