"""Copia el material público de la cursada a `material/` con nombres limpios.

Uso:
    python -I herramientas/prepararMaterial.py "P:/FIUBA/Asignaturas/Simulacion 2C 2026"

Por qué una lista explícita: la carpeta de la cursada mezcla material de la cátedra con
archivos privados (transcripciones, TP, monografías de otros alumnos, inventarios). Solo se copia
lo que figura en MATERIAL_PUBLICO; cualquier archivo nuevo queda afuera hasta sumarlo acá.


"""

from __future__ import annotations

import shutil
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageOps

RAIZ_REPO = Path(__file__).resolve().parent.parent
DESTINO = RAIZ_REPO / "material"
ANCHO_MAXIMO_FOTO = 1800

# (ruta relativa a la carpeta de la cursada, ruta destino dentro de material/)
MATERIAL_PUBLICO: list[tuple[str, str]] = [
    ("08-recursos/Parcial 1C 2026 Parte 1.jpg", "parciales/parcial-2026-05-19-hoja-1.webp"),
    ("08-recursos/Parcial 1C 2026 Parte 2.jpg", "parciales/parcial-2026-05-19-hoja-2.webp"),
    ("08-recursos/Parcial 1C 2025.jpg", "parciales/parcial-2025-05-26.webp"),
    ("03-clases/pdfs/Presentación de la materia.pdf", "slides/00-presentacion-de-la-materia.pdf"),
    ("03-clases/pdfs/Teórica 1 Introduccion a la Simulacion.pdf", "slides/01-introduccion-a-la-simulacion.pdf"),
    ("03-clases/pdfs/Teórica 2 Simulacion eventos aleatorios.pdf", "slides/02-simulacion-eventos-aleatorios.pdf"),
    ("03-clases/pdfs/Teórica 3 Generación de variables continuas y discretas.pdf", "slides/03-generacion-de-variables.pdf"),
    ("03-clases/pdfs/Teórica 4 - Procesos estocásticos (Poisson).pdf", "slides/04-procesos-estocasticos-poisson.pdf"),
    ("03-clases/pdfs/Teórica 5 - Cadenas de Markov.pdf", "slides/05-cadenas-de-markov.pdf"),
    ("03-clases/pdfs/Teórica 6 - Sistemas dinámicos.pdf", "slides/06-sistemas-dinamicos.pdf"),
    ("03-clases/pdfs/Teórica 7 - Sist dinámicos nolineales.pdf", "slides/07-sistemas-dinamicos-no-lineales.pdf"),
    ("03-clases/pdfs/Teórica 8 - Bifurcaciones.pdf", "slides/08-bifurcaciones.pdf"),
    ("03-clases/pdfs/Teórica 9 - Sistemas Caóticos.pdf", "slides/09-sistemas-caoticos.pdf"),
    ("03-clases/pdfs/Teórica 10 - Simulacion eventos discretos.pdf", "slides/10-eventos-discretos.pdf"),
    ("03-clases/pdfs/Teórica 11 Colas MM1.pdf", "slides/11-colas-mm1.pdf"),
    ("03-clases/pdfs/Teórica 12 Colas MM1 y MM1K.pdf", "slides/12-colas-mm1k.pdf"),
    ("03-clases/pdfs/Teórica 13 Colas multiservers.pdf", "slides/13-colas-multiservidor.pdf"),
    ("03-clases/pdfs/1_Clase1_Introduccion.pdf", "practicas/p01-introduccion.pdf"),
    ("03-clases/pdfs/2_Clase1_Repaso_Probabilidad.pdf", "practicas/p01-repaso-probabilidad.pdf"),
    ("04-guias/Simulacion_guia_0.pdf", "guias/guia-0-repaso-probabilidad.pdf"),
    ("04-guias/Guía 1 - Generación de números al azar y test de aleatoriedad.pdf", "guias/guia-1-generadores-y-tests.pdf"),
    ("04-guias/Guía 2 - Procesos estocásticos y Procesos de Poisson.pdf", "guias/guia-2-procesos-y-poisson.pdf"),
    ("04-guias/Guía 3 - Cadenas de Markov.pdf", "guias/guia-3-cadenas-de-markov.pdf"),
    ("04-guias/Guía 4 - Sistemas Dinámicos.pdf", "guias/guia-4-sistemas-dinamicos.pdf"),
    ("04-guias/Guía 6 - Teoría de Colas.pdf", "guias/guia-6-teoria-de-colas.pdf"),
    ("01-programa-y-calendario/Cronograma_2C_2026_V3.pdf", "programa/cronograma-2c-2026.pdf"),
]


def convertirFotoAWebp(origen: Path, destino: Path) -> None:
    with Image.open(origen) as foto:
        foto = ImageOps.exif_transpose(foto)  # respeta la orientación antes de descartar EXIF
        foto = foto.convert("RGB")
        if foto.width > ANCHO_MAXIMO_FOTO:
            alto = round(foto.height * ANCHO_MAXIMO_FOTO / foto.width)
            foto = foto.resize((ANCHO_MAXIMO_FOTO, alto), Image.LANCZOS)
        foto.save(destino, "WEBP", quality=82, method=6)  # sin exif=: sale sin metadatos


def buscarArchivo(carpetaCursada: Path, rutaRelativa: str) -> Path | None:
    """Encuentra el archivo aunque el nombre en disco use tildes descompuestas (NFD)."""
    ruta = carpetaCursada / rutaRelativa
    if ruta.exists():
        return ruta
    buscado = unicodedata.normalize("NFC", ruta.name)
    for candidato in ruta.parent.glob("*"):
        if unicodedata.normalize("NFC", candidato.name) == buscado:
            return candidato
    return None


def copiarMaterial(carpetaCursada: Path) -> None:
    faltantes = []
    for rutaOrigen, rutaDestino in MATERIAL_PUBLICO:
        origen = buscarArchivo(carpetaCursada, rutaOrigen)
        destino = DESTINO / rutaDestino
        if origen is None:
            faltantes.append(rutaOrigen)
            continue
        destino.parent.mkdir(parents=True, exist_ok=True)
        if destino.suffix == ".webp":
            convertirFotoAWebp(origen, destino)
        else:
            shutil.copyfile(origen, destino)
        print(f"ok  {rutaDestino}  ({destino.stat().st_size / 1024:.0f} KB)")
    if faltantes:
        print("\nNo se encontraron:", *faltantes, sep="\n  ")
        sys.exit(1)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(2)
    copiarMaterial(Path(sys.argv[1]))
