# Simulación · FIUBA (TB028)

Apuntes interactivos de **Simulación (TB028 · 75.26 / 95.19)** de la Facultad de Ingeniería de la UBA, **cátedra de César Federico Caiafa** (práctica: Marcelo Benítez), cursada del **2.º cuatrimestre de 2026**. Teoría ordenada como la da la cátedra, simuladores para tocar, ejercicios de guía resueltos paso a paso, un simulacro y todo el material en un solo lugar.

> Otras cátedras de Simulación ordenan y evalúan distinto. Si cursás con otra, usalo como apoyo.

### 👉 [Abrir los apuntes](https://facucabral.me/fiuba/simulacion/?utm_source=FIUBA-Repos&utm_medium=Readme)

Funcionan en la compu y en el celular, sin instalar nada.

## Qué hay adentro

| | |
|---|---|
| **Un recorrido desde cero** | 17 temas hilados con un ejemplo conductor (la caja de un supermercado): cada uno abre con “Venimos de… / La pregunta de hoy” y cierra con la pregunta que resuelve el siguiente. Primero la intuición y un interactivo, después la versión de la cátedra y la receta para el parcial. |
| **13 interactivos** | Un punto por cliente (la recta 0–1), reloj del LCG con el Teorema A, “los mismos números en otro orden” (por qué χ² no alcanza), test χ² paso a paso, escalera discreta → acumulada, transformada inversa, aceptación y rechazo, llegadas de Poisson, cadena de Markov, del tiempo al espacio de fases, clasificador de equilibrios, λᵗ contra e^{λt} y el mapa logístico. |
| **Fórmulas y gráficos que se explican** | Cada fórmula importante marca sus términos (pasá el mouse o tocá uno y se ilumina su explicación). Mini gráficos animados al lado del texto (discreta y continua, acumulada e inversa, esperanza, varianza, suma contra integral, ley de grandes números, TCL, cuadrados medios, el LCG como reloj, cómo leer pares, la lógica del test, urnas y monedas). Los paso a paso avanzan solos con un gráfico sincronizado, y se pueden pausar o volver. |
| **25 ejercicios de guía resueltos** | Guías 1 a 4, con la resolución que se abre de a un paso y marca de “resuelto”. |
| **Parciales anteriores resueltos** | Los parciales de la cátedra de 1C 2026 y 1C 2025, con resolución y lo que se repite. El machete está ordenado según ese formato. |
| **Simulacro** | Cinco ejercicios con el alcance del parcial, con resolución. |
| **Machete y quiz** | Todo en una página (imprimible) y 29 preguntas con explicación. |
| **Biblioteca** | Teóricas, guías y cronograma para ver, abrir o descargar. |

## Correr en local

```
python -m http.server 5173
```

y abrir http://localhost:5173. Pruebas de los números publicados: `npm test`.

## Créditos

El material de la cátedra pertenece a sus autores. Las explicaciones, los interactivos, las resoluciones y el simulacro son propios. Hecho por [Facundo Cabral](https://facucabral.me).
