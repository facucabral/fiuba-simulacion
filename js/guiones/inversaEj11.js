/**
 * Guion de la transformada inversa, Guía 1 Ej. 11: f_X(x) = (5/4)·x⁻² en [1, 5].
 * Paso 0: la densidad (área 1). Paso 1: la acumulada F_X(x) = (5/4)(1 − 1/x) se dibuja con el área.
 * Paso 2: u = 0.5 → horizontal hasta F → baja a x = 5/(5 − 4u) = 5/3. Paso 3: los extremos u = 0 y u = 1.
 */
import { crearPlanoLienzo } from "./lienzo.js";
import { texto, linea, flecha, punto, trazo, animar } from "../figuras/comun.js";

const f = (x) => (x < 1 || x > 5 ? 0 : 1.25 / (x * x));
const F = (x) => (x <= 1 ? 0 : x >= 5 ? 1 : 1.25 * (1 - 1 / x));
const inversa = (u) => 5 / (5 - 4 * u);

export function crear(envoltura) {
  let estado = { paso: 0, progreso: 1 };
  let cancelar = () => {};
  const lienzo = crearPlanoLienzo(envoltura, 0.95, pintar);

  function pintar(c, ancho, alto) {
    const { paso, progreso } = estado;
    const p = (k) => (paso > k ? 1 : paso === k ? progreso : 0);
    const izq = 30, der = ancho - 12;
    const X = (v) => izq + ((v - 0.5) / 5) * (der - izq);
    // Densidad arriba
    const a0 = 20, a1 = alto * 0.4;
    const Yf = (v) => a1 - (v / 1.35) * (a1 - a0);
    texto(c, "densidad f(x) = (5/4)·x⁻²", izq, 12, { tamano: 10.5, tono: "--texto-2", peso: 600 });
    linea(c, izq, a1, der, a1, { tono: "--borde-fuerte" });
    const hastaF = paso >= 1 ? 1 + 4 * p(1) : 0;
    const curvaF = [];
    for (let i = 0; i <= 200; i += 1) { const x = 1 + (4 * i) / 200; curvaF.push([X(x), Yf(f(x))]); }
    if (hastaF > 1) {
      const sombra = curvaF.filter(([px]) => px <= X(hastaF));
      trazo(c, sombra, { tono: "--dato-0", grosor: 0, rellenoHasta: a1, alfaRelleno: 0.3 });
    }
    trazo(c, curvaF.slice(0, Math.max(2, Math.round(201 * Math.min(1, p(0) * 1.3)))), { tono: "--dato-0", grosor: 2 });
    if (p(0) >= 1 && paso === 0) texto(c, "área total = 1 ✓", X(2.6), Yf(0.5), { tamano: 11, tono: "--dato-0", peso: 650 });
    // Acumulada abajo
    const b0 = alto * 0.5, b1 = alto - 24;
    const YF = (v) => b1 - v * (b1 - b0);
    linea(c, izq, b1, der, b1, { tono: "--borde-fuerte" });
    linea(c, izq, b0, izq, b1, { tono: "--borde-fuerte" });
    for (const v of [0, 0.5, 1]) texto(c, String(v), izq - 5, YF(v) + 4, { alinear: "right", tamano: 10 });
    for (const v of [1, 2, 3, 4, 5]) texto(c, String(v), X(v), b1 + 13, { alinear: "center", tamano: 10 });
    if (paso >= 1) {
      texto(c, "acumulada F(x) = (5/4)(1 − 1/x)", izq + 4, b0 - 6, { tamano: 10.5, tono: "--texto-2", peso: 600 });
      const curva = [];
      for (let i = 0; i <= 200; i += 1) { const x = 1 + (4 * i) / 200; if (x > hastaF) break; curva.push([X(x), YF(F(x))]); }
      trazo(c, curva, { tono: "--dato-1", grosor: 2.2 });
      if (paso === 1) {
        linea(c, X(hastaF), a0, X(hastaF), b1, { tono: "--texto-3", punteada: true });
        punto(c, X(hastaF), YF(F(hastaF)), 4, "--dato-1");
      }
    }
    const camino = (u, alfa, color = "--alerta", rotulo = true) => {
      const x = inversa(u);
      const h = Math.min(1, alfa * 2), v = Math.max(0, alfa * 2 - 1);
      texto(c, `u = ${u}`, izq + 4, YF(u) - 5, { tamano: 10.5, tono: color, peso: 650 });
      if (h > 0) flecha(c, izq, YF(u), izq + (X(x) - izq) * h, YF(u), { tono: color, grosor: 1.8 });
      if (v > 0) flecha(c, X(x), YF(u), X(x), YF(u) + (b1 - YF(u)) * v, { tono: color, grosor: 1.8 });
      if (v >= 1 && rotulo) texto(c, `x = ${x.toFixed(2)}`, X(x) + 5, b1 - 6, { tamano: 11, tono: color, peso: 700 });
    };
    if (paso === 2) camino(0.5, progreso);
    if (paso === 3) {
      camino(0.5, 1, "--borde-fuerte", false);
      punto(c, X(1), b1, 5, "--exito", progreso);
      punto(c, X(5), YF(1), 5, "--exito", progreso);
      texto(c, "u = 0 → x = 1", X(1) + 8, b1 - 8, { tamano: 10.5, tono: "--exito", peso: 650, alfa: progreso });
      texto(c, "u = 1 → x = 5", X(5) - 4, YF(1) + 16, { alinear: "right", tamano: 10.5, tono: "--exito", peso: 650, alfa: progreso });
    }
  }

  return {
    mostrar(paso) {
      cancelar();
      const anterior = estado.paso;
      estado = { paso, progreso: paso === anterior + 1 || paso === 0 ? 0 : 1 };
      if (estado.progreso === 0) cancelar = animar((q) => { estado.progreso = q; lienzo.pintar(); }, 1400);
      else lienzo.pintar();
    },
  };
}
