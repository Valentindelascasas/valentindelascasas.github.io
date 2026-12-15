import { HtmlBasePlugin } from "@11ty/eleventy";
import yaml from "js-yaml";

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
          (b.data.anio ?? 0) - (a.data.anio ?? 0)
      )
  );

  eleventyConfig.addFilter("deCategoria", (proyectos, cat) =>
    (proyectos || []).filter((p) => p.data.categoria === cat)
  );
  // Nombre y número de una categoría a partir de su id
  eleventyConfig.addFilter("catNombre", (id, cats) => (cats || []).find((c) => c.id === id)?.nombre ?? id);
  eleventyConfig.addFilter("catIndice", (id, cats) => Math.max(1, (cats || []).findIndex((c) => c.id === id) + 1));
  eleventyConfig.addFilter("dosDigitos", (n) => String(n).padStart(2, "0"));
  eleventyConfig.addFilter("mayus", (s) => String(s ?? "").toUpperCase());

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
