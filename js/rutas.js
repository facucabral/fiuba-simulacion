/**
 * Mapa de contenidos. Cada página es un fragmento HTML en `paginas/<id>.html`.
 * Agregar un tema = sumar una entrada acá y crear su fragmento; el índice, la búsqueda,
 * el progreso y la navegación anterior/siguiente salen de esta lista.
 *
 * `parcial: true` marca los temas que entran en el recuperatorio del 4/12 (mismo corte que el parcial del 9/10).
 */

export const grupos = [
  { id: "comenzar", titulo: "Comenzar", color: "--acento" },
  { id: "practica", titulo: "Práctica para el recuperatorio", color: "--u-practica" },
  { id: "intro", titulo: "1 · Introducción", color: "--u-intro" },
  { id: "aleatorio", titulo: "2 · Números y variables aleatorias", color: "--u-aleatorio" },
  { id: "procesos", titulo: "3 · Procesos estocásticos", color: "--u-procesos" },
  { id: "dinamica", titulo: "4 · Sistemas dinámicos", color: "--u-dinamica" },
  { id: "colas", titulo: "5 · Eventos discretos y colas", color: "--u-colas" },
  { id: "material", titulo: "Material de la cátedra", color: "--u-material" },
];

export const paginas = [
  { id: "inicio", grupo: "comenzar", titulo: "Inicio", resumen: "Qué entra el 4/12, cómo es el examen y la ruta de estudio.", claves: "recuperatorio parcial fecha formato ruta plan" },

  { id: "mi-practica", grupo: "practica", titulo: "Tu práctica", resumen: "Todo lo que hay para practicar y cuánto llevás hecho.", claves: "practica progreso resueltos avance" },
  { id: "machete", grupo: "practica", titulo: "Machete del recuperatorio", resumen: "Fórmulas, recetas y los errores que marca la cátedra, en una página.", claves: "machete resumen formulas tabla errores cheatsheet" },
  { id: "ejercicios", grupo: "practica", titulo: "Ejercicios de guía resueltos", resumen: "Los ejercicios de cuenta de las guías 1 a 4, paso a paso.", claves: "guia ejercicios resueltos lcg chi poisson markov autovalores", amplia: true },
  { id: "parciales", grupo: "practica", titulo: "Parciales anteriores resueltos", resumen: "Los parciales de 1C 2026 y 1C 2025 de la cátedra, resueltos, y lo que se repite.", claves: "parcial anterior 2026 2025 resuelto examen real inversa markov ergodicidad lineal" },
  { id: "simulacro", grupo: "practica", titulo: "Simulacro de recuperatorio", resumen: "Un examen propio con el formato del 9/10 y su resolución.", claves: "simulacro parcial examen modelo resolucion" },
  { id: "quiz", grupo: "practica", titulo: "Quiz por tema", resumen: "Preguntas rápidas con explicación para fijar conceptos.", claves: "quiz preguntas test verdadero falso" },

  { id: "que-es-simular", grupo: "intro", numero: "1.1", titulo: "¿Qué es simular?", resumen: "Simulamos una caja de supermercado con una recta de 0 a 1, sin fórmulas.", claves: "simulacion modelo deterministico estocastico montecarlo introduccion", parcial: true },
  { id: "probabilidad", grupo: "intro", numero: "1.2", titulo: "Probabilidad para simular", resumen: "Lo que ya usamos en la caja, con nombre: variables, densidad, acumulada y por qué promediar funciona.", claves: "probabilidad variable aleatoria distribucion esperanza varianza exponencial poisson binomial tcl", parcial: true },

  { id: "generadores", grupo: "aleatorio", numero: "2.1", titulo: "Generadores pseudoaleatorios", resumen: "Von Neumann, congruencial lineal, Teorema A, RANDU y Mersenne Twister.", claves: "lcg congruencial lineal lehmer hull dobell teorema a periodo randu mersenne twister von neumann semilla", parcial: true },
  { id: "tests", grupo: "aleatorio", numero: "2.2", titulo: "Tests de aleatoriedad", resumen: "Chi cuadrado a mano, Kolmogorov-Smirnov y tests empíricos.", claves: "chi cuadrado chi2 kolmogorov smirnov ks test hipotesis grados libertad espectral serial", parcial: true },
  { id: "discretas", grupo: "aleatorio", numero: "2.3", titulo: "Variables discretas", resumen: "La recta 0–1 del primer tema, formalizada: cortes, acumulada en escalera, urnas y binomial.", claves: "discreta urna moneda binomial bernoulli intervalo", parcial: true },
  { id: "inversa", grupo: "aleatorio", numero: "2.4", titulo: "Transformada inversa", resumen: "De una uniforme a cualquier distribución invirtiendo la acumulada.", claves: "transformada inversa acumulada exponencial pareto weibull laplace generar variable continua", parcial: true },
  { id: "rechazo", grupo: "aleatorio", numero: "2.5", titulo: "Aceptación y rechazo", resumen: "Rechazo I y II, la constante c y la superposición.", claves: "aceptacion rechazo constante c superposicion composicion gaussiana", parcial: true },

  { id: "poisson", grupo: "procesos", numero: "3.1", titulo: "Procesos estocásticos y Poisson", resumen: "Procesos aleatorios, Poisson, exponencial, falta de memoria, unión y separación.", claves: "proceso estocastico aleatorio poisson exponencial memoria tasa lambda interarribo union separacion thinning iid", parcial: true },
  { id: "markov", grupo: "procesos", numero: "3.2", titulo: "Cadenas de Markov", resumen: "Matriz de transición, P^n, estado estacionario y clasificación de estados.", claves: "markov cadena matriz transicion estacionario equilibrio pi autovalor recurrente transitorio absorbente ergodica irreducible periodica pagerank", parcial: true },

  { id: "fases", grupo: "dinamica", numero: "4.1", titulo: "De Markov a los sistemas dinámicos", resumen: "La regla p(n) = p(n−1)P ya es un sistema dinámico. Espacio de fases, orden y reducción a primer orden.", claves: "espacio fases atractor cuenca ciclo limite orden autonomo lineal reduccion primer orden fibonacci clock", parcial: true },
  { id: "lineales-discretos", grupo: "dinamica", numero: "4.2", titulo: "Sistemas lineales discretos", resumen: "Punto fijo, autovalores y clasificación con |λ| frente a 1.", claves: "lineal discreto ecuacion diferencias punto fijo equilibrio autovalor modulo saddle espiral", parcial: true },
  { id: "lineales-continuos", grupo: "dinamica", numero: "4.3", titulo: "Sistemas lineales continuos", resumen: "Equilibrio y clasificación con el signo de la parte real.", claves: "lineal continuo ecuacion diferencial parte real autovalor equilibrio clasificacion", parcial: true },
  { id: "no-lineales", grupo: "dinamica", numero: "4.4", titulo: "No lineales: linealizar y simular", resumen: "Jacobiana en el equilibrio, Euler, Runge-Kutta, logística y Lotka-Volterra.", claves: "no lineal jacobiana linealizacion euler runge kutta rk4 logistico lotka volterra sir" },
  { id: "bifurcaciones", grupo: "dinamica", numero: "4.5", titulo: "Bifurcaciones", resumen: "Saddle-node, transcrítica, pitchfork, Hopf y duplicación de período.", claves: "bifurcacion saddle node transcritica pitchfork hopf histeresis periodo" },
  { id: "caos", grupo: "dinamica", numero: "4.6", titulo: "Caos", resumen: "Mapa logístico, sensibilidad a condiciones iniciales, Lyapunov y Lorenz.", claves: "caos caotico logistico lyapunov lorenz mariposa poincare bendixson" },

  { id: "eventos-discretos", grupo: "colas", numero: "5.1", titulo: "Simulación de eventos discretos", resumen: "Reloj, lista de eventos y SimPy.", claves: "eventos discretos des simpy reloj lista eventos heap" },
  { id: "colas", grupo: "colas", numero: "5.2", titulo: "Teoría de colas", resumen: "Kendall, Little, M/M/1, M/M/1/K y M/M/c.", claves: "colas kendall little mm1 mm1k mmc erlang utilizacion rho" },

  { id: "material", grupo: "material", titulo: "Biblioteca", resumen: "Slides, guías y cronograma: ver, abrir o descargar.", claves: "pdf slides guias material descargar teoricas" },
  { id: "acerca", grupo: "material", titulo: "Fuentes y créditos", resumen: "De dónde sale cada cosa y cómo colaborar.", claves: "creditos fuentes bibliografia catedra" },
];

export const buscarGrupo = (id) => grupos.find((grupo) => grupo.id === id);

export const buscarPagina = (id) => paginas.find((pagina) => pagina.id === id);

export const indiceDePagina = (id) => paginas.findIndex((pagina) => pagina.id === id);
