/**
 * Guion del LCG como máquina: entra X_n, sale X_{n+1} = (a X_n + c) mod m.
 * Izquierda: el reloj de m horas con las visitadas pintadas y la flecha del último salto.
 * Derecha: la cuenta del último paso, la recta 0–1 donde cae U = X/m y (opcional) el gráfico de pares.
 * data-a, data-c, data-m, data-x0: el generador. data-cuantos: números generados en cada paso ("0,1,2,3,4").
 * data-pares: paso desde el que se muestra el gráfico de pares (U_n, U_{n+1}).
 */
import { crearPlanoLienzo } from "./lienzo.js";
import { texto, linea, flecha, punto, color, animar } from "../figuras/comun.js";

export function crear(envoltura, datos) {
  const a = Number(datos.a), c = Number(datos.c), m = Number(datos.m), x0 = Number(datos.x0);
  const cuantos = (datos.cuantos || "0,1,2,3,4").split(",").map(Number);
  const desdePares = datos.pares === undefined ? Infinity : Number(datos.pares);
  const secuencia = [x0];
  for (let i = 0; i < 40; i += 1) secuencia.push((a * secuencia[i] + c) % m);
  const lienzo = crearPlanoLienzo(envoltura, 0.78, pintar);
  let estado = { paso: 0, progreso: 1 };
  let cancelar = () => {};

  function pintar(ctx, ancho, alto) {
    const { paso, progreso } = estado;
    const n = cuantos[paso];
    const anterior = paso > 0 ? cuantos[paso - 1] : 0;
    const nuevo = n > anterior;
    const visibles = nuevo ? anterior + (n - anterior) * progreso : n; // saltos ya dibujados (el último a medias)
    const verPares = paso >= desdePares;

    // ── Reloj
    const r = Math.min(ancho * 0.22, alto * 0.36);
    const cx = r + 18, cy = alto * 0.5;
    const pos = (k) => { const ang = -Math.PI / 2 + (2 * Math.PI * k) / m; return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)]; };
    ctx.save(); ctx.strokeStyle = color("--borde"); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    const visitadas = new Set(secuencia.slice(0, Math.floor(visibles) + 1));
    for (let i = 0; i < Math.ceil(visibles); i += 1) {
      const [x1, y1] = pos(secuencia[i]);
      const [x2, y2] = pos(secuencia[i + 1]);
      const p = Math.min(1, visibles - i);
      const ultimo = i === Math.ceil(visibles) - 1;
      flecha(ctx, x1, y1, x1 + (x2 - x1) * p * 0.86, y1 + (y2 - y1) * p * 0.86, { tono: ultimo ? "--alerta" : "--dato-0", alfa: ultimo ? 1 : 0.45, grosor: ultimo ? 2 : 1.2 });
    }
    for (let k = 0; k < m; k += 1) {
      const [x, y] = pos(k);
      const actual = secuencia[Math.floor(visibles + 0.01)] === k && n > 0;
      punto(ctx, x, y, actual ? 11 : 9.5, visitadas.has(k) ? (actual ? "--alerta" : "--dato-0") : "--borde", visitadas.has(k) ? 1 : 0.6);
      texto(ctx, String(k), x, y + 4, { alinear: "center", tamano: 10.5, tono: visitadas.has(k) ? "--bg" : "--texto-3", peso: 650 });
    }
    texto(ctx, `${visitadas.size} de ${m} horas`, cx, cy + 4, { alinear: "center", tamano: 11, tono: "--texto-2", peso: 600 });

    // ── Columna derecha
    const x0d = cx + r + 26, anchoD = ancho - x0d - 8;
    const ultimoX = secuencia[n];
    const previoX = secuencia[Math.max(0, n - 1)];
    texto(ctx, `X ← (${a}·X + ${c}) mod ${m}`, x0d, 18, { tono: "--texto-2", peso: 650, tamano: 12 });
    if (n > 0) {
      const bruto = a * previoX + c;
      texto(ctx, `entra ${previoX}:  ${a}·${previoX} + ${c} = ${bruto}`, x0d, 40, { tamano: 11.5, tono: "--texto" });
      texto(ctx, `resto de ÷${m} → sale ${ultimoX}`, x0d, 58, { tamano: 11.5, tono: "--alerta", peso: 650 });
      texto(ctx, `U = ${ultimoX}/${m} = ${(ultimoX / m).toFixed(m > 10 ? 3 : 1)}`, x0d, 76, { tamano: 11.5, tono: "--dato-0" });
    } else {
      texto(ctx, `semilla X₀ = ${x0}`, x0d, 40, { tamano: 11.5, tono: "--texto" });
    }

    // Recta 0–1
    const yRecta = verPares ? 112 : alto * 0.62;
    linea(ctx, x0d, yRecta, x0d + anchoD, yRecta, { tono: "--borde-fuerte", grosor: 1.5 });
    for (const v of [0, 0.5, 1]) texto(ctx, String(v), x0d + v * anchoD, yRecta + 14, { alinear: "center", tamano: 10 });
    texto(ctx, "dónde cae U", x0d + anchoD, yRecta - 8, { alinear: "right", tamano: 10 });
    for (let i = 1; i <= Math.ceil(visibles - 1e-9); i += 1) {
      const u = secuencia[i] / m;
      const caida = Math.max(0, Math.min(1, visibles - i + 1));
      punto(ctx, x0d + u * anchoD, yRecta - 4 - 26 * (1 - caida), 4, i === n ? "--alerta" : "--dato-0");
    }

    // Pares
    if (verPares) {
      const lado = Math.min(anchoD, alto - yRecta - 40);
      const px = x0d, py = alto - 14 - lado;
      ctx.save(); ctx.strokeStyle = color("--borde-fuerte"); ctx.strokeRect(px, py, lado, lado); ctx.restore();
      texto(ctx, "pares (U actual, U siguiente)", px, py - 6, { tamano: 10, tono: "--texto-2" });
      for (let i = 1; i < Math.min(secuencia.length - 1, m + 1); i += 1) {
        const u = secuencia[i] / m, v = secuencia[i + 1] / m;
        punto(ctx, px + u * lado, py + lado - v * lado, 3.2, "--dato-1");
      }
    }
  }

  return {
    mostrar(paso) {
      cancelar();
      const anterior = estado.paso;
      estado = { paso, progreso: paso === anterior + 1 ? 0 : 1 };
      const saltos = cuantos[paso] - (paso > 0 ? cuantos[paso - 1] : 0);
      if (estado.progreso === 0 && saltos > 0) cancelar = animar((p) => { estado.progreso = p; lienzo.pintar(); }, 700 + 450 * saltos);
      else { estado.progreso = 1; lienzo.pintar(); }
    },
  };
}
