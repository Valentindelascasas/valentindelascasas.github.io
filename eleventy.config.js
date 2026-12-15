import { HtmlBasePlugin } from "@11ty/eleventy";
import yaml from "js-yaml";
import markdownIt from "markdown-it";

const md = markdownIt({ html: true, typographer: true });
const IDIOMAS = ["en", "es"];
// "2022—2024" -> 2024 ; 2019 -> 2019
const ultimoAnio = (a) => Number((String(a ?? "").match(/\d{4}/g) || [0]).pop());

export default function (eleventyConfig) {
  // Los datos del sitio se escriben en YAML (más fácil de editar que JSON)
  eleventyConfig.addDataExtension("yml,yaml", (contents) => yaml.load(contents));

  // Archivos que se copian tal cual al sitio publicado
  eleventyConfig.addPassthroughCopy("src/img");
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/fonts");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });

  // Ajusta los enlaces si el sitio vive en una subcarpeta (ej. usuario.github.io/portfolio)
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Todos los proyectos, ordenados por "orden" (menor primero) y luego por año
  eleventyConfig.addCollection("proyectos", (api) =>
    api
      .getFilteredByGlob("src/proyectos/*.md")
      .filter((p) => !p.data.oculto)
      .sort(
        (a, b) =>
          (a.data.orden ?? 999) - (b.data.orden ?? 999) ||
          ultimoAnio(b.data.anio) - ultimoAnio(a.data.anio)
      )
  );

  // ── Idiomas ─────────────────────────────────────────────
  // tr: si el valor tiene { en, es } devuelve el del idioma; si es un texto suelto, lo devuelve igual
  const tr = (valor, lang) =>
    valor && typeof valor === "object" && !Array.isArray(valor)
      ? valor[lang] ?? valor.en ?? valor.es ?? ""
      : valor ?? "";
  eleventyConfig.addFilter("tr", tr);

  // l: agrega /es al principio de un link interno cuando la página está en español
  eleventyConfig.addFilter("l", (url, lang) => {
    if (!url || lang !== "es" || !String(url).startsWith("/") || url.startsWith("/es/")) return url;
    return "/es" + url;
  });

  // alterna: la misma página en el otro idioma
  eleventyConfig.addFilter("alterna", (url, lang) =>
    lang === "es" ? url.replace(/^\/es(\/|$)/, "/") : "/es" + url
  );

  // campo: toma "rol_es" si estamos en español y existe; si no, "rol"
  eleventyConfig.addFilter("campo", (data, nombre, lang) =>
    tr((lang === "es" && data[nombre + "_es"]) || data[nombre], lang)
  );

  eleventyConfig.addFilter("md", (texto) => md.render(String(texto ?? "")));

  // ── Utilidades ──────────────────────────────────────────
  eleventyConfig.addFilter("deCategoria", (proyectos, cat) =>
    (proyectos || []).filter((p) => p.data.categoria === cat)
  );
  eleventyConfig.addFilter("catNombre", (id, cats, lang) =>
    tr((cats || []).find((c) => c.id === id)?.nombre ?? id, lang)
  );
  eleventyConfig.addFilter("catIndice", (id, cats) =>
    Math.max(1, (cats || []).findIndex((c) => c.id === id) + 1)
  );
  eleventyConfig.addFilter("dosDigitos", (n) => String(n).padStart(2, "0"));
  // Sin tildes en palabras en mayúscula (la Ñ se mantiene)
  const sinAcentos = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u0302\u0304-\u036f]/g, "").normalize("NFC");
  eleventyConfig.addFilter("mayus", (s) => sinAcentos(String(s ?? "").toLocaleUpperCase("es")));
  eleventyConfig.addTransform("mayusculas-sin-tildes", function (html) {
    if (!(this.page.outputPath || "").endsWith(".html")) return html;
    // Recorre solo el texto entre etiquetas (no scripts ni estilos) y quita la tilde de las palabras escritas todas en mayúscula
    return html.replace(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)|([^<]+)/g, (m, etiqueta, texto) =>
      etiqueta ? etiqueta : texto.replace(/[A-Za-zÀ-ÖØ-öø-ÿ]+/g, (pal) =>
        pal.length > 1 && pal === pal.toLocaleUpperCase("es") && pal !== pal.toLocaleLowerCase("es") ? sinAcentos(pal) : pal));
  });
  // Mayúsculas sin tildes (para títulos gigantes, donde la tilde choca con lo de arriba)
  eleventyConfig.addFilter("sinTildes", (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC"));
  eleventyConfig.addFilter("esExterno", (url) => /^https?:\/\//.test(String(url ?? "")));

  eleventyConfig.addGlobalData("idiomas", IDIOMAS);
  // Versión de cada publicación: obliga a los navegadores a bajar los estilos y scripts nuevos
  eleventyConfig.addGlobalData("version", String(Date.now()));

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
