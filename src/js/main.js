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
  const ultimaConDorso = !!hojas.at(-1).querySelector(".cuaderno__cara--dorso img");
  const total = hojas.length * 2 - 1 - (ultimaConDorso ? 0 : 1);
  // si la última hoja no tiene dorso, no se la da vuelta: la última página queda a la derecha
  const maxPos = hojas.length - (ultimaConDorso ? 0 : 1);
  let pos = 0; // cantidad de hojas pasadas
  // número de página real de cada cara (pagina-12.jpg → 12); si el archivo no lo dice, su posición
  const caras = hojas.flatMap((h) => [h.querySelector(".cuaderno__cara--frente img"), h.querySelector(".cuaderno__cara--dorso img")]);
  const num = (k) => { const im = caras[k]; if (!im) return null; const m = im.getAttribute("src").match(/pagina-0*(\d+)/); return m ? +m[1] : k; };
  const dos = (n) => String(n).padStart(2, "0");
  const etiqueta = (p) => {
    if (p === 0) return c.dataset.tapa || "";
    const a = num(p * 2 - 1), b = num(p * 2);
    return (c.dataset.pag || "") + " " + (b == null ? dos(a) : dos(a) + "–" + dos(b));
  };
  const ultimaPag = Math.max(...caras.map((_, k) => num(k) || 0));
  const barra = c.querySelector("[data-barra]"), rango = c.querySelector("[data-rango]"), globo = c.querySelector("[data-globo]");

  // las imágenes de las hojas cercanas se cargan antes de que aparezcan
  const precargar = () => hojas.forEach((h, i) => {
    if (Math.abs(i - pos) <= 2) h.querySelectorAll("img[loading=lazy]").forEach((im) => (im.loading = "eager"));
  });
  // solapas del costado que cambian según la página (ej.: enero en blanco)
  const sol = c.querySelector(".cuaderno__solapas[data-alt]");
  const solapas = () => {
    if (!sol) return;
    const pagDerecha = pos * 2; // índice de la página de la derecha (0 = tapa)
    const src = pagDerecha >= +sol.dataset.desde ? sol.dataset.alt : sol.dataset.src;
    if (!sol.src.endsWith(src)) sol.src = src;
  };
  if (sol) new Image().src = sol.dataset.alt;
  const pintar = () => {
    precargar();
    solapas();
    hojas.forEach((h, i) => {
      const pasada = i < pos;
      h.classList.toggle("is-pasada", pasada);
      // las pasadas se apilan a la izquierda (la última arriba); las otras a la derecha (la próxima arriba)
      h.style.zIndex = pasada ? i + 1 : hojas.length - i + 1;
    });
    libro.classList.toggle("is-cerrado", pos === 0);
    ant.disabled = pos === 0;
    sig.disabled = pos === maxPos;
    if (pos === 0) cuenta.textContent = ayuda;
    else cuenta.textContent = etiqueta(pos) + " / " + dos(ultimaPag);
    if (!(barra && barra.classList.contains("is-activa"))) marcar(pos);
  };
  // barra para saltar de página (como la de archive.org)
  const marcar = (p) => {
    if (!rango) return;
    rango.value = p;
    const f = maxPos ? p / maxPos : 0;
    rango.style.setProperty("--lleno", f * 100 + "%");
    globo.textContent = etiqueta(p);
    globo.style.left = `calc(${f * 100}% + ${(0.5 - f) * 12}px)`;
  };
  if (rango) {
    rango.max = maxPos;
    // mientras se desliza, el cuaderno va pasando de página
    rango.addEventListener("input", () => { barra.classList.add("is-activa"); marcar(+rango.value); ir(+rango.value); });
    const soltar = () => { if (!arrastrando()) return; barra.classList.remove("is-activa"); ir(+rango.value); };
    rango.addEventListener("change", soltar);
    rango.addEventListener("pointerup", soltar);
    rango.addEventListener("touchend", soltar);
  }
  const estado = () => {
    hojas.forEach((h, i) => h.classList.toggle("is-pasada", i < pos));
    libro.classList.toggle("is-cerrado", pos === 0);
  };
  // Pasar páginas: nunca hay más de una hoja girando del mismo lado. Si el destino
  // queda lejos (por ejemplo al deslizar rápido la barra), las hojas del medio se
  // acomodan al instante y solo la última gira; así el cuaderno nunca se atrasa.
  let reloj, paso = null, destino = 0, capa = 0;
  function arrastrando() { return !!barra && barra.classList.contains("is-activa"); }
  let enVuelo = null;
  // ¿la hoja que está girando ya pasó la mitad? (se mira su ángulo real, no el reloj)
  const pasoLaMitad = () => {
    const m = new DOMMatrix(getComputedStyle(enVuelo.h).transform);
    const a = Math.abs(Math.atan2(-m.m13, m.m11) * 180 / Math.PI);
    return enVuelo.adelante ? a >= 95 : a <= 85;
  };
  const sinTransicion = (fn) => {
    hojas.forEach((x) => (x.style.transition = "none"));
    fn();
    libro.offsetWidth; // aplica el cambio sin animar
    hojas.forEach((x) => (x.style.transition = ""));
  };
  const avanzar = () => {
    paso = null;
    if (pos === destino) {
      clearTimeout(reloj);
      reloj = setTimeout(() => { capa = 0; hojas.forEach((x) => (x.style.transitionDuration = "")); pintar(); }, 1100);
      return;
    }
    const adelante = destino > pos;
    if (Math.abs(destino - pos) > 1) {
      // salto: todo queda en su lugar menos la última hoja, que es la que gira
      const previa = destino + (adelante ? -1 : 1);
      sinTransicion(() => { pos = previa; capa = 0; pintar(); });
      enVuelo = null;
    }
    else if (enVuelo && enVuelo.h !== hojas[adelante ? pos : pos - 1] && !pasoLaMitad()) {
      // la hoja anterior todavía no llegó a la mitad (pasa en celulares lentos): se espera
      paso = setTimeout(avanzar, 40);
      return;
    }
    const h = hojas[adelante ? pos : pos - 1];
    enVuelo = { h, adelante };
    const dur = arrastrando() ? 440 : 1000;
    h.style.transitionDuration = dur + "ms";
    h.style.zIndex = hojas.length + 5 + ++capa;
    pos += adelante ? 1 : -1;
    precargar();
    solapas();
    estado();
    ant.disabled = pos === 0; sig.disabled = pos === maxPos;
    cuenta.textContent = pos === 0 ? ayuda : etiqueta(pos) + " / " + dos(ultimaPag);
    if (!arrastrando()) marcar(pos);
    // la próxima recién arranca cuando esta pasó la mitad del giro
    paso = setTimeout(avanzar, dur * 0.6);
  };
  const ir = (n) => {
    destino = Math.max(0, Math.min(maxPos, n));
    clearTimeout(reloj);
    // deslizando rápido: no se espera a la hoja que está girando, se salta directo
    if (paso && arrastrando() && Math.abs(destino - pos) > 2) { clearTimeout(paso); paso = null; }
    if (!paso) avanzar();
  };
  hojas.forEach((h, i) => h.addEventListener("click", () => ir(i < pos ? i : i + 1)));
  ant.addEventListener("click", () => ir(destino - 1));
  sig.addEventListener("click", () => ir(destino + 1));
  c.tabIndex = -1;
  document.addEventListener("keydown", (e) => {
    const r = c.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || e.target.closest("input, textarea, select")) return;
    if (e.key === "ArrowRight") ir(destino + 1);
    if (e.key === "ArrowLeft") ir(destino - 1);
  });
  let x0 = null;
  libro.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  libro.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) ir(pos + (dx < 0 ? 1 : -1));
  });
  pintar();
});

