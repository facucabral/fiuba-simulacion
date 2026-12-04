# Contexto del proyecto

Fecha: 2026-12-01. Objetivo inmediato: preparar el primer recuperatorio del viernes 4/12/2026.

## Origen

- El material (PDFs, guías, 23 transcripciones de grabaciones, cronograma) se reunió del Campus en `P:/FIUBA/Asignaturas/Simulacion 2C 2026`.
- Tres propuestas didácticas independientes: Gemini en Antigravity (`07-apunte/00-mapa-y-plan.md`), Claude (`00-plan-claude.md`) y ChatGPT (`00-plan-gpt.md`). Consenso en `00-consenso.md`.
- La base del sitio (navegación, visor de PDF, quiz, pestañas, progreso, estética) se copió de `fiuba-computacion-cuantica`.

## Decisiones

- Alcance del recuperatorio = parcial del 9/10: hasta sistemas dinámicos lineales (prácticas del 28/9, 5/10 y 16/11). Los temas siguientes están en el sitio, marcados como segundo parcial.
- Las grabaciones se usan como fuente (alcance, formato, erratas, error frecuente) pero no se publican ni se transcriben.
- Erratas corregidas y señaladas: Guía 3 Ej. 4 ($P_{21}=0.4$), Guía 1 Ej. 19 (dado), T2 p. 10 (16807), T2 p. 15 (K términos), T2 p. 16 (fórmula de KS), T3 p. 9 (% de rechazo).
- Ejemplos y simulacro propios marcados como tales.

## Estado (2026-12-01)

- 25 páginas, 8 interactivos, 25 ejercicios de guía resueltos, simulacro de 5 ejercicios, 29 preguntas de quiz, 23 PDFs de la cátedra (~55 MB).
- `npm test`: 6 pruebas pasan (generadores, χ², Poisson, Markov, clasificaciones y puntos fijos).
- Recorrido en navegador: las 25 páginas cargan sin errores de consola ni de KaTeX; sin scroll horizontal a 375 px.
- Sin publicar todavía: falta commit, repo en GitHub y copia al portafolio.

## Pendientes posibles

_Tanda de anotaciones del 4/12 (se corrige todo junto). Ya hecho y en el PR #14 del portfolio, sin mergear: gcd → mcd; pasos 2 y 3 de la demostración de la inversa (phantom invisible)._

- **Bug, fórmulas anotadas con fracción:** pasar el mouse por el denominador no activa su explicación (probado en “Contar llegadas”, 3.1: sobre $k!$, `elementFromPoint` devuelve un `.vlist` de KaTeX que no está dentro de `.td`). Las capas de la fracción se encimen y una caja de la fila del numerador tapa al denominador. Arreglo probable en `anotada`: `pointer-events: none` en los `.vlist` de las fórmulas anotadas y `auto` en los términos `.ta…th`, o detectar el término con `elementsFromPoint`. Revisar todas las anotadas con `rac` (χ², Poisson, rechazo, inversa, Markov) y probar en touch.
- **Gesto para pasar de capítulo (idea de Facundo):** al llegar al final de un tema, seguir deslizando hacia abajo (gesto de “tirar”, con una barra que se llena) lo marca como visto y abre el siguiente, como un scroll infinito de estudio. Tiene que ser opcional y no dispararse sin querer: umbral claro, se cancela si suelta antes y respeta `prefers-reduced-motion`. Funciona con rueda, trackpad y touch, y el botón “→ siguiente” sigue estando.
- **Rechazo (2.5):** aclarar que el método es exacto y no una aproximación: la elección de f_Y solo cambia cuánto se descarta (aceptación 1/c). Explicar el compromiso: f_Y fácil de generar y con un máximo de f_X/f_Y calculable, contra una f_Y parecida a f_X para que c ≈ 1. Las colas de f_Y tienen que ser al menos tan pesadas como las de f_X (si no, no existe c; por eso la normal usa exponencial y no uniforme). Agregar gráficos: Rechazo I (la caja de altura M = Rechazo II con f_Y uniforme, c = M(b−a)); guion del ejemplo T3 (f_X, recta c = 135/64 tangente en t = 1/4, zona aceptada); normal (media normal bajo c·e^{−t}, que toca en t = 1); superposición en dos pasos con la caja (U₁ elige el grupo 0.8/0.2 y después se genera dentro del grupo). Aclarar que la superposición sirve para mezclas y no para “quedarse con los valores del centro”.
- **λ y parámetros (1.2 y 2.4):** λ aparece suelto en la tabla de 1.2 y como deslizador sin nombre en el interactivo de inversa, antes de presentarse en 3.1. Presentarlo como tasa (eventos por unidad de tiempo, espera media 1/λ) antes de usarlo. Rotular el deslizador “λ · tasa…”, “a · medio ancho”, “α · peso de la cola”. En cada distribución, decir qué hace cada parámetro (escala, forma, normalización), leer cada término (e^{−λx} = seguir esperando, 37 % en x = 1/λ, −ln(1−U) = exponencial de media 1, 1/λ escala) y dar chequeos de sentido común (duplicar λ divide X por 2).
- **Discretas (2.3), binomial:** hoy usa “Bernoulli” sin presentarlo y aprieta todo en un párrafo. Reescribir: Bernoulli = una pregunta sí/no (recta en 2 tramos); binomial = cuántos “sí” en n (no confundir con Poisson, que cuenta llegadas en un tiempo). Ejemplo n=3, p=0.2 con las dos formas: 3 uniformes (0.35, 0.12, 0.77 → 1) contra la tabla 0.512 / 0.384 / 0.096 / 0.008 con una sola U (0.6 → 1). Anotar la fórmula término a término (p^k(1−p)^{n−k} = un orden; C(n,k) = cuántos órdenes). Explicar el costo (n uniformes contra una búsqueda corta si p es chico) y sacar “buscar desde la moda”. Figura: n urnas chicas contra una urna grande.
- **Tests (χ²), dudas de Facundo del 4/12:** explicar los grados de libertad en criollo (los K conteos suman n, solo K−1 diferencias son libres; analogía de las 96 empanadas). Mostrar que la curva χ²_gl es la distribución de D² con un generador perfecto, con promedio = gl, y que el umbral se corre a la derecha con más gl. Aclarar que no hay un “D² correcto”: con un generador bueno D² fluctúa alrededor de gl, todo lo que queda bajo el umbral se acepta y un D² casi 0 también es sospechoso. Mencionar que bajar α sube el umbral. Ideal: figura animada que repita el experimento con un dado perfecto y arme el histograma de D².

