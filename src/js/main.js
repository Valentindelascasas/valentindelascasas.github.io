// Menú en celular
const toggle = document.querySelector(".nav__toggle");
const menu = document.getElementById("menu");
if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const abierto = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!abierto));
    menu.classList.toggle("abierto", !abierto);
  });
}

// Cintas: duplica el contenido para que el desplazamiento no tenga cortes
document.querySelectorAll(".cinta__pista").forEach((pista) => {
  pista.innerHTML += pista.innerHTML;
});

// Galería de proyecto: flechas
document.querySelectorAll(".galeria").forEach((galeria) => {
  const pista = galeria.querySelector(".galeria__pista");
  const mover = (dir) => {
    const paso = pista.clientWidth * 0.8;
    const fin = pista.scrollWidth - pista.clientWidth - 2;
    if (dir > 0 && pista.scrollLeft >= fin) pista.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir < 0 && pista.scrollLeft <= 0) pista.scrollTo({ left: fin, behavior: "smooth" });
    else pista.scrollBy({ left: dir * paso, behavior: "smooth" });
  };
  galeria.querySelector(".galeria__flecha--izq")?.addEventListener("click", () => mover(-1));
  galeria.querySelector(".galeria__flecha--der")?.addEventListener("click", () => mover(1));
  pista.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); mover(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); mover(-1); }
  });
});

// Formulario de contacto: abre el correo con el mensaje ya armado
const form = document.getElementById("form-consulta");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const asunto = `Project inquiry — ${d.get("tipo")} — ${d.get("nombre")}`;
    const cuerpo = [
      `Name: ${d.get("nombre")}`,
      `Email: ${d.get("email")}`,
      `Type: ${d.get("tipo")}`,
      d.get("presupuesto") ? `Budget: ${d.get("presupuesto")}` : "",
      d.get("plazo") ? `Timeline: ${d.get("plazo")}` : "",
      "",
      d.get("mensaje"),
    ].filter((l, i) => l !== "" || i === 5).join("\n");
    window.location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  });
}
