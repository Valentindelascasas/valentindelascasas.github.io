// ── Idioma ─────────────────────────────────────────────
// Recuerda el idioma elegido. La primera vez que alguien entra a la portada,
// si su navegador está en español, lo lleva a la versión en español.
const guardarIdioma = (l) => { try { localStorage.setItem("idioma", l); } catch (e) {} };
const leerIdioma = () => { try { return localStorage.getItem("idioma"); } catch (e) { return null; } };

document.querySelectorAll("[data-idioma]").forEach((a) =>
  a.addEventListener("click", () => guardarIdioma(a.dataset.idioma))
);

if (location.pathname === "/" && !leerIdioma()) {
  const prefiere = (navigator.languages || [navigator.language || ""]).join(",").toLowerCase();
  if (/^es\b|,es\b/.test(prefiere) && !/^en\b/.test(prefiere)) location.replace("/es/");
}

const selector = document.querySelector(".idioma");
if (selector) {
  const boton = selector.querySelector(".idioma__boton");
  const cerrar = () => { selector.classList.remove("abierto"); boton.setAttribute("aria-expanded", "false"); };
  boton.addEventListener("click", (e) => {
    e.stopPropagation();
    const abierto = selector.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", String(abierto));
  });
  document.addEventListener("click", (e) => { if (!selector.contains(e.target)) cerrar(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { cerrar(); boton.focus(); } });
}

// ── Menú en celular: ahí se muestra en mayúscula, así que va sin tildes
if (matchMedia("(max-width: 900px)").matches) {
  document.querySelectorAll(".nav__links > .nav__item > a").forEach((a) => {
    a.childNodes.forEach((n) => { if (n.nodeType === 3) n.textContent = n.textContent.normalize("NFD").replace(/[\u0300-\u0302\u0304-\u036f]/g, "").normalize("NFC"); });
  });
}

// ── Menú en celular ────────────────────────────────────
const toggle = document.querySelector(".nav__toggle");
const menu = document.getElementById("menu");
if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const abierto = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!abierto));
    menu.classList.toggle("abierto", !abierto);
  });
}

// ── Cintas: duplica el contenido para que el desplazamiento no tenga cortes
document.querySelectorAll(".cinta__pista").forEach((pista) => {
  pista.innerHTML += pista.innerHTML;
});

// ── Galería de proyecto: flechas ───────────────────────
document.querySelectorAll(".galeria").forEach((galeria) => {
  const pista = galeria.querySelector(".galeria__pista");
  const mover = (dir) => {
    const paso = pista.clientWidth * 0.8;
    const fin = pista.scrollWidth - pista.clientWidth - 2;
    if (dir > 0 && pista.scrollLeft >= fin) pista.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir < 0 && pista.scrollLeft <= 0) pista.scrollTo({ left: fin, behavior: "smooth" });
    else pista.scrollBy({ left: dir * paso, behavior: "smooth" });
  };
  // Sin flechas si todas las imágenes ya entran en pantalla
  const revisar = () => galeria.toggleAttribute("data-una", pista.scrollWidth <= pista.clientWidth + 2);
  addEventListener("load", revisar); addEventListener("resize", revisar);
  pista.querySelectorAll("img").forEach((im) => im.addEventListener("load", revisar));
  revisar();
  galeria.querySelector(".galeria__flecha--izq")?.addEventListener("click", () => mover(-1));
  galeria.querySelector(".galeria__flecha--der")?.addEventListener("click", () => mover(1));
  pista.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); mover(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); mover(-1); }
  });
});

// ── Carruseles de proyectos (página de Trabajos) ───────
document.querySelectorAll(".carrusel").forEach((carrusel) => {
  const pista = carrusel.querySelector(".carrusel__pista");
  const flechas = carrusel.querySelectorAll(".carrusel__flecha");
  if (!pista || !flechas.length) return;
  const paso = () => {
    const tarjeta = pista.querySelector(".proyecto-card");
    const gap = parseFloat(getComputedStyle(pista).columnGap) || 0;
    return tarjeta ? tarjeta.getBoundingClientRect().width + gap : pista.clientWidth;
  };
  const actualizar = () => {
    const fin = pista.scrollWidth - pista.clientWidth - 2;
    carrusel.toggleAttribute("data-sin-desborde", fin <= 0);
    flechas[0].disabled = pista.scrollLeft <= 2;
    flechas[1].disabled = pista.scrollLeft >= fin;
  };
  flechas.forEach((b) => b.addEventListener("click", () => pista.scrollBy({ left: Number(b.dataset.dir) * paso(), behavior: "smooth" })));
  pista.addEventListener("scroll", actualizar, { passive: true });
  pista.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); pista.scrollBy({ left: paso(), behavior: "smooth" }); }
    if (e.key === "ArrowLeft") { e.preventDefault(); pista.scrollBy({ left: -paso(), behavior: "smooth" }); }
  });
  addEventListener("resize", actualizar);
  actualizar();
});

// ── Formulario de contacto: abre el correo con el mensaje ya armado
const form = document.getElementById("form-consulta");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const [nombre, email, tipo, presupuesto, plazo] = (form.dataset.campos || "Name|Email|Type|Budget|Timeline").split("|");
    const asunto = `${form.dataset.asunto || "Project inquiry"} — ${d.get("tipo")} — ${d.get("nombre")}`;
    const lineas = [
      `${nombre}: ${d.get("nombre")}`,
      `${email}: ${d.get("email")}`,
      `${tipo}: ${d.get("tipo")}`,
    ];
    if (d.get("presupuesto")) lineas.push(`${presupuesto}: ${d.get("presupuesto")}`);
    if (d.get("plazo")) lineas.push(`${plazo}: ${d.get("plazo")}`);
    lineas.push("", d.get("mensaje"));
    window.location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(lineas.join("\n"))}`;
  });
}