// ── Tarot: tirada de tres cartas (pueden salir invertidas) ──
document.querySelectorAll("[data-tarot]").forEach((s) => {
  const cartas = JSON.parse(s.querySelector("[data-cartas]").textContent);
  const mazo = s.querySelector("[data-mazo]"), boton = s.querySelector("[data-tirar]");
  const lugares = [...s.querySelectorAll("[data-carta]")];
  const nombres = [...s.querySelectorAll("[data-nombre]")];
  const txtTirar = boton.textContent, txtOtra = boton.dataset.otra, txtInv = boton.dataset.invertida;
  cartas.forEach((c) => (new Image().src = c.imagen));
  let ocupado = false;
  const tirar = () => {
    if (ocupado) return; ocupado = true;
    lugares.forEach((l) => l.classList.remove("is-vuelta", "is-repartida"));
    nombres.forEach((n) => (n.innerHTML = "&nbsp;"));
    mazo.classList.add("is-mezclando"); s.classList.add("con-tirada");
    const elegidas = [...cartas].sort(() => Math.random() - 0.5).slice(0, 3)
      .map((c) => ({ ...c, inv: Math.random() < 0.5 }));
    setTimeout(() => {
      mazo.classList.remove("is-mezclando");
      elegidas.forEach((c, i) => {
        const l = lugares[i], img = l.querySelector(".tarot__cara--frente img");
        setTimeout(() => {
          img.src = c.imagen; img.alt = c.nombre + (c.inv ? " (" + txtInv + ")" : "");
          l.classList.toggle("is-invertida", c.inv);
          l.classList.add("is-repartida");
        }, i * 250);
        setTimeout(() => {
          l.classList.add("is-vuelta");
          nombres[i].innerHTML = c.nombre + (c.inv ? " <em>" + txtInv + "</em>" : "");
          if (i === 2) { ocupado = false; boton.textContent = txtOtra; }
        }, 900 + i * 650);
      });
    }, 1000);
  };
  boton.addEventListener("click", tirar);
  mazo.addEventListener("click", tirar);
  // tocar una carta dada vuelta la abre en grande
  lugares.forEach((l) => l.addEventListener("click", () => {
    if (!l.classList.contains("is-vuelta")) return;
    const img = l.querySelector(".tarot__cara--frente img");
    const v = document.createElement("div");
    v.className = "tarot-zoom";
    v.innerHTML = `<img src="${img.src}" alt="${img.alt}"${l.classList.contains("is-invertida") ? ' style="transform:rotate(180deg)"' : ""}>`;
    v.addEventListener("click", () => v.remove());
    document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { v.remove(); document.removeEventListener("keydown", esc); } });
    document.body.appendChild(v);
  }));
});

// ── Títulos grandes: si una palabra no entra en el renglón, achicar la letra en vez de cortarla ──
const ajustarTitulos = () => document.querySelectorAll(".manifiesto__titulo").forEach((h) => {
  h.style.fontSize = "";
  h.style.overflowWrap = "normal";
  let f = parseFloat(getComputedStyle(h).fontSize), n = 0;
  while (h.scrollWidth > h.clientWidth + 1 && n++ < 40) { f *= 0.96; h.style.fontSize = f + "px"; }
});
ajustarTitulos();
document.fonts && document.fonts.ready.then(ajustarTitulos);
addEventListener("resize", ajustarTitulos);
