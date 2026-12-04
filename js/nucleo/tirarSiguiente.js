/**
 * Gesto "seguir tirando" al final de un tema: con el tema leído hasta abajo, seguir deslizando (rueda, trackpad
 * o dedo) llena una barra; al llenarse, el tema se marca como visto y se abre el siguiente.
 * Para no dispararlo sin querer: solo cuenta después de estar quieto abajo un momento (la inercia de llegar
 * al final no suma), la barra se vacía si se suelta o se deja de tirar, y el botón "Siguiente →" sigue estando.
 */
const UMBRAL_RUEDA = 700; // px de rueda acumulados
const UMBRAL_DEDO = 160; // px de arrastre
const ESPERA_ABAJO = 450; // ms quieto abajo antes de empezar a contar
const VACIAR = 700; // ms sin tirar → la barra se vacía

let actual = null; // { indicador, barra, alSeguir }
let acumulado = 0;
let llegoAbajo = 0;
let temporizador = 0;
let inicioDedo = null;

const estaAbajo = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

function pintar(fraccion) {
  if (!actual) return;
  const f = Math.max(0, Math.min(1, fraccion));
  actual.barra.style.transform = `scaleX(${f})`;
  actual.indicador.classList.toggle("tirando", f > 0);
}

function vaciar() {
  acumulado = 0;
  pintar(0);
}

function seguir() {
  const destino = actual;
  vaciar();
  actual = null;
  destino?.alSeguir();
}

function alRodar(evento) {
  if (!actual || evento.deltaY <= 0 || !estaAbajo()) {
    if (evento.deltaY < 0) vaciar();
    llegoAbajo = estaAbajo() ? llegoAbajo || performance.now() : 0;
    return;
  }
  if (!llegoAbajo) llegoAbajo = performance.now();
  if (performance.now() - llegoAbajo < ESPERA_ABAJO) return;
  acumulado += evento.deltaMode === 1 ? evento.deltaY * 40 : evento.deltaY;
  pintar(acumulado / UMBRAL_RUEDA);
  clearTimeout(temporizador);
  if (acumulado >= UMBRAL_RUEDA) seguir();
  else temporizador = setTimeout(vaciar, VACIAR);
}

function alTocar(evento) {
  inicioDedo = actual && estaAbajo() && evento.touches.length === 1 ? evento.touches[0].clientY : null;
}
function alArrastrar(evento) {
  if (inicioDedo === null || !actual) return;
  pintar((inicioDedo - evento.touches[0].clientY) / UMBRAL_DEDO);
}
function alSoltar(evento) {
  if (inicioDedo === null || !actual) return;
  const recorrido = inicioDedo - (evento.changedTouches[0]?.clientY ?? inicioDedo);
  inicioDedo = null;
  if (recorrido >= UMBRAL_DEDO) seguir();
  else vaciar();
}

let instalado = false;
function instalar() {
  if (instalado) return;
  instalado = true;
  window.addEventListener("wheel", alRodar, { passive: true });
  window.addEventListener("touchstart", alTocar, { passive: true });
  window.addEventListener("touchmove", alArrastrar, { passive: true });
  window.addEventListener("touchend", alSoltar, { passive: true });
  window.addEventListener("touchcancel", () => { inicioDedo = null; vaciar(); }, { passive: true });
}

/** Crea el indicador para el final del tema y deja el gesto listo. Devuelve el elemento a insertar. */
export function prepararTirarSiguiente(tituloSiguiente, alSeguir) {
  instalar();
  const barra = document.createElement("span");
  barra.className = "tirar-barra";
  const indicador = document.createElement("div");
  indicador.className = "tirar-siguiente";
  indicador.setAttribute("aria-hidden", "true"); // el botón "Siguiente →" es la vía accesible
  const texto = document.createElement("span");
  texto.textContent = `Seguí deslizando para pasar a «${tituloSiguiente}» (se marca este tema como visto)`;
  const pista = document.createElement("span");
  pista.className = "tirar-pista";
  pista.append(barra);
  indicador.append(texto, pista);
  actual = { indicador, barra, alSeguir };
  vaciar();
  llegoAbajo = 0;
  return indicador;
}

/** Al cambiar de tema sin siguiente (o al salir), el gesto queda apagado. */
export function apagarTirarSiguiente() {
  actual = null;
}
