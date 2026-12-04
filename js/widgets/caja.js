/**
 * "Un punto por cliente": la simulación más chica posible de la caja del supermercado.
 * Cada cliente es un número U entre 0 y 1 que cae en la recta. Si U < corte paga en efectivo, si no, por transferencia.
 * Con la vista de demora, el mismo U se estira a una recta de segundos: el tramo de efectivo a 0–5 s y el de transferencia a 6–15 s.
 * data-demora="si" arranca con la segunda recta visible.
 */
import { crearMarcoWidget, crear, boton, deslizador, prepararLienzo, alCambiarAspecto, colorDelTema, crearAleatorio, reducirMovimiento } from "../nucleo/utilidades.js";

const DEMORA_EFECTIVO = [0, 5];
const DEMORA_TRANSFERENCIA = [6, 15];
const UMBRAL = 10;

export function montar(contenedor) {
  let corte = 0.8;
  let verDemora = contenedor.dataset.demora === "si";
  let clientes = [];
  let animando = [];
  let cuadro = null;
  const aleatorio = crearAleatorio(2026);

  const { cuerpo } = crearMarcoWidget(contenedor, { rotulo: "Interactivo", titulo: "Un punto por cliente" });
  const lienzo = crear("canvas", { "aria-label": "Recta de 0 a 1 con los clientes simulados" });
  const metricas = crear("div", { clase: "metricas" });
  const ultimo = crear("p", { clase: "chico texto-2", "aria-live": "polite" });
  const botonDemora = boton("", () => { verDemora = !verDemora; pintarBotonDemora(); dibujar(); });
  const pintarBotonDemora = () => { botonDemora.textContent = verDemora ? "Ocultar la demora" : "Ver también la demora →"; };

  cuerpo.append(
    deslizador({ etiqueta: "Corte: proporción que paga en efectivo", min: 0.1, max: 0.95, paso: 0.05, valor: corte, formato: (v) => v.toFixed(2), alCambiar: (v) => { corte = v; clientes = []; dibujar(); } }),
    crear("div", { clase: "fila-botones" }, [
      boton("1 cliente", () => llegan(1), "boton chico primario"),
      boton("+10", () => llegan(10)),
      boton("+1000", () => llegan(1000)),
      boton("Empezar de nuevo", () => { clientes = []; ultimo.textContent = ""; dibujar(); }),
      botonDemora,
    ]),
    ultimo,
    crear("div", { clase: "lienzo-envoltura" }, [lienzo]),
    metricas,
  );

  const demoraDe = (u) => (u < corte
    ? DEMORA_EFECTIVO[0] + (u / corte) * (DEMORA_EFECTIVO[1] - DEMORA_EFECTIVO[0])
    : DEMORA_TRANSFERENCIA[0] + ((u - corte) / (1 - corte)) * (DEMORA_TRANSFERENCIA[1] - DEMORA_TRANSFERENCIA[0]));

  function llegan(cantidad) {
    const nuevos = [];
    for (let i = 0; i < cantidad; i += 1) {
      const u = aleatorio();
      nuevos.push({ u, efectivo: u < corte, demora: demoraDe(u) });
    }
    clientes.push(...nuevos);
    if (clientes.length > 5000) clientes = clientes.slice(-5000);
    const c = nuevos[nuevos.length - 1];
    ultimo.textContent = cantidad === 1
      ? `Salió U = ${c.u.toFixed(3)} → ${c.efectivo ? `menor que ${corte.toFixed(2)}: paga en efectivo` : `mayor que ${corte.toFixed(2)}: paga por transferencia`}${verDemora ? `, y tarda ${c.demora.toFixed(1)} s.` : "."}`
      : `Llegaron ${cantidad} clientes más.`;
    if (cantidad <= 10 && !reducirMovimiento()) {
      animando = nuevos.map((cliente, i) => ({ cliente, inicio: performance.now() + i * 60 }));
      if (!cuadro) cuadro = requestAnimationFrame(animar);
    }
    dibujar();
  }

  function animar() {
    dibujar();
    animando = animando.filter((a) => performance.now() - a.inicio < 600);
    cuadro = animando.length ? requestAnimationFrame(animar) : null;
  }

  function dibujar() {
    const { contexto: c, ancho, alto } = prepararLienzo(lienzo, verDemora ? 0.5 : 0.24);
    c.clearRect(0, 0, ancho, alto);
    const izquierda = 24;
    const derecha = ancho - 24;
    const yRecta = 46;
    const aX = (u) => izquierda + u * (derecha - izquierda);
    const tonoEfectivo = colorDelTema("--dato-0");
    const tonoTransferencia = colorDelTema("--dato-1");
    const tenue = colorDelTema("--texto-3");
    c.font = "12px Inter, system-ui, sans-serif";

    // Recta 0–1 con los dos tramos.
    c.lineWidth = 6;
    c.lineCap = "round";
    c.strokeStyle = tonoEfectivo; c.globalAlpha = 0.35;
    c.beginPath(); c.moveTo(aX(0), yRecta); c.lineTo(aX(corte), yRecta); c.stroke();
    c.strokeStyle = tonoTransferencia;
    c.beginPath(); c.moveTo(aX(corte), yRecta); c.lineTo(aX(1), yRecta); c.stroke();
    c.globalAlpha = 1;
    c.fillStyle = tenue; c.textAlign = "center";
    [0, corte, 1].forEach((v) => c.fillText(Number(v.toFixed(2)).toString(), aX(v), yRecta + 22));
    c.fillStyle = tonoEfectivo; c.fillText("efectivo", aX(corte / 2), yRecta - 26);
    c.fillStyle = tonoTransferencia; c.fillText("transferencia", aX((1 + corte) / 2), yRecta - 26);

    // Recta de segundos.
    const ySegundos = alto - 34;
    const aS = (s) => izquierda + (s / 15) * (derecha - izquierda);
    if (verDemora) {
      c.lineWidth = 2; c.strokeStyle = colorDelTema("--borde-fuerte");
      c.beginPath(); c.moveTo(aS(0), ySegundos); c.lineTo(aS(15), ySegundos); c.stroke();
      c.fillStyle = tenue;
      [0, 5, 6, 10, 15].forEach((s) => c.fillText(`${s} s`, aS(s), ySegundos + 20));
      c.fillStyle = colorDelTema("--alerta"); c.globalAlpha = 0.12;
      c.fillRect(aS(UMBRAL), ySegundos - 14, aS(15) - aS(UMBRAL), 28);
      c.globalAlpha = 1;
      c.fillStyle = colorDelTema("--alerta"); c.fillText("más de 10 s", aS(12.5), ySegundos - 20);
      // Guías del estiramiento de cada tramo.
      c.strokeStyle = tenue; c.lineWidth = 1; c.setLineDash([3, 4]);
      [[0, DEMORA_EFECTIVO[0]], [corte, DEMORA_EFECTIVO[1]], [corte, DEMORA_TRANSFERENCIA[0]], [1, DEMORA_TRANSFERENCIA[1]]].forEach(([u, s]) => {
        c.beginPath(); c.moveTo(aX(u), yRecta + 30); c.lineTo(aS(s), ySegundos - 6); c.stroke();
      });
      c.setLineDash([]);
    }

    // Clientes: los últimos se dibujan más grandes; los recién llegados caen desde arriba.
    const ahora = performance.now();
    const enAnimacion = new Map(animando.map((a) => [a.cliente, Math.min(1, Math.max(0, (ahora - a.inicio) / 500))]));
    const visibles = clientes.slice(-400);
    visibles.forEach((cliente, i) => {
      const progreso = enAnimacion.has(cliente) ? enAnimacion.get(cliente) : 1;
      if (progreso === 0) return;
      const reciente = i >= visibles.length - 3;
      const x = aX(cliente.u);
      const y = 10 + (yRecta - 10) * progreso;
      c.fillStyle = cliente.efectivo ? tonoEfectivo : tonoTransferencia;
      c.globalAlpha = reciente ? 1 : 0.45;
      c.beginPath(); c.arc(x, y, reciente ? 5 : 2.5, 0, Math.PI * 2); c.fill();
      if (verDemora && progreso === 1) {
        const xs = aS(cliente.demora);
        if (reciente) {
          c.strokeStyle = c.fillStyle; c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(x, yRecta + 4); c.lineTo(xs, ySegundos - 4); c.stroke();
        }
        c.beginPath(); c.arc(xs, ySegundos - 4 - (reciente ? 0 : (i % 7) * 2), reciente ? 5 : 2, 0, Math.PI * 2); c.fill();
      }
    });
    c.globalAlpha = 1;

    // Métricas: lo simulado contra lo que "debería" dar.
    const n = clientes.length;
    const efectivo = clientes.filter((x) => x.efectivo).length;
    const largos = clientes.filter((x) => x.demora > UMBRAL).length;
    const largosTeorico = (1 - corte) * (DEMORA_TRANSFERENCIA[1] - UMBRAL) / (DEMORA_TRANSFERENCIA[1] - DEMORA_TRANSFERENCIA[0]);
    const filas = [
      crear("div", { clase: "metrica" }, [crear("small", { texto: "clientes simulados" }), crear("strong", { texto: String(n) })]),
      crear("div", { clase: "metrica" }, [crear("small", { texto: `pagaron en efectivo (esperado ${Math.round(corte * 100)} %)` }), crear("strong", { texto: n ? `${((efectivo / n) * 100).toFixed(1)} %` : "—" })]),
    ];
    if (verDemora) filas.push(crear("div", { clase: "metrica" }, [crear("small", { texto: `tardaron más de 10 s (esperado ${(largosTeorico * 100).toFixed(1)} %)` }), crear("strong", { texto: n ? `${((largos / n) * 100).toFixed(1)} %` : "—" })]));
    metricas.replaceChildren(...filas);
  }

  pintarBotonDemora();
  dibujar();
  alCambiarAspecto(contenedor, dibujar);
}
