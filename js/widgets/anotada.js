/**
 * Fórmula anotada: cada término de la fórmula se explica en criollo.
 * Uso:
 *   <div class="formula anotada" data-widget="anotada">
 *     $$\htmlClass{ta}{F_X(x)} = \htmlClass{tb}{P(X \le x)}$$
 *     <ul class="anotaciones">
 *       <li data-t="ta"><span class="termino">$F_X(x)$</span> la acumulada evaluada en x</li>
 *       <li data-t="tb"><span class="termino">$P(X \le x)$</span> qué fracción de casos da x o menos</li>
 *     </ul>
 *   </div>
 * Los términos ta…th tienen cada uno su color. Pasar el mouse (o tocar) un término o su
 * explicación resalta los dos; el resto se atenúa.
 */
const TERMINOS = ["ta", "tb", "tc", "td", "te", "tf", "tg", "th"];

export function montar(contenedor) {
  const explicaciones = [...contenedor.querySelectorAll(".anotaciones [data-t]")];
  if (!explicaciones.length) return;
  let fijo = null;

  const enFormula = (t) => [...contenedor.querySelectorAll(`.katex .${t}`)];
  function resaltar(t) {
    contenedor.classList.toggle("con-foco", Boolean(t));
    for (const id of TERMINOS) {
      const activo = id === t;
      enFormula(id).forEach((el) => el.classList.toggle("foco", activo));
    }
    explicaciones.forEach((li) => li.classList.toggle("foco", li.dataset.t === t));
  }
  const soltar = () => resaltar(fijo);

  explicaciones.forEach((li) => {
    li.tabIndex = 0;
    li.addEventListener("mouseenter", () => resaltar(li.dataset.t));
    li.addEventListener("mouseleave", soltar);
    li.addEventListener("focus", () => resaltar(li.dataset.t));
    li.addEventListener("blur", soltar);
    li.addEventListener("click", () => { fijo = fijo === li.dataset.t ? null : li.dataset.t; resaltar(fijo); });
  });
  for (const t of TERMINOS) {
    enFormula(t).forEach((el) => {
      el.addEventListener("mouseenter", () => resaltar(t));
      el.addEventListener("mouseleave", soltar);
      el.addEventListener("click", () => { fijo = fijo === t ? null : t; resaltar(fijo); });
    });
  }
}
