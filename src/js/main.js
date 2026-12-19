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

// Visor de imágenes de proyecto: click en una imagen la amplía; flechas para pasar; click afuera o Esc cierra
const visor = document.querySelector(".visor");
if (visor) {
  const imgs = [...document.querySelectorAll(".proyecto-info__imagen img, .galeria__item img")];
  const grande = visor.querySelector(".visor__img");
  let actual = 0, previo = null;
  visor.toggleAttribute("data-una", imgs.length < 2);
  const mostrar = (i) => {
    actual = (i + imgs.length) % imgs.length;
    grande.src = imgs[actual].currentSrc || imgs[actual].src;
    grande.alt = imgs[actual].alt || "";
    grande.style.animation = "none"; void grande.offsetWidth; grande.style.animation = "";
  };
  const abrir = (i) => {
    previo = document.activeElement;
    mostrar(i); visor.hidden = false; document.body.classList.add("visor-abierto");
    visor.querySelector(".visor__cerrar").focus({ preventScroll: true });
  };
  const cerrar = () => {
    visor.hidden = true; document.body.classList.remove("visor-abierto");
    previo?.focus?.({ preventScroll: true });
  };
  imgs.forEach((im, i) => im.addEventListener("click", () => abrir(i)));
  visor.querySelector(".visor__flecha--izq").addEventListener("click", (e) => { e.stopPropagation(); mostrar(actual - 1); });
  visor.querySelector(".visor__flecha--der").addEventListener("click", (e) => { e.stopPropagation(); mostrar(actual + 1); });
  visor.querySelector(".visor__cerrar").addEventListener("click", cerrar);
  // Click fuera de la imagen (en el fondo oscuro) cierra
  visor.addEventListener("click", (e) => { if (e.target !== grande && !e.target.closest(".visor__flecha")) cerrar(); });
  addEventListener("keydown", (e) => {
    if (visor.hidden) return;
    if (e.key === "Escape") cerrar();
    else if (e.key === "ArrowLeft") mostrar(actual - 1);
    else if (e.key === "ArrowRight") mostrar(actual + 1);
  });
  // Deslizar con el dedo en el celular
  let x0 = null;
  visor.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener("touchend", (e) => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
  });
}

// ── Cuaderno de flores: pasar páginas ─────────────────────
document.querySelectorAll("[data-cuaderno]").forEach((c) => {
  const libro = c.querySelector("[data-libro]");
  const hojas = [...c.querySelectorAll("[data-hoja]")];
  const cuenta = c.querySelector("[data-cuenta]");
  const ant = c.querySelector("[data-ant]"), sig = c.querySelector("[data-sig]");
  const ayuda = cuenta.textContent;
  const total = hojas.reduce((n, h) => n + (h.dataset.f ? 1 : 0) + (h.dataset.d ? 1 : 0), 0);
  const dos = (n) => String(n).padStart(2, "0");
  let pos = 0; // cantidad de hojas pasadas

  // Carga las imágenes de las hojas cercanas (las demás esperan)
  const cargar = () => hojas.forEach((h, i) => {
    if (h.dataset.cargada || Math.abs(i - pos) > 2) return;
    if (h.dataset.f) h.style.setProperty("--img-f", `url("${h.dataset.f}")`);
    if (h.dataset.d) h.style.setProperty("--img-d", `url("${h.dataset.d}")`);
    h.dataset.cargada = "1";
  });
  const pintar = () => {
    hojas.forEach((h, i) => {
      const pasada = i < pos;
      h.classList.toggle("is-pasada", pasada);
      h.style.zIndex = pasada ? i + 1 : hojas.length - i + 1;
    });
    libro.classList.toggle("is-cerrado", pos === 0);
    ant.disabled = pos === 0;
    sig.disabled = pos === hojas.length;
    if (pos === 0) cuenta.textContent = ayuda;
    else {
      const a = pos * 2 - 1, b = Math.min(pos * 2, total);
      cuenta.textContent = (a === b ? dos(a) : dos(a) + "–" + dos(b)) + " / " + dos(total);
    }
  };
  const ir = (n) => {
    n = Math.max(0, Math.min(hojas.length, n));
    if (n === pos) return;
    const adelante = n > pos;
    const h = hojas[adelante ? pos : n];
    h.style.zIndex = hojas.length + 5; // la hoja que gira va por encima de todo
    h.classList.remove("gira-adelante", "gira-atras"); void h.offsetWidth;
    h.classList.add(adelante ? "gira-adelante" : "gira-atras");
    clearTimeout(h._fin); h._fin = setTimeout(() => h.classList.remove("gira-adelante", "gira-atras"), 1050);
    pos = n;
    cargar();
    pintar();
    h.style.zIndex = hojas.length + 5;
    clearTimeout(c._reloj); c._reloj = setTimeout(pintar, 1000);
  };
  hojas.forEach((h, i) => h.addEventListener("click", () => ir(i < pos ? i : i + 1)));
  ant.addEventListener("click", () => ir(pos - 1));
  sig.addEventListener("click", () => ir(pos + 1));
  document.addEventListener("keydown", (e) => {
    const r = c.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || e.target.closest("input, textarea, select")) return;
    if (e.key === "ArrowRight") ir(pos + 1);
    if (e.key === "ArrowLeft") ir(pos - 1);
  });
  let x0 = null;
  libro.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  libro.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) ir(pos + (dx < 0 ? 1 : -1));
  });
  cargar();
  pintar();
});
