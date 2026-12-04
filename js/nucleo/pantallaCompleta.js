/**
 * Foto en pantalla completa (las fotos de los parciales). Se cierra con Esc, con la cruz o tocando el fondo.
 * Tocar la foto alterna entre "entera en pantalla" y "tamaño real" (para leer letra chica, con scroll).
 */
let capa = null;
let anteriorFoco = null;

function cerrar() {
  if (!capa) return;
  capa.remove();
  capa = null;
  document.documentElement.classList.remove("sin-scroll");
  document.removeEventListener("keydown", alTeclear);
  anteriorFoco?.focus?.();
}

function alTeclear(evento) {
  if (evento.key === "Escape") cerrar();
}

export function abrirPantallaCompleta(url, titulo) {
  cerrar();
  anteriorFoco = document.activeElement;
  capa = document.createElement("div");
  capa.className = "pantalla-completa";
  capa.setAttribute("role", "dialog");
  capa.setAttribute("aria-modal", "true");
  capa.setAttribute("aria-label", titulo);

  const barra = document.createElement("div");
  barra.className = "pantalla-completa-barra";
  const rotulo = document.createElement("span");
  rotulo.textContent = titulo;
  const botonCerrar = document.createElement("button");
  botonCerrar.type = "button";
  botonCerrar.setAttribute("aria-label", "Cerrar");
  botonCerrar.textContent = "✕";
  botonCerrar.addEventListener("click", cerrar);
  barra.append(rotulo, botonCerrar);

  const marco = document.createElement("div");
  marco.className = "pantalla-completa-marco";
  const imagen = new Image();
  imagen.src = url;
  imagen.alt = titulo;
  imagen.title = "Tocá para ver a tamaño real";
  imagen.addEventListener("click", (evento) => {
    evento.stopPropagation();
    marco.classList.toggle("real");
    imagen.title = marco.classList.contains("real") ? "Tocá para ver entera" : "Tocá para ver a tamaño real";
  });
  marco.append(imagen);
  marco.addEventListener("click", (evento) => { if (evento.target === marco) cerrar(); });

  capa.append(barra, marco);
  document.body.append(capa);
  document.documentElement.classList.add("sin-scroll");
  document.addEventListener("keydown", alTeclear);
  botonCerrar.focus();
}
