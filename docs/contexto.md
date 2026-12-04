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

- Machete en PDF (`herramientas/generarMachetePdf.ps1`, adaptar rutas).
- Reducir el peso de los PDFs de las teóricas.
- Si aparece el enunciado del parcial del 9/10, agregarlo resuelto.

## Ronda 2 (2026-12-03): recorrido desde cero

Pedido de Facundo: el apunte se leía como repaso para quien cursó. Tres propuestas independientes (Claude, GPT-6.2 Sol en Codex, Gemini en Antigravity) en `07-apunte/02-plan-*.md`; consenso en `07-apunte/02-consenso.md`.

- Ejemplo conductor: la caja del supermercado (80/20, demoras 0–5 s y 6–15 s). Monte Carlo se nombra después de simular.
- Cada tema del recorrido (1.1 a 4.3) abre con `.hilo-entrada` (Venimos de / La pregunta de hoy) y cierra con `.hilo-salida` (Qué nos llevamos / Lo que queda pendiente →).
- `discretas` pasa antes de `inversa`. Puente Markov → sistemas dinámicos con $q_n = 0.05 + 0.55\,q_{n-1}$ (Guía 3 Ej. 4) y la heladera como ejemplo determinístico.
- Interactivos nuevos: `caja`, `trampaChi2`, `escalera`, `puenteFases`, `frontera`. Los interactivos se muestran antes de la teoría.

## Tanda del 4/12 (anotaciones de Facundo, corregidas juntas)

- Parciales: foto desplegable, enunciado en LaTeX y cada punto con un guion (`parcialInversa`, `parcialMarkov`, `parcialPlano` con `data-sistema`, `parcialTriangulo`, `parcialBifurcacion`; base común en `js/guiones/base.js` con `data-etapas`).
- `anotada`: `pointer-events: none` en los `.vlist` de KaTeX para que el denominador responda al mouse.
- Tests: grados de libertad en criollo y figura `histogramaD2` (500 tandas de un dado perfecto: promedio ≈ gl, ≈ 5 % pasa t).
- Discretas: Bernoulli antes de la binomial, fórmula anotada, tabla n = 3, p = 0.2 y figura `binomialDosFormas`.
- λ como tasa en 1.2 y 2.4, exponencial anotada y deslizadores con nombre.
- Rechazo: es exacto, compromiso al elegir f_Y, colas; figuras `rechazoCaja`, `rechazoNormal`, `superposicion` y guion `rechazoT3`.
- Gesto "seguir tirando" al final de cada tema (`js/nucleo/tirarSiguiente.js`).
- Semillas de `azar()`: usar números lejanos (1234 y 98765), no consecutivos: 11 y 13 dan secuencias correlacionadas.

## Ronda 3 (2026-12-04): didáctica de fórmulas y gráficos

Pedido de Facundo: explicar cada término de las fórmulas, no usar símbolos antes de presentarlos, cortar párrafos largos (idea → cuenta → resultado), gráficos chicos al costado con animaciones en bucle y paso a paso que avancen solos. Planes de Claude, GPT y Gemini en `07-apunte/03-plan-*.md`; consenso en `07-apunte/03-consenso.md`.

- `anotada`: `.formula.anotada` con `\htmlClass{ta…th}{…}` y `<ul class="anotaciones">`; hover o toque enlaza término y explicación.
- `mini` + `js/figuras/<tipo>.js` (`alto`, `duracion`, `estatico`, `dibujar`): figuras en canvas que corren solo en pantalla y respetan `prefers-reduced-motion`. Layout `.con-figura` y `.figuras-fila`.
- `secuencia` reescrita: avanza sola según el largo del texto, pausa, volver y ▶▶; `data-guion` carga `js/guiones/<nombre>.js` (lcg, chi2, inversaEj11) con un gráfico sincronizado.
- Poisson: controles con nombre y significado; se corrigió el estimador de la fracción (dividía por todas las corridas, ahora por las que tuvieron alguna llegada).
- Antecedente 2023 (multiple choice justificado, tablas permitidas) en inicio, sin publicar el enunciado.
- Pendiente para después del 4/12: retratos de fase de la T7 y flechas en el clasificador, parcial 2023 resuelto en bifurcaciones, guiones de rechazo (Ej. 14, T3) y Markov, figura de falta de memoria.
