/** Lienzo de un guion: se ajusta al ancho del contenedor y se repinta al cambiar de tamaño o de tema. */
import { crear, prepararLienzo } from "../nucleo/utilidades.js";

export function crearPlanoLienzo(envoltura, altoRelativo, pintar) {
  const lienzo = crear("canvas", { role: "img", "aria-label": "Gráfico del paso actual" });
  envoltura.append(lienzo);
  const repintar = () => {
    const { contexto, ancho, alto } = prepararLienzo(lienzo, altoRelativo);
    contexto.clearRect(0, 0, ancho, alto);
    pintar(contexto, ancho, alto);
  };
  new ResizeObserver(repintar).observe(envoltura);
  new MutationObserver(repintar).observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema", "class"] });
  return { pintar: repintar };
}
