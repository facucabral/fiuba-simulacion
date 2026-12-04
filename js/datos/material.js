/**
 * Material de la cátedra publicado en `material/`. Lo genera herramientas/prepararMaterial.py.
 * `paginas` es informativo (se muestra en la biblioteca). `tema` enlaza con la página que lo explica.
 */
export const categorias = [
  { id: "slides", titulo: "Teóricas", descripcion: "Las diapositivas de César Caiafa, en el orden de la cursada 2C 2026." },
  { id: "guias", titulo: "Guías de ejercicios", descripcion: "Las guías de la práctica (Marcelo Benítez). No hay guía 5: la de colas se llama guía 6." },
  { id: "practicas", titulo: "Prácticas", descripcion: "Presentaciones de las clases prácticas que están publicadas." },
  { id: "programa", titulo: "Programa", descripcion: "Cronograma oficial del cuatrimestre." },
  { id: "parciales", titulo: "Enunciados de parciales", descripcion: "Fotos de los enunciados. Las resoluciones están en Parciales anteriores resueltos." },
];

export const material = [
  { id: "t00", categoria: "slides", titulo: "Presentación de la materia", archivo: "slides/00-presentacion-de-la-materia.pdf", paginas: 5, tema: "inicio" },
  { id: "t01", categoria: "slides", titulo: "Teórica 1 · Introducción a la simulación", archivo: "slides/01-introduccion-a-la-simulacion.pdf", paginas: 29, tema: "que-es-simular" },
  { id: "t02", categoria: "slides", titulo: "Teórica 2 · Simulación de eventos aleatorios", archivo: "slides/02-simulacion-eventos-aleatorios.pdf", paginas: 20, tema: "generadores" },
  { id: "t03", categoria: "slides", titulo: "Teórica 3 · Generación de variables continuas y discretas", archivo: "slides/03-generacion-de-variables.pdf", paginas: 15, tema: "inversa" },
  { id: "t04", categoria: "slides", titulo: "Teórica 4 · Procesos estocásticos (Poisson)", archivo: "slides/04-procesos-estocasticos-poisson.pdf", paginas: 22, tema: "poisson" },
  { id: "t05", categoria: "slides", titulo: "Teórica 5 · Cadenas de Markov", archivo: "slides/05-cadenas-de-markov.pdf", paginas: 21, tema: "markov" },
  { id: "t06", categoria: "slides", titulo: "Teórica 6 · Sistemas dinámicos", archivo: "slides/06-sistemas-dinamicos.pdf", paginas: 22, tema: "fases" },
  { id: "t07", categoria: "slides", titulo: "Teórica 7 · Sistemas dinámicos no lineales", archivo: "slides/07-sistemas-dinamicos-no-lineales.pdf", paginas: 27, tema: "no-lineales" },
  { id: "t08", categoria: "slides", titulo: "Teórica 8 · Bifurcaciones", archivo: "slides/08-bifurcaciones.pdf", paginas: 27, tema: "bifurcaciones" },
  { id: "t09", categoria: "slides", titulo: "Teórica 9 · Sistemas caóticos", archivo: "slides/09-sistemas-caoticos.pdf", paginas: 22, tema: "caos" },
  { id: "t10", categoria: "slides", titulo: "Teórica 10 · Simulación de eventos discretos", archivo: "slides/10-eventos-discretos.pdf", paginas: 18, tema: "eventos-discretos" },
  { id: "t11", categoria: "slides", titulo: "Teórica 11 · Colas M/M/1", archivo: "slides/11-colas-mm1.pdf", paginas: 18, tema: "colas" },
  { id: "t12", categoria: "slides", titulo: "Teórica 12 · Colas M/M/1 y M/M/1/K", archivo: "slides/12-colas-mm1k.pdf", paginas: 6, tema: "colas" },
  { id: "t13", categoria: "slides", titulo: "Teórica 13 · Colas multiservidor", archivo: "slides/13-colas-multiservidor.pdf", paginas: 23, tema: "colas" },

  { id: "g0", categoria: "guias", titulo: "Guía 0 · Repaso de probabilidad", archivo: "guias/guia-0-repaso-probabilidad.pdf", paginas: 3, tema: "probabilidad" },
  { id: "g1", categoria: "guias", titulo: "Guía 1 · Números al azar y tests de aleatoriedad", archivo: "guias/guia-1-generadores-y-tests.pdf", paginas: 5, tema: "generadores" },
  { id: "g2", categoria: "guias", titulo: "Guía 2 · Procesos estocásticos y Poisson", archivo: "guias/guia-2-procesos-y-poisson.pdf", paginas: 4, tema: "poisson" },
  { id: "g3", categoria: "guias", titulo: "Guía 3 · Cadenas de Markov", archivo: "guias/guia-3-cadenas-de-markov.pdf", paginas: 4, tema: "markov" },
  { id: "g4", categoria: "guias", titulo: "Guía 4 · Sistemas dinámicos", archivo: "guias/guia-4-sistemas-dinamicos.pdf", paginas: 7, tema: "lineales-discretos" },
  { id: "g6", categoria: "guias", titulo: "Guía 6 · Teoría de colas", archivo: "guias/guia-6-teoria-de-colas.pdf", paginas: 5, tema: "colas" },

  { id: "p01", categoria: "practicas", titulo: "Práctica 1 · Introducción (régimen y fechas)", archivo: "practicas/p01-introduccion.pdf", paginas: 9, tema: "inicio" },
  { id: "p01b", categoria: "practicas", titulo: "Práctica 1 · Repaso de probabilidad", archivo: "practicas/p01-repaso-probabilidad.pdf", paginas: 28, tema: "probabilidad" },

  { id: "crono", categoria: "programa", titulo: "Cronograma 2C 2026 (V3)", archivo: "programa/cronograma-2c-2026.pdf", paginas: 2, tema: "inicio" },
  { id: "p2026a", categoria: "parciales", tipo: "imagen", titulo: "Parcial 1C 2026 · 19/05/2026 (hoja 1)", archivo: "parciales/parcial-2026-05-19-hoja-1.webp", tema: "parciales" },
  { id: "p2026b", categoria: "parciales", tipo: "imagen", titulo: "Parcial 1C 2026 · 19/05/2026 (hoja 2)", archivo: "parciales/parcial-2026-05-19-hoja-2.webp", tema: "parciales" },
  { id: "p2025", categoria: "parciales", tipo: "imagen", titulo: "Parcial 1C 2025 · 26/05/2025", archivo: "parciales/parcial-2025-05-26.webp", tema: "parciales" },
];

export const buscarMaterial = (id) => material.find((item) => item.id === id);
export const rutaMaterial = (item) => `material/${item.archivo}`;
