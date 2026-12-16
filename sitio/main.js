// MUSICAM Ecuador: movimiento del sitio con Motion 14.14.0 (assets/vendor).
//
// La entrada es propia de MUSICAM: «del silencio al sonido». Una línea quieta
// se abre en cinco ondas, una por pétalo del logo. El cursor sube el volumen
// donde pasa, y al bajar la página la música se apaga hasta volver a ser línea.
//
// Si el usuario pidió menos movimiento, o Motion no cargó, las ondas quedan
// dibujadas y quietas y todo el contenido visible.
(() => {
  const root = document.documentElement;
  const M = window.Motion;
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conMovimiento = !!M && !quieto;
  root.classList.add(conMovimiento ? "motion-ok" : "motion-off");

  const splash = document.querySelector(".splash");
  const head = document.querySelector(".head");

  // ---------------------------------------------------------------------
  // A. Cabecera: clara sobre el azul, de papel fuera de él (siempre activa)
  // ---------------------------------------------------------------------
  const sobreAzul = () => splash.getBoundingClientRect().bottom > head.offsetHeight / 2;
  const marcarCabecera = () => head.classList.toggle("head--sobre", sobreAzul());
  marcarCabecera();

  // ---------------------------------------------------------------------
  // B. Las ondas (canvas)
  // ---------------------------------------------------------------------
  const lienzo = document.querySelector(".sonido");
  const ctx = lienzo.getContext("2d");
  // Cinco ondas, una por pétalo. Cada una con su propio pulso, para que nunca se alineen.
  const ONDAS = [
    { color: "#9CC23B", a: 1.00, f1: 1.6, f2: 3.1, v1: 0.9,  v2: 1.7,  fase: 0.0 },
    { color: "#0A86B8", a: 0.82, f1: 2.1, f2: 4.3, v1: 1.15, v2: 1.3,  fase: 1.3 },
    { color: "#2F7FC1", a: 0.64, f1: 1.2, f2: 2.6, v1: 0.7,  v2: 2.1,  fase: 2.4 },
    { color: "#A23F8F", a: 0.90, f1: 2.7, f2: 5.2, v1: 1.35, v2: 0.9,  fase: 3.7 },
    { color: "#E2553A", a: 0.55, f1: 1.9, f2: 3.7, v1: 1.0,  v2: 1.55, fase: 5.1 },
  ];
  let W = 0, H = 0, dpr = 1;
  const medir = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = lienzo.clientWidth; H = lienzo.clientHeight;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  medir();

  // linea: cuánto de la línea de silencio ya se tendió (0 a 1, desde el centro)
  // volumen: amplitud de las ondas (0 = línea quieta)
  // cursor: dónde está el mouse (u de 0 a 1) y cuánto empuja (s)
  const dibujar = (t, linea, volumen, cursor, golpe = 0) => {
    volumen *= 1 + 0.14 * golpe;
    ctx.clearRect(0, 0, W, H);
    if (linea <= 0) return;
    const cy = H * 0.6;
    const amp = Math.min(H * 0.15, 150);
    const x0 = W / 2 - (W / 2) * linea, x1 = W / 2 + (W / 2) * linea;
    const paso = Math.max(3, W / 260);
    const angosto = W < 640 ? 0.55 : 1;            // en celular, menos ciclos
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const o of ONDAS) {
      ctx.beginPath();
      let primero = true;
      for (let x = x0; x <= x1 + 0.5; x += paso) {
        const u = x / W;
        const borde = Math.pow(Math.sin(Math.PI * u), 1.6);                    // se apaga en los bordes
        const empuje = 1 + cursor.s * 1.1 * Math.exp(-Math.pow((u - cursor.u) / 0.11, 2));
        const senal = 0.62 * Math.sin(u * o.f1 * angosto * Math.PI * 2 + t * o.v1 + o.fase)
                    + 0.38 * Math.sin(u * o.f2 * angosto * Math.PI * 2 - t * o.v2 + o.fase * 1.7);
        const y = cy + amp * volumen * o.a * borde * empuje * senal;
        if (primero) { ctx.moveTo(x, y); primero = false; } else ctx.lineTo(x, y);
      }
      // halo ancho y tenue, luego el trazo
      ctx.strokeStyle = o.color;
      ctx.globalAlpha = 0.14; ctx.lineWidth = 7; ctx.stroke();
      ctx.globalAlpha = 0.95; ctx.lineWidth = 1.8; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  // ---------------------------------------------------------------------
  // C. Cuerdas: las líneas entre secciones. Quietas son una raya gris; al
  //    sonar vibran con los colores de los pétalos y se calman.
  // ---------------------------------------------------------------------
  const cuerdas = [...document.querySelectorAll(".cuerda")].map((el) => ({ el, ctx: el.getContext("2d"), w: 0, h: 0, amp: 0 }));
  const medirCuerda = (c) => {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    c.w = c.el.clientWidth; c.h = c.el.clientHeight;
    c.el.width = Math.round(c.w * d); c.el.height = Math.round(c.h * d);
    c.ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  const pintarCuerda = (c, t) => {
    const { ctx: g, w, h, amp } = c;
    g.clearRect(0, 0, w, h);
    const cy = h / 2, pad = Math.max(20, (w - 1152) / 2 + 40);    // alineada con el contenido
    const largo = w - pad * 2;
    // la misma línea se pinta dos veces: gris debajo y en colores encima, con
    // la opacidad del color atada a la vibración. Así no hay salto ni parpadeo.
    g.beginPath();
    for (let x = 0; x <= largo; x += 4) {
      const u = x / largo;
      const y = cy + amp * (h * 0.38) * Math.sin(Math.PI * u) * Math.sin(u * Math.PI * 9 - t * 14);
      x === 0 ? g.moveTo(pad + x, y) : g.lineTo(pad + x, y);
    }
    const color = Math.min(1, amp * 2.2);
    g.lineWidth = 1; g.strokeStyle = "rgba(19,22,28,.16)"; g.globalAlpha = 1 - color * 0.8; g.stroke();
    if (color > 0.002) {
      if (!c.gr || c.grW !== w) {
        c.gr = g.createLinearGradient(pad, 0, w - pad, 0); c.grW = w;
        ["#9CC23B", "#0A86B8", "#A23F8F", "#E2553A"].forEach((col, i) => c.gr.addColorStop(i / 3, col));
      }
      g.strokeStyle = c.gr; g.lineWidth = 1 + amp * 1.2; g.globalAlpha = color; g.stroke();
    }
    g.globalAlpha = 1;
  };
  cuerdas.forEach((c) => { medirCuerda(c); pintarCuerda(c, 0); });

  if (!conMovimiento) {
    // Quieto: la música ya sonando, congelada en un instante.
    const fijo = () => dibujar(1.3, 1, 0.75, { u: 0.5, s: 0 });
    fijo();
    window.addEventListener("resize", () => { medir(); fijo(); cuerdas.forEach((c) => { medirCuerda(c); pintarCuerda(c, 0); }); });
    window.addEventListener("scroll", marcarCabecera, { passive: true });
    return;
  }

  const { animate, inView, scroll, stagger } = M;
  const EASE = [0.22, 1, 0.36, 1];                       // salida suave, la misma del CSS
  const SUAVE = { type: "spring", visualDuration: 0.9, bounce: 0 };
  const BLANDO = { type: "spring", visualDuration: 0.6, bounce: 0.15 };
  const suave = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

  // 1. Barra de progreso con los colores del logo -------------------------
  const progreso = document.querySelector(".progreso");
  if (progreso) scroll(animate(progreso, { scaleX: [0, 1] }, { ease: "linear" }));

  // 2. La entrada: silencio, línea, sonido, logo ---------------------------
  const estado = { linea: 0, intro: 0 };
  animate(estado, { linea: 1 }, { duration: 1.1, ease: EASE, delay: 0.25 });   // la línea se tiende
  animate(estado, { intro: 1 }, { duration: 2.2, ease: EASE, delay: 1.0 });    // y empieza a sonar
  const ventana = document.querySelector(".splash__ventana");
  // Los pétalos llegan juntos, girados hacia el azul, y se abren en abanico
  // justo cuando la música empieza. Después el nombre sale de entre ellos.
  const florecer = (petalos, delay) => Promise.all([...petalos].map((p, i) =>
    animate(p, { rotate: [parseFloat(p.dataset.giro) || 0, 0], scale: [0.5, 1], opacity: [0, 1] },
      { type: "spring", visualDuration: 1.1, bounce: 0.22, delay: delay + [0.12, 0.3, 0, 0.2][i % 4] })));
  const petalosEntrada = document.querySelectorAll(".splash .petalo");
  let floreció = false;
  florecer(petalosEntrada, 1.05).then(() => { floreció = true; });
  // El nombre se destapa con CSS (styles.css, @keyframes destape): arranca con el
  // primer dibujo sin esperar a esta librería, y así Google lo ve pronto (LCP).

  // El cursor sube el volumen donde pasa (solo con mouse)
  const cursor = { u: 0.5, s: 0 }, cursorMeta = { u: 0.5, s: 0 };
  // Con el dedo vale igual: tocar y arrastrar sobre las ondas.
  let tocado = 0;
  splash.addEventListener("pointermove", (e) => {
    cursorMeta.u = e.clientX / W; cursorMeta.s = 1;
    if (e.pointerType !== "mouse") tocado = performance.now();
  });
  splash.addEventListener("pointerleave", () => { cursorMeta.s = 0; });
  splash.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") tocado = performance.now(); });
  // Sin mouse (celular, iPad) nadie mueve la luz: se pasea sola por las ondas
  // hasta que el dedo toma el control.
  const tactil = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  // Al bajar, la música se apaga. El volumen sigue al scroll con un muelle.
  let volumen = 1, volumenMeta = 1, alto = 0;
  // El logo de la cabecera aparece cuando el grande ya se fue: nunca dos a la vez.
  const logoCabecera = document.querySelector(".head__logo");
  const leerScroll = () => {
    const p = Math.min(1, window.scrollY / (splash.offsetHeight * 0.8));
    volumenMeta = 1 - suave(p);
    alto = window.scrollY;
    const q = Math.min(1, Math.max(0, (alto / splash.offsetHeight - 0.6) / 0.2));
    logoCabecera.style.opacity = q.toFixed(3);
    logoCabecera.style.pointerEvents = q > 0.5 ? "auto" : "none";
  };
  leerScroll();

  // Luz de escenario: sigue al cursor con retraso y toma el color del pétalo
  // que tiene más cerca (de izquierda a derecha: verde, azul, morado, naranja).
  const luz = document.querySelector(".luz");
  const TONOS = [[156, 194, 59], [10, 134, 184], [162, 63, 143], [226, 85, 58]];
  const tono = (u) => {
    const x = Math.min(0.999, Math.max(0, u)) * (TONOS.length - 1);
    const a = TONOS[Math.floor(x)], b = TONOS[Math.floor(x) + 1], f = x - Math.floor(x);
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * f)).join(",")})`;
  };
  const luzPos = { x: 0.5, y: 0.6 }, luzMeta = { x: 0.5, y: 0.6 };
  splash.addEventListener("pointermove", (e) => {
    luzMeta.x = e.clientX / W; luzMeta.y = e.clientY / H;
  });

  // Tocar la pantalla da un golpe de volumen; bajar rápido agita las ondas.
  let punch = 0, agite = 0, ultimoY = window.scrollY;
  splash.addEventListener("pointerdown", () => { punch = 1; });
  window.addEventListener("scroll", () => {
    const v = Math.abs(window.scrollY - ultimoY); ultimoY = window.scrollY;
    agite = Math.min(1, agite + v / 220);
  }, { passive: true });

  let corriendo = false, visible = true;
  const t0 = performance.now();
  const cuadro = (ahora) => {
    if (!visible || document.hidden) { corriendo = false; return; }
    const t = (ahora - t0) / 1000;
    volumen += (volumenMeta - volumen) * 0.1;
    cursor.u += (cursorMeta.u - cursor.u) * 0.12;
    cursor.s += (cursorMeta.s - cursor.s) * 0.06;
    // el golpe de bajo: un pulso que cae rápido, unas 112 veces por minuto
    const golpe = Math.exp(-((t * 1.87) % 1) * 6);
    punch *= 0.93; agite *= 0.9;
    const vol = (0.06 + 0.94 * volumen) * (1 + 0.9 * punch + 0.7 * agite);
    dibujar(t, estado.linea, estado.intro * vol, cursor, golpe);
    // la luz: llega tarde al cursor, como un seguidor de escenario
    if (tactil && ahora - tocado > 2500) {
      const u = 0.5 + 0.34 * Math.sin(t * 0.37) * Math.cos(t * 0.13);
      luzMeta.x = u; luzMeta.y = 0.58 + 0.08 * Math.sin(t * 0.51);
      cursorMeta.u = u; cursorMeta.s = 0.75;
    }
    luzPos.x += (luzMeta.x - luzPos.x) * 0.05;
    luzPos.y += (luzMeta.y - luzPos.y) * 0.05;
    luz.style.transform = `translate3d(${(luzPos.x * W).toFixed(1)}px, ${(luzPos.y * H).toFixed(1)}px, 0)`;
    luz.style.setProperty("--luz", tono(luzPos.x));
    luz.style.opacity = (estado.intro * volumen * (0.34 + 0.12 * golpe + 0.3 * punch)).toFixed(3);
    // los pétalos laten con el bajo, cada uno con su propio vaivén
    if (floreció) petalosEntrada.forEach((p, i) => {
      const r = Math.sin(t * 1.3 + i * 1.7) * 2.2 * volumen;
      const s = 1 + (0.035 * golpe + 0.05 * punch) * volumen;
      p.style.transform = `rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    });
    // el logo se queda atrás y se apaga con la música
    const y = Math.min(alto, splash.offsetHeight) * 0.35;
    ventana.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    ventana.style.opacity = String(Math.max(0, 1 - alto / (splash.offsetHeight * 0.7)));
    requestAnimationFrame(cuadro);
  };
  const arrancar = () => { if (!corriendo) { corriendo = true; requestAnimationFrame(cuadro); } };
  inView(splash, () => { visible = true; arrancar(); return () => { visible = false; }; }, { amount: 0.01 });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) arrancar(); });
  window.addEventListener("resize", medir);
  arrancar();

  // 3. Cabecera: clara sobre el azul; después de él, se esconde al bajar ----
  let ultimo = window.scrollY, oculta = false, pendiente = false;
  const mover = () => {
    pendiente = false;
    marcarCabecera();
    const y = window.scrollY;
    const pasada = y > splash.offsetHeight + 240;
    head.classList.toggle("is-scrolled", !head.classList.contains("head--sobre"));
    const bajando = y > ultimo + 4, subiendo = y < ultimo - 4;
    if (bajando && pasada && !oculta && !head.contains(document.activeElement)) {
      oculta = true; animate(head, { y: "-100%" }, { duration: 0.45, ease: EASE });
    } else if ((subiendo || !pasada) && oculta) {
      oculta = false; animate(head, { y: 0 }, { duration: 0.45, ease: EASE });
    }
    if (bajando || subiendo) ultimo = y;
  };
  window.addEventListener("scroll", () => {
    leerScroll();
    if (!pendiente) { pendiente = true; requestAnimationFrame(mover); }
  }, { passive: true });
  head.addEventListener("focusin", () => { if (oculta) { oculta = false; animate(head, { y: 0 }, { duration: 0.3, ease: EASE }); } });
  head.style.opacity = "0";
  animate(head, { opacity: [0, 1] }, { duration: 0.9, ease: EASE, delay: 1.6 });

  // 4. Portada: al entrar en vista, el título sube palabra por palabra -----
  const h1 = document.querySelector(".hero h1");
  if (h1) {
    const texto = h1.textContent.trim();
    h1.setAttribute("aria-label", texto);
    h1.textContent = "";
    texto.split(/\s+/).forEach((p, i) => {
      if (i) h1.append(" ");
      const w = document.createElement("span");
      w.className = "w"; w.setAttribute("aria-hidden", "true");
      const s = document.createElement("span");
      s.textContent = p;
      w.append(s); h1.append(w);
    });
  }
  const hero = document.querySelector(".hero");
  inView(hero, () => {
    if (h1) animate(h1.querySelectorAll(".w > span"), { y: ["105%", "0%"] },
      { ...SUAVE, delay: stagger(0.045, { startDelay: 0.05 }) });
    animate(hero.querySelectorAll("[data-in]"), { opacity: [0, 1], y: [18, 0] },
      { duration: 0.9, ease: EASE, delay: stagger(0.08, { startDelay: 0.4 }) });
    arrancarAbanico();
  }, { amount: 0.3 });

  // 5. Abanico de la portada: florece al llegar, se abre más mientras bajas
  //    y respira solo. En celular e iPad lo mueve el scroll, igual que aquí.
  const abanico = document.querySelector(".abanico");
  const petalosAbanico = abanico ? [...abanico.querySelectorAll(".petalo")] : [];
  const ABRE = [-14, -22, 0, 14];          // cuánto se separa cada pétalo al bajar (grados)
  let abanicoListo = false, abanicoVivo = false, abanicoArrancado = false;
  const cuadroAbanico = (ahora) => {
    if (!abanicoVivo) return;
    const t = ahora / 1000;
    const r = abanico.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, 1 - (r.top + r.height / 2) / window.innerHeight));   // 0 abajo, 1 arriba
    petalosAbanico.forEach((pe, i) => {
      const abre = ABRE[i] * p;
      const respira = Math.sin(t * 0.9 + i * 1.4) * 3;
      const s = 1 + Math.sin(t * 1.1 + i) * 0.025;
      pe.style.transform = `rotate(${(abre + respira).toFixed(2)}deg) scale(${s.toFixed(4)})`;
    });
    requestAnimationFrame(cuadroAbanico);
  };
  function arrancarAbanico() {
    if (abanicoArrancado || !petalosAbanico.length) return;
    abanicoArrancado = true;
    florecer(petalosAbanico, 0.15).then(() => {
      abanicoListo = true;
      inView(abanico, () => { abanicoVivo = true; requestAnimationFrame(cuadroAbanico); return () => { abanicoVivo = false; }; });
    });
  }

  // 6. Números que cuentan hasta su valor ---------------------------------
  const contar = (el) => {
    const m = el.textContent.trim().match(/^(\D*)(\d+)(\D*)$/);
    if (!m) return;
    const [, antes, num, despues] = m;
    const fin = parseInt(num, 10);
    el.style.display = "inline-block";
    el.style.minWidth = el.getBoundingClientRect().width + "px";   // que no salte el ancho
    el.textContent = antes + "0" + despues;
    animate(0, fin, {
      duration: fin > 100 ? 1.6 : 1.2, ease: EASE,
      onUpdate: (v) => { el.textContent = antes + Math.round(v) + despues; },
    });
  };

  // 7. Grupos (cifras, funciones, casos): entran en cascada ---------------
  document.querySelectorAll("[data-group]").forEach((g) => {
    inView(g, () => {
      animate([...g.children], { opacity: [0, 1], y: [28, 0] },
        { duration: 0.9, ease: EASE, delay: stagger(0.07) });
      g.querySelectorAll("[data-count]").forEach((el, i) => setTimeout(() => contar(el), i * 70));
    }, { amount: 0.15 });
  });

  // 8. Bloques sueltos: suben con calma ------------------------------------
  document.querySelectorAll("[data-in]").forEach((el) => {
    if (el.closest(".hero")) return;
    inView(el, () => {
      animate(el, { opacity: [0, 1], y: [24, 0] }, { duration: 0.9, ease: EASE });
    }, { amount: 0.25, margin: "0px 0px -6% 0px" });
  });

  // 9. Profundidad: fotos y diagonal se mueven un poco más lento que la página
  document.querySelectorAll(".pieza__media img").forEach((img) => {
    scroll(animate(img, { y: [40, -40] }, { ease: "linear" }),
      { target: img.parentElement, offset: ["start end", "end start"] });
  });
  const diag = document.querySelector(".casos__diag");
  if (diag) {
    scroll(animate(diag, { x: ["8%", "-8%"] }, { ease: "linear" }),
      { target: diag.parentElement, offset: ["start end", "end start"] });
  }

  // 10. Enlaces del menú: desplazamiento suave con curva propia -----------
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      const destinoEl = id === "top" ? document.body : document.getElementById(id);
      if (!destinoEl) return;
      e.preventDefault();
      const desde = window.scrollY;
      const hasta = id === "top" ? 0 : destinoEl.getBoundingClientRect().top + desde - 72;
      const distancia = Math.abs(hasta - desde);
      animate(desde, hasta, {
        duration: Math.min(1.6, 0.6 + distancia / 4000), ease: EASE,
        onUpdate: (v) => window.scrollTo(0, v),
      });
      history.replaceState(null, "", "#" + id);
      if (id !== "top") destinoEl.setAttribute("tabindex", "-1"), destinoEl.focus({ preventScroll: true });
    });
  });
  // 11. Cuerdas: suenan al entrar en vista y cuando el mouse pasa encima ----
  let cuerdasCorriendo = false;
  const tc0 = performance.now();
  const cuadroCuerdas = (ahora) => {
    const t = (ahora - tc0) / 1000;
    let viva = false;
    for (const c of cuerdas) {
      if (c.amp > 0.002 || c.sucio) { pintarCuerda(c, t); c.sucio = c.amp > 0.002; }
      c.amp *= 0.965;                                // se calma como una cuerda real
      if (c.amp > 0.002 || c.sucio) viva = true;
    }
    if (viva) requestAnimationFrame(cuadroCuerdas); else cuerdasCorriendo = false;
  };
  const pulsar = (c, fuerza) => {
    c.amp = Math.min(1, Math.max(c.amp, fuerza)); c.sucio = true;
    if (!cuerdasCorriendo) { cuerdasCorriendo = true; requestAnimationFrame(cuadroCuerdas); }
  };
  cuerdas.forEach((c) => {
    inView(c.el, () => { pulsar(c, 1); }, { amount: 1, margin: "0px 0px -15% 0px" });
    c.el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") pulsar(c, 0.6); });
    c.el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") pulsar(c, Math.min(0.6, c.amp + 0.04)); });
    c.el.addEventListener("pointerdown", () => pulsar(c, 0.9));       // con el dedo, se pulsa
  });
  window.addEventListener("resize", () => cuerdas.forEach((c) => { medirCuerda(c); pintarCuerda(c, 0); }));

  // 12. Cinta de servicios: corre sola, el scroll la empuja -----------------
  const pista = document.querySelector(".cinta__pista");
  if (pista) {
    const original = [...pista.children];
    original.forEach((n) => pista.append(n.cloneNode(true)));   // dos vueltas para el bucle sin costura
    let x = 0, dir = -1, extra = 0, yAnt = window.scrollY, anda = false, ultimoT = 0;
    window.addEventListener("scroll", () => {
      const d = window.scrollY - yAnt; yAnt = window.scrollY;
      if (Math.abs(d) > 1) dir = d > 0 ? -1 : 1;
      extra = Math.min(14, extra + Math.abs(d) * 0.06);
    }, { passive: true });
    const correr = (ahora) => {
      if (!anda) return;
      const dt = Math.min(0.05, (ahora - (ultimoT || ahora)) / 1000); ultimoT = ahora;
      const mitad = pista.scrollWidth / 2;
      x += dir * (42 * dt + extra);
      extra *= 0.92;
      if (x <= -mitad) x += mitad; if (x > 0) x -= mitad;
      pista.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      requestAnimationFrame(correr);
    };
    inView(pista.parentElement, () => {
      anda = true; ultimoT = 0; requestAnimationFrame(correr);
      return () => { anda = false; };
    });
  }

  // 13. Casos como pistas: el nombre sube de su máscara, suena la pista que
  //     pasa por el centro (con mouse o con dedo, igual) y su onda late.
  const pistas = [...document.querySelectorAll(".pista")].map((el) => {
    const cv = el.querySelector(".pista__onda");
    return { el, cv, g: cv.getContext("2d"), amp: 0, meta: 0, color: getComputedStyle(el).getPropertyValue("--c").trim() };
  });
  const colorReal = (el) => { const tmp = document.createElement("span"); tmp.style.color = "var(--c)"; el.append(tmp); const c = getComputedStyle(tmp).color; tmp.remove(); return c; };
  pistas.forEach((p) => {
    p.color = colorReal(p.el);
    const d = Math.min(window.devicePixelRatio || 1, 2);
    p.cv.width = p.cv.clientWidth * d; p.cv.height = p.cv.clientHeight * d; p.g.setTransform(d, 0, 0, d, 0, 0);
    inView(p.el, () => {
      animate(p.el.querySelector(".pista__nombre > span"), { y: ["105%", "0%"] }, { duration: 1.1, ease: EASE });
      p.el.querySelectorAll("[data-count]").forEach((n, i) => setTimeout(() => contar(n), 300 + i * 120));
    }, { amount: 0.35 });
    // la luz sigue al cursor con suavidad (la mueve cuadroPistas, no el evento)
    p.luz = null; p.luzMeta = null;
    p.el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = p.el.getBoundingClientRect();
      p.luzMeta = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (!p.luz) p.luz = { ...p.luzMeta };
    });
    // con mouse, la pista bajo el cursor se enciende; al salir vuelve la del centro
    p.el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { encima = p; encender(); } });
    p.el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { if (encima === p) encima = null; encender(); } });
  });
  // Suena la pista bajo el mouse; si no hay, la del centro de la pantalla.
  let encima = null, centrada = null;
  function encender() {
    const activa = encima || centrada;
    pistas.forEach((p) => { const on = p === activa; p.el.classList.toggle("is-on", on); p.meta = on ? 1 : 0; });
  }
  let pistasVivas = false;
  const cuadroPistas = (ahora) => {
    if (!pistasVivas) return;
    const t = ahora / 1000;
    for (const p of pistas) {
      if (p.luz && p.luzMeta) {
        p.luz.x += (p.luzMeta.x - p.luz.x) * 0.14;
        p.luz.y += (p.luzMeta.y - p.luz.y) * 0.14;
        p.el.style.setProperty("--mx", `${p.luz.x.toFixed(1)}px`);
        p.el.style.setProperty("--my", `${p.luz.y.toFixed(1)}px`);
      }
      p.amp += (p.meta - p.amp) * 0.08;
      const w = p.cv.clientWidth, h = p.cv.clientHeight, g = p.g;
      g.clearRect(0, 0, w, h);
      g.strokeStyle = p.color; g.lineWidth = 2; g.lineCap = "round";
      g.globalAlpha = 0.35 + 0.65 * p.amp;
      g.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const u = x / w;
        const y = h / 2 + (0.08 + 0.92 * p.amp) * (h * 0.42) * Math.sin(Math.PI * u) *
          (0.6 * Math.sin(u * 14 - t * 7) + 0.4 * Math.sin(u * 23 + t * 5));
        x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
    requestAnimationFrame(cuadroPistas);
  };
  if (pistas.length) {
    const centroPistas = new IntersectionObserver((entradas) => {
      for (const e of entradas) if (e.isIntersecting) { centrada = pistas.find((p) => p.el === e.target) || centrada; }
      encender();
    }, { rootMargin: "-38% 0px -38% 0px" });
    pistas.forEach((p) => centroPistas.observe(p.el));
    inView(document.querySelector(".pistas"), () => {
      pistasVivas = true; requestAnimationFrame(cuadroPistas);
      return () => { pistasVivas = false; };
    }, { amount: 0.01 });
  }

  // 14. Plataforma RMX: cada nombre sube desde su máscara, y se enciende la
  //     fila que pasa por el centro de la pantalla (una a la vez).
  const filas = [...document.querySelectorAll(".indice__fila")];
  filas.forEach((f) => {
    inView(f, () => {
      animate(f.querySelector(".indice__nombre > span"), { y: ["105%", "0%"] }, { duration: 1, ease: EASE });
    }, { amount: 0.5 });
  });
  if (filas.length) {
    const centro = new IntersectionObserver((entradas) => {
      for (const e of entradas) if (e.isIntersecting) {
        filas.forEach((f) => f.classList.toggle("is-on", f === e.target));
      }
    }, { rootMargin: "-40% 0px -40% 0px" });
    filas.forEach((f) => centro.observe(f));
    filas[0].classList.add("is-on");
  }
})();
