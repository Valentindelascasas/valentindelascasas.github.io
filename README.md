# Portfolio — Valentin de las Casas

Sitio publicado en **https://valentindelascasas.github.io** (y en tu dominio cuando lo conectes).

El sitio está en **dos idiomas**: inglés (`/`) y español (`/es/`). El botón EN/ES de arriba a la derecha lleva a la misma página en el otro idioma. La primera vez que alguien entra, si su navegador está en español, ve la versión en español.

Cada vez que guardás un cambio en este repositorio, GitHub vuelve a armar y publicar el sitio solo. Tarda 1 o 2 minutos. Podés ver el avance en la pestaña **Actions** (verde = publicado, rojo = hubo un error).

---

## Opción A: editar con formularios (la más fácil)

1. Entrá a **https://app.pagescms.org** y tocá *Sign in with GitHub*.
2. Elegí el repositorio `valentindelascasas.github.io`.
3. Vas a ver dos secciones:
   - **Proyectos**: crear, editar u ocultar proyectos, subir portada y galería.
   - **Datos generales**: email, textos de la franja de arriba, "Available" sí/no.
4. Tocá **Save** y listo: en un par de minutos se ve en la web.

## Opción B: editar desde GitHub

### Agregar un proyecto nuevo

1. **Subí las imágenes.** Entrá a la carpeta `src/img/proyectos/`, tocá *Add file → Upload files* y subilas dentro de una carpeta con el nombre del proyecto. Para crear la carpeta, escribí el nombre seguido de `/` en el cuadro de nombre (ej.: `mi-proyecto/portada.jpg`).
2. **Creá la ficha.** Entrá a `src/proyectos/`, tocá *Add file → Create new file* y ponele un nombre en minúsculas y sin espacios, terminado en `.md` (ej.: `mi-proyecto.md`). Ese nombre va a ser la dirección: `/proyectos/mi-proyecto/`.
3. Pegá este modelo y completalo:

```
---
titulo: "Mi Proyecto"
categoria: comics          # comics, videogames o animations
cliente: "Editorial X"
anio: 2026
rol: "Concept Art"                # en inglés
rol_es: "Concept art"             # opcional, en español
portada: "/img/proyectos/mi-proyecto/portada.jpg"
etiqueta: ""               # opcional, ej. "REFERENCE ART"
galeria:
  - "/img/proyectos/mi-proyecto/01.jpg"
  - "/img/proyectos/mi-proyecto/02.jpg"
orden: 7                   # menor número = aparece primero
texto_es: |
  Acá va la descripción en español.

  Dejá una línea en blanco entre párrafos (con dos espacios al principio de cada línea).
---
Here goes the description in English. It can have several paragraphs.

Leave a blank line between paragraphs.
```

Si no escribís `texto_es`, la versión en español muestra el texto en inglés.

4. Tocá **Commit changes**.

### Cambiar textos generales

| Qué querés cambiar | Archivo |
|---|---|
| Email, link de Fondo de Ojos, franja de datos, "Available" | `src/_data/site.yml` |
| Portada de inicio, "ART IN MOTION", las 8 obras, servicios | `src/_data/inicio.yml` |
| Textos fijos de menús, botones, formulario y títulos (inglés y español) | `src/_data/i18n.yml` |
| Trayectoria / CV de la página About | `src/_data/trayectoria.yml` |
| Nombres de las categorías | `src/_data/categorias.yml` |

Abrí el archivo, tocá el lápiz (✏️), cambiá el texto y después **Commit changes**.

En estos archivos, un texto con `en:` y `es:` debajo tiene una versión por idioma. Un texto suelto se usa igual en los dos.

### Reemplazar una ilustración existente

Subí la imagen nueva **con el mismo nombre** en la misma carpeta (GitHub la reemplaza). Las imágenes del sitio están en `src/img/`.

## Consejos para las imágenes

- Formato **JPG** para ilustraciones a color y **PNG** solo si necesitás transparencia.
- Ancho de unos **2000 px** como máximo y menos de **1 MB** cada una (por ejemplo con https://squoosh.app), así la web carga rápido.
- Nombres sin espacios ni tildes: `tejito-01.jpg`, no `Tejito final (1).jpg`.

## Ocultar un proyecto sin borrarlo

En su ficha agregá la línea `oculto: true`.

## Si algo sale mal

En **Actions**, abrí la ejecución en rojo y leé el error. Casi siempre es una comilla o un `:` de más en un archivo `.yml` o en el encabezado de un proyecto. También podés volver atrás: en el archivo, tocá *History* y restaurá la versión anterior.

---

## Para quien programe

- Generador: [Eleventy](https://www.11ty.dev/) 3. Plantillas Nunjucks en `src/_includes/paginas`; cada página se genera en inglés (`src/*.njk`) y en español (`src/es/*.njk`).
- Local: `npm install` y `npm start` → http://localhost:8080
- Publicación: `.github/workflows/publicar.yml` (GitHub Pages con Actions).
- Dominio propio: crear `src/CNAME` con el dominio (ej. `valentindelascasas.com`) y configurar el DNS.
