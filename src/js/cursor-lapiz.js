// ─────────────────────────────────────────────────────────────
//  Cursor lápiz 3D
//  Un lápiz hexagonal hecho con CSS 3D (sin librerías), con los colores
//  del dibujo original. La punta es el punto exacto del cursor.
//  Solo se activa con mouse o trackpad; en pantallas táctiles no aparece.
// ─────────────────────────────────────────────────────────────
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Medidas en px (escala del cursor)
  const LADO = 10;                     // lado del hexágono (= radio)
  const APO = LADO * Math.cos(Math.PI / 6); // apotema
  const CUERPO = 52;                   // largo del cuerpo
  const PUNTA = 22;                    // largo de la punta (madera + mina)
  const TOTAL = CUERPO + PUNTA;

  // Colores del dibujo: caras del cuerpo, alrededor del lápiz
  const CARAS = ["#2c2c2b", "#ff6a4f", "#222221", "#d65a40", "#343432", "#b45a47"]; // negro y rojo alternados
  const MADERA = ["#f8dfaf", "#f3d6a2", "#b9c597", "#aebb8c", "#e9cf9c", "#f8dfaf"];
  const MINA = "#2a2a2a";

  const css = `
  html.con-lapiz, html.con-lapiz * { cursor: none !important; }
  html.con-lapiz input, html.con-lapiz textarea, html.con-lapiz select { cursor: text !important; }
  .lapiz-trazos { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2147483646; }
  html.dibujando, html.dibujando * { user-select: none !important; -webkit-user-select: none !important; }
  html.con-lapiz img, html.con-lapiz a { -webkit-user-drag: none; }
  .lapiz { position: fixed; left: 0; top: 0; width: 0; height: 0; pointer-events: none; z-index: 2147483647;
           perspective: 500px; opacity: 0; transition: opacity .2s; }
  .lapiz.visible { opacity: 1; }
  .lapiz__giro { position: absolute; left: 0; top: 0; transform-style: preserve-3d; transition: transform .18s cubic-bezier(.2,.8,.2,1); }
  .lapiz__eje { position: absolute; left: 0; top: 0; transform-style: preserve-3d; }
  .lapiz__eje > * { position: absolute; backface-visibility: hidden; }
  .lapiz__cara, .lapiz__madera { box-shadow: inset 0 0 0 .7px rgba(255,255,255,.55); }
  .lapiz__cara { left: ${-LADO / 2}px; top: ${-TOTAL}px; width: ${LADO + 0.6}px; height: ${CUERPO}px; }
  .lapiz__madera { left: ${-LADO / 2}px; top: ${-PUNTA}px; width: ${LADO + 0.4}px; transform-origin: 50% 0;
                   clip-path: polygon(0 0, 100% 0, 50% 100%); }
  .lapiz__tapa { left: ${-LADO}px; top: ${-TOTAL - LADO}px; width: ${LADO * 2}px; height: ${LADO * 2}px; background: #3a3a38;
                 clip-path: polygon(25% 6.7%, 75% 6.7%, 100% 50%, 75% 93.3%, 25% 93.3%, 0 50%); }
  .lapiz__giro { filter: drop-shadow(0 0 .6px rgba(255,255,255,.9)) drop-shadow(2px 3px 2px rgba(0,0,0,.45)); }
  .lapiz__sombra { position: absolute; left: 0; top: 0; width: 26px; height: 8px; margin: -4px 0 0 -2px; border-radius: 50%;
                   background: radial-gradient(closest-side, rgba(255,77,46,.45), transparent); transform: rotate(-35deg); transition: opacity .15s; }
  .lapiz.apoyado .lapiz__sombra { opacity: .9; }
  `;
  const estilo = document.createElement("style");
  estilo.textContent = css;
  document.head.appendChild(estilo);

  // Construcción del lápiz
  const raiz = document.createElement("div");
  raiz.className = "lapiz";
  raiz.setAttribute("aria-hidden", "true");
  raiz.innerHTML = `<div class="lapiz__sombra"></div><div class="lapiz__giro"><div class="lapiz__eje"></div></div>`;
  const giro = raiz.querySelector(".lapiz__giro");
  const eje = raiz.querySelector(".lapiz__eje");

  const angSlant = Math.atan2(APO, PUNTA) * 180 / Math.PI;      // inclinación de las caras de la punta
  const largoSlant = Math.hypot(PUNTA, APO);
  for (let i = 0; i < 6; i++) {
    const rot = i * 60;
    // Cuerpo: franja negra de la goma, blanca y verde agua arriba; color de la cara abajo
    const cara = document.createElement("div");
    cara.className = "lapiz__cara";
    cara.style.background = `linear-gradient(to bottom, #3a3a38 0 8px, #f4f4ef 8px 10px, #a9d6cf 10px 14px, ${CARAS[i]} 12px)`;
    cara.style.transform = `rotateY(${rot}deg) translateZ(${APO}px)`;
    eje.appendChild(cara);
    // Punta: madera que termina en la mina
    const m = document.createElement("div");
    m.className = "lapiz__madera";
    m.style.height = `${largoSlant}px`;
    m.style.background = `linear-gradient(to bottom, ${MADERA[i]} 0 64%, ${MINA} 64%)`;
    m.style.transform = `rotateY(${rot}deg) translateZ(${APO}px) rotateX(${-angSlant}deg)`;
    eje.appendChild(m);
  }
  const tapa = document.createElement("div");
  tapa.className = "lapiz__tapa";
  tapa.style.transform = `rotateX(90deg)`;
  tapa.style.transformOrigin = `50% 50%`;
  eje.appendChild(tapa);

  // ── En Artes visuales el lápiz se convierte en un girasolcito (misma técnica 3D)
  const flor = !!document.querySelector("[data-cuaderno]");
  if (flor) {
    eje.innerHTML = "";
    const TALLO = 44, L = 2.8, A = L * Math.cos(Math.PI / 6);
    const VERDES = ["#4b8a3f", "#356b2e", "#5a9a48", "#2f6029", "#4f8f43", "#3a7332"];
    const pieza = (estilo, transform, origen) => {
      const d = document.createElement("div");
      d.style.cssText = estilo + `;transform:${transform};transform-origin:${origen || "50% 50%"};backface-visibility:visible`;
      eje.appendChild(d);
      return d;
    };
    // tallo: prisma hexagonal
    for (let i = 0; i < 6; i++)
      pieza(`left:${-L / 2}px;top:${-TALLO}px;width:${L + 0.5}px;height:${TALLO}px;background:${VERDES[i]}`, `rotateY(${i * 60}deg) translateZ(${A}px)`);
    // hojas grandes del tallo
    [[0, -18, -35], [180, -27, -40]].forEach(([ry, y, rz]) =>
      pieza(`left:0;top:${y}px;width:17px;height:10px;margin-top:-5px;border-radius:100% 0 100% 0;background:linear-gradient(160deg,#7cbf5a,#2f6b2c)`,
        `rotateY(${ry}deg) translateZ(1px) rotateZ(${rz}deg)`, "0 50%"));
    // cabeza: un disco que mira hacia adelante, levemente inclinado
    const C = -TALLO - 9; // centro de la cabeza
    const cabeza = (estilo, t) => pieza(`left:0;top:${C}px;width:0;height:0;${estilo}`, t);
    const R = 7; // radio del centro
    // dorso verde
    pieza(`left:${-R - 2}px;top:${C - R - 2}px;width:${2 * R + 4}px;height:${2 * R + 4}px;border-radius:50%;background:#3d7a33`, "translateZ(2.9px)");
    // pétalos: dos coronas
    [[16, 11, 0, "#f2b80f", "#ffd84a", 3.3], [16, 9.5, 11.25, "#e89a06", "#ffc928", 3.7]].forEach(([n, largo, off, c1, c2, z]) => {
      for (let i = 0; i < n; i++)
        pieza(`left:-2.6px;top:${C - R - largo + 2}px;width:5.2px;height:${largo}px;border-radius:50% 50% 50% 50% / 80% 80% 20% 20%;background:linear-gradient(to top,${c1},${c2})`,
          `translateZ(${z}px) rotateZ(${i * (360 / n) + off}deg)`, `50% ${largo + R - 2}px`);
    });
    // centro marrón con semillas
    pieza(`left:${-R}px;top:${C - R}px;width:${2 * R}px;height:${2 * R}px;border-radius:50%;
      background:radial-gradient(circle at 40% 35%,#8a5a2b 0 18%,#5a3416 45%,#3a200c 75%),repeating-conic-gradient(#4a2a10 0 10deg,#6b4220 10deg 20deg);
      background-blend-mode:multiply;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35)`, "translateZ(4.2px)");
    raiz.querySelector(".lapiz__sombra").style.background = "radial-gradient(closest-side, rgba(242,184,15,.45), transparent)";
  }

  document.body.appendChild(raiz);
  document.documentElement.classList.add("con-lapiz");

  // ── Dibujo: mientras se mantiene apretado, la punta deja un trazo rojo que se desvanece
  const ROJO = document.querySelector("[data-cuaderno]") ? "242, 184, 15" : "255, 77, 46"; // amarillo girasol en Artes visuales, bermellón en el resto
  const GROSOR = 3.5;
  const VIDA = 1800, DESVANECER = 900; // ms que dura el trazo y cuánto tarda en irse
  const lienzo = document.createElement("canvas");
  lienzo.className = "lapiz-trazos";
  lienzo.setAttribute("aria-hidden", "true");
  document.body.appendChild(lienzo);
  const ctx = lienzo.getContext("2d");
  const ajustar = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = innerWidth * dpr; lienzo.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  ajustar(); addEventListener("resize", ajustar);
  let trazos = [], actual = null;
  const enCampoDeTexto = (t) => t.closest && t.closest("input, textarea, select, [contenteditable]");
  addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || (e.pointerType !== "mouse" && e.pointerType !== "pen") || enCampoDeTexto(e.target)) return;
    actual = { puntos: [{ x: e.clientX, y: e.clientY, t: performance.now() }] };
    trazos.push(actual);
    document.documentElement.classList.add("dibujando");
  });
  addEventListener("pointermove", (e) => {
    if (!actual) return;
    const u = actual.puntos[actual.puntos.length - 1];
    if (Math.hypot(e.clientX - u.x, e.clientY - u.y) > 1.5) actual.puntos.push({ x: e.clientX, y: e.clientY, t: performance.now() });
  }, { passive: true });
  // Firefox no respeta -webkit-user-drag: sin esto, dibujar sobre una imagen o un link los arrastra
  addEventListener("dragstart", (e) => { if (!enCampoDeTexto(e.target)) e.preventDefault(); });
  const soltar = () => { actual = null; document.documentElement.classList.remove("dibujando"); };
  addEventListener("pointerup", soltar);
  addEventListener("pointercancel", soltar);
  addEventListener("scroll", () => { trazos = []; actual = null; }, { passive: true }); // el trazo es de la pantalla, no de la página

  const dibujar = (ahora) => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = GROSOR;
    trazos = trazos.filter((tr) => tr === actual || ahora - tr.puntos[tr.puntos.length - 1].t < VIDA);
    for (const tr of trazos) {
      const pts = tr.puntos;
      // cada tramo se desvanece según su edad, así el trazo se borra desde la cola
      for (let i = 1; i < pts.length; i++) {
        const edad = tr === actual ? 0 : ahora - pts[i].t;
        const a = Math.max(0, Math.min(1, (VIDA - edad) / DESVANECER));
        if (a <= 0) continue;
        ctx.strokeStyle = `rgba(${ROJO}, ${a})`;
        ctx.beginPath();
        const p0 = pts[i - 1], p1 = pts[i];
        const m0 = i > 1 ? { x: (pts[i - 2].x + p0.x) / 2, y: (pts[i - 2].y + p0.y) / 2 } : p0;
        const m1 = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 };
        ctx.moveTo(m0.x, m0.y);
        ctx.quadraticCurveTo(p0.x, p0.y, m1.x, m1.y);
        ctx.stroke();
      }
      if (pts.length === 1) { // un clic deja un punto
        const a = Math.max(0, Math.min(1, (VIDA - (ahora - pts[0].t)) / DESVANECER));
        ctx.fillStyle = `rgba(${ROJO}, ${tr === actual ? 1 : a})`;
        ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, GROSOR / 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    requestAnimationFrame(dibujar);
  };
  requestAnimationFrame(dibujar);

  // Movimiento
  let x = innerWidth / 2, y = innerHeight / 2, px = x, py = y;
  let vx = 0, vy = 0, spin = 0, inclinacion = 0, sobreLink = false, apoyado = false, visible = false;

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    x = e.clientX; y = e.clientY;
    if (!visible) { px = x; py = y; visible = true; raiz.classList.add("visible"); }
    const t = e.target;
    const enCampo = t.closest && t.closest("input, textarea, select");
    raiz.style.display = enCampo ? "none" : "";
    sobreLink = !!(t.closest && t.closest("a, button, [role=button], label, summary"));
  }, { passive: true });
  document.addEventListener("pointerleave", () => { visible = false; raiz.classList.remove("visible"); });
  addEventListener("blur", () => { visible = false; raiz.classList.remove("visible"); });
  addEventListener("pointerdown", () => { apoyado = true; raiz.classList.add("apoyado"); });
  addEventListener("pointerup", () => { apoyado = false; raiz.classList.remove("apoyado"); });

  const cuadro = () => {
    vx += ((x - px) - vx) * 0.25;
    vy += ((y - py) - vy) * 0.25;
    px = x; py = y;
    if (!reducir) spin = (spin + 0.6 + Math.min(Math.hypot(vx, vy), 40) * 0.35) % 360;
    // Se inclina hacia donde va, como cuando se dibuja
    const objetivo = Math.max(-28, Math.min(28, vx * 1.4));
    inclinacion += (objetivo - inclinacion) * 0.15;
    const base = sobreLink ? 22 : 38;               // sobre un link se endereza un poco
    const presion = apoyado ? 0.88 : 1;
    raiz.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    giro.style.transform = `scale(${presion}) rotateZ(${base + inclinacion}deg) rotateX(${18 - vy * 0.6}deg)`;
    // el girasol se balancea mostrando siempre la cara; el lápiz gira entero
    eje.style.transform = `rotateY(${flor ? Math.sin(spin * Math.PI / 180) * 35 : spin}deg)`;
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
})();