- Machete en PDF (`herramientas/generarMachetePdf.ps1`, adaptar rutas).
- Reducir el peso de los PDFs de las teóricas.
- Si aparece el enunciado del parcial del 9/10, agregarlo resuelto.

## Ronda 2 (2026-12-03): recorrido desde cero

Pedido de Facundo: el apunte se leía como repaso para quien cursó. Tres propuestas independientes (Claude, GPT-6.2 Sol en Codex, Gemini en Antigravity) en `07-apunte/02-plan-*.md`; consenso en `07-apunte/02-consenso.md`.

- Ejemplo conductor: la caja del supermercado (80/20, demoras 0–5 s y 6–15 s). Monte Carlo se nombra después de simular.
- Cada tema del recorrido (1.1 a 4.3) abre con `.hilo-entrada` (Venimos de / La pregunta de hoy) y cierra con `.hilo-salida` (Qué nos llevamos / Lo que queda pendiente →).
- `discretas` pasa antes de `inversa`. Puente Markov → sistemas dinámicos con $q_n = 0.05 + 0.55\,q_{n-1}$ (Guía 3 Ej. 4) y la heladera como ejemplo determinístico.
- Interactivos nuevos: `caja`, `trampaChi2`, `escalera`, `puenteFases`, `frontera`. Los interactivos se muestran antes de la teoría.

## Ronda 3 (2026-12-04): didáctica de fórmulas y gráficos

Pedido de Facundo: explicar cada término de las fórmulas, no usar símbolos antes de presentarlos, cortar párrafos largos (idea → cuenta → resultado), gráficos chicos al costado con animaciones en bucle y paso a paso que avancen solos. Planes de Claude, GPT y Gemini en `07-apunte/03-plan-*.md`; consenso en `07-apunte/03-consenso.md`.

- `anotada`: `.formula.anotada` con `\htmlClass{ta…th}{…}` y `<ul class="anotaciones">`; hover o toque enlaza término y explicación.
- `mini` + `js/figuras/<tipo>.js` (`alto`, `duracion`, `estatico`, `dibujar`): figuras en canvas que corren solo en pantalla y respetan `prefers-reduced-motion`. Layout `.con-figura` y `.figuras-fila`.
- `secuencia` reescrita: avanza sola según el largo del texto, pausa, volver y ▶▶; `data-guion` carga `js/guiones/<nombre>.js` (lcg, chi2, inversaEj11) con un gráfico sincronizado.
- Poisson: controles con nombre y significado; se corrigió el estimador de la fracción (dividía por todas las corridas, ahora por las que tuvieron alguna llegada).
- Antecedente 2023 (multiple choice justificado, tablas permitidas) en inicio, sin publicar el enunciado.
- Pendiente para después del 4/12: retratos de fase de la T7 y flechas en el clasificador, parcial 2023 resuelto en bifurcaciones, guiones de rechazo (Ej. 14, T3) y Markov, figura de falta de memoria.
