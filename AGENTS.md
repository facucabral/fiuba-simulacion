# Acuerdos del repositorio

Apuntes interactivos de Simulación (FIUBA, TB028, cátedra Caiafa, 2C 2026). Misma arquitectura y estética que `fiuba-computacion-cuantica`. Se publican en `facucabral.me/fiuba/simulacion/` copiando el sitio a `Portfolio/public/fiuba/simulacion/`.

## Contexto

- **Antes de crear o modificar contenido, leer `P:/GitHub/ConfiguracionIA/memoria/apuntes-fiuba.md`** (guía común de los apuntes FIUBA: proceso, cómo explicar, gráficos, examen, privacidad). Cada pedido o aprendizaje nuevo que sirva para todos los apuntes se agrega ahí; lo propio de esta materia, en `docs/contexto.md`.

- Leer `docs/contexto.md` antes de cambiar algo.
- Material de la cursada (privado): `P:/FIUBA/Asignaturas/Simulacion 2C 2026`. Ahí están las transcripciones, el mapa de fuentes de Gemini y el consenso de las tres propuestas (`07-apunte/`).
- No copiar al repo transcripciones, TP, monografías de otros alumnos ni datos personales. `fuentes-privadas/` y `colaboracion/` están en `.gitignore`.

## Código

- Español en nombres, camelCase en funciones y variables. Sitio estático sin compilación (HTML, CSS, módulos ES). KaTeX 0.16.9 y PDF.js 3.11.174 desde cdnjs.
- Colores solo como tokens en `css/base.css`; piezas propias de Simulación en `css/simulacion.css`.
- Un tema = entrada en `js/rutas.js` + `paginas/<id>.html`. Un interactivo = `js/widgets/<nombre>.js` con `export function montar(contenedor)`.
- Matemática compartida y testeable en `js/nucleo/` (`lineal.js`, `estadistica.js`, `graficos.js`).
- Todo número publicado se verifica en `pruebas/resultados.test.js`.

## Comandos

- Servir: `python -m http.server 5173`.
- Pruebas: `npm test`.
- Material: `python herramientas/prepararMaterial.py "P:/FIUBA/Asignaturas/Simulacion 2C 2026"` (lista explícita de PDFs públicos).
- Portafolio: `python -I herramientas/copiarAlPortafolio.py ../Portfolio` (revisar que apunte a `fiuba/simulacion`).
