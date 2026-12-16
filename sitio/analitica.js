// MUSICAM Ecuador: Google Analytics 4 con permiso del visitante.
//
// Apagado mientras <meta name="ga4"> esté vacío: no hay aviso, no hay cookies,
// no se carga nada de Google. Lo enciende publicar.py al poner el código G-XXXX.
//
// Encendido: aparece un aviso. Google solo se carga si la persona acepta
// (Ley Orgánica de Protección de Datos Personales del Ecuador). La decisión se
// guarda en este navegador y se puede cambiar desde la política de cookies.
(() => {
  const id = (document.querySelector('meta[name="ga4"]')?.content || "").trim();
  const activa = /^G-[A-Z0-9]+$/.test(id);
  document.documentElement.classList.toggle("con-analitica", activa);
  if (!activa) return;

  const CLAVE = "musicam-analitica";          // "si" | "no"
  const decision = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
  const guardar = (v) => { try { localStorage.setItem(CLAVE, v); } catch {} };

  let cargada = false;
  const cargar = () => {
    if (cargada) return; cargada = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", id);                     // GA4 no guarda la IP completa por defecto
    const s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.append(s);
    medir();
  };

  // Lo que le interesa a la empresa: quién quiere contactar y qué se lee.
  const evento = (nombre, datos) => { if (window.gtag) gtag("event", nombre, datos || {}); };
  function medir() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a"); if (!a) return;
      const href = a.getAttribute("href") || "";
      if (/^tel:/.test(href)) evento("clic_telefono");
      else if (/wa\.me|whatsapp/.test(href)) evento("clic_whatsapp");
      else if (/^mailto:/.test(href)) evento("clic_correo");
      else if (href === "#contacto") evento("clic_contacto", { desde: a.closest("section, header, footer")?.id || a.className });
    });
    const vistas = new Set();
    const io = new IntersectionObserver((es) => es.forEach((x) => {
      if (x.isIntersecting && !vistas.has(x.target.id)) { vistas.add(x.target.id); evento("seccion_vista", { seccion: x.target.id }); }
    }), { threshold: 0.4 });
    document.querySelectorAll("section[id]").forEach((s) => io.observe(s));
    document.querySelectorAll(".pista").forEach((p) => p.addEventListener("pointerenter", () =>
      evento("caso_explorado", { caso: p.querySelector(".pista__nombre")?.textContent.trim() }), { once: true }));
  }

  // El aviso
  const aviso = () => {
    const el = document.createElement("div");
    el.className = "aviso-cookies"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Uso de Google Analytics");
    const p = document.createElement("p");
    p.textContent = "Usamos Google Analytics para saber cuántas personas visitan el sitio y qué secciones leen. Solo se activa si usted acepta. ";
    const link = document.createElement("a"); link.href = "cookies.html"; link.textContent = "Más información";
    p.append(link);
    const botones = document.createElement("div"); botones.className = "aviso-cookies__botones";
    const no = document.createElement("button"); no.type = "button"; no.textContent = "Rechazar"; no.className = "aviso-cookies__no";
    const si = document.createElement("button"); si.type = "button"; si.textContent = "Aceptar"; si.className = "aviso-cookies__si";
    botones.append(no, si); el.append(p, botones); document.body.append(el);
    requestAnimationFrame(() => el.classList.add("is-visible"));
    const cerrar = () => { el.classList.remove("is-visible"); setTimeout(() => el.remove(), 400); };
    si.addEventListener("click", () => { guardar("si"); cerrar(); cargar(); });
    no.addEventListener("click", () => { guardar("no"); cerrar(); });
  };

  // Botón para cambiar la decisión (en la política de cookies)
  document.querySelectorAll("[data-cambiar-cookies]").forEach((b) => b.addEventListener("click", () => {
    try { localStorage.removeItem(CLAVE); } catch {}
    location.reload();
  }));

  const d = decision();
  if (d === "si") cargar();
  else if (d !== "no") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", aviso); else aviso();
  }
})();
