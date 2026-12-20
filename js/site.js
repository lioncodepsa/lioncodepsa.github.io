/* LionCode — Shared interactive engine for ES / FR / EN / DE */
(function () {
  /* Precio único global: edita este valor para actualizarlo en ES / FR / EN / DE a la vez */
  const LIONCODE_PRICE = "149 €";

  const LANG = (document.documentElement.lang || "es").slice(0, 2).toLowerCase();
  const BASE = document.body.dataset.base || "";

  if (LIONCODE_PRICE) {
    document.querySelectorAll("[data-lc-price]").forEach((el) => {
      el.textContent = LIONCODE_PRICE;
    });
  }

  /* 0a. Persist manual language choice from ES/FR/EN/DE switchers */
  (function initLangPreference() {
    const langFromPath = (pathname) => {
      if (/^\/en(\/|$)/.test(pathname)) return "en";
      if (/^\/fr(\/|$)/.test(pathname)) return "fr";
      if (/^\/de(\/|$)/.test(pathname)) return "de";
      if (pathname === "/" || pathname === "/index.html") return "es";
      return "";
    };
    document.querySelectorAll('.lang-switcher a, .mobile-drawer a[href="/"], .mobile-drawer a[href^="/en"], .mobile-drawer a[href^="/fr"], .mobile-drawer a[href^="/de"]').forEach((a) => {
      a.addEventListener("click", () => {
        try {
          const u = new URL(a.getAttribute("href") || "", window.location.origin);
          const lang = langFromPath(u.pathname);
          if (lang) localStorage.setItem("lc_lang", lang);
        } catch (_) {}
      });
    });
  })();

  /* 0. Referral tracking (?ref=tiktok, ?ref=foro, ?utm_source=...) -> Telegram CTAs & lang switcher */
  (function initRefTracking() {
    const params = new URLSearchParams(window.location.search);
    let rawRef = params.get("ref") || params.get("utm_source") || "";
    rawRef = rawRef.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32);
    try {
      if (rawRef) {
        sessionStorage.setItem("lc_ref", rawRef);
      } else {
        rawRef = sessionStorage.getItem("lc_ref") || "";
      }
    } catch (_) {}
    if (!rawRef) return;

    // Propagate ?ref= across language switcher and internal navigation links (/, /fr/, /en/, /de/, /credits/, /3d/)
    document.querySelectorAll('.lang-switcher a, a[href="/"], a[href^="/fr"], a[href^="/en"], a[href^="/de"], a[href^="/credits"], a[href^="/3d"]').forEach((a) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:")) return;
      try {
        const u = new URL(href, window.location.origin);
        u.searchParams.set("ref", rawRef);
        a.setAttribute("href", u.pathname + u.search + u.hash);
      } catch (_) {}
    });

    // Append [ref: source] to all Telegram CTA links so you see the exact origin in Telegram
    const tag = ` [ref:${rawRef}]`;
    document.querySelectorAll('a[href*="t.me/lioncodepsa"]').forEach((a) => {
      try {
        const u = new URL(a.href);
        const curText = u.searchParams.get("text");
        if (curText) {
          if (!curText.includes("[ref:")) u.searchParams.set("text", curText + tag);
        } else {
          u.searchParams.set("text", `LionCode${tag}`);
        }
        a.href = u.toString();
      } catch (_) {}
    });
  })();

  const STR = {
    es: {
      vinInvalid: "<b>VIN no válido:</b> debe tener exactamente 17 caracteres alfanuméricos (sin letras I, O ni Q).",
      vinNoBrand: (w) => `<b>No compatible (${w}):</b> el prefijo del fabricante no corresponde a vehículos del grupo PSA / Stellantis soportados.`,
      vinExtPlat: (b, v) => `<b>NO COMPATIBLE:</b> ${b} (${v}) corresponde a una plataforma externa (Toyota B0, Mitsubishi o Fiat Sevel/Tofas).`,
      vinFiatOnly: "<b>NO COMPATIBLE:</b> en Fiat solo aplican los modelos sobre plataforma PSA K0/K9 (Scudo III, Ulysse, Doblò III).",
      vinUnknown: (b, v) => `<b>NO RECONOCIDO:</b> ${b} (código ${v}) no coincide con ningún modelo de nuestra lista de compatibles. No lo garantizamos: escríbenos con el VIN y te lo confirmamos antes de comprar.`,
      vinPartial: (b, m) => `<span class="badge b-part">SOPORTE PARCIAL · AEE2004</span> <b>${b} — ${m}</b><br><span class="muted">Pines OBD: 3/8 (automático en LionCode) · KWP2000 (10 ECUs: radio RD4/RD45, pantallas, dirección DAE_BVH2, airbag, audio). Sin BSI2004.</span>`,
      vinFull: (b, m, y, nea) => `<span class="badge ${nea !== false ? "b-nea" : "b-full"}">${nea !== false ? "COMPLETO (SOLO LECTURA CON SGW)" : "SOPORTE COMPLETO"} · ${nea === null ? "AEE2010 / NEA2020" : nea ? "NEA2020" : "AEE2010"}</span> <b>${b} — ${m}${y ? " (" + y + ")" : ""}</b><br><span class="muted">Pines OBD: <b>${nea === null ? "3/8 o 6/14" : nea ? "6/14" : "3/8"}</b> (selección automática en LionCode) · Diagnóstico DTC, asistentes CarPlay/cámara/mantenimiento y telecodificación.${nea !== false ? " Nota: si el coche tiene la pasarela de seguridad (SGW) activa, solo podrás leer; las escrituras (CarPlay, cámara, codificación) quedan bloqueadas." : ""}</span>`,
      fullBadge: "Completo",
      fullSgwBadge: "Completo (solo lectura con SGW)",
      partBadge: "Parcial",
      platLabel: "Plataforma",
      archLabel: "Arq.",
      showingFeatured: (a, b) => `Mostrando ${a} modelos destacados de ${b} gamas compatibles (usa los filtros o pulsa ver todos).`,
      showingAll: (a, b) => `Mostrando ${a} de ${b} gamas de vehículos compatibles.`,
      showMoreBtn: (tot, rem) => `Mostrar las ${tot} gamas compatibles (+${rem} modelos más)`,
      sgwGeneric: "NEA2020 reciente (2021–2024+): con la pasarela de seguridad (SGW) activa, LionCode solo lee; las escrituras quedan bloqueadas."
    },
    fr: {
      vinInvalid: "<b>VIN invalide :</b> il doit contenir exactement 17 caractères alphanumériques (sans les lettres I, O ni Q).",
      vinNoBrand: (w) => `<b>Non compatible (${w}) :</b> ce préfixe constructeur ne correspond pas à un véhicule PSA / Stellantis pris en charge.`,
      vinExtPlat: (b, v) => `<b>NON COMPATIBLE :</b> ${b} (${v}) repose sur une plateforme externe (Toyota B0, Mitsubishi ou Fiat Sevel/Tofas).`,
      vinFiatOnly: "<b>NON COMPATIBLE :</b> chez Fiat, seuls les modèles sur plateforme PSA K0/K9 sont compatibles (Scudo III, Ulysse, Doblò III).",
      vinUnknown: (b, v) => `<b>NON RECONNU :</b> ${b} (code ${v}) ne correspond à aucun modèle de notre liste de compatibilité. Nous ne le garantissons pas : écrivez-nous avec le VIN et nous vous confirmerons avant l’achat.`,
      vinPartial: (b, m) => `<span class="badge b-part">SUPPORT PARTIEL · AEE2004</span> <b>${b} — ${m}</b><br><span class="muted">Broches OBD : 3/8 (automatique sur LionCode) · KWP2000 (10 calculateurs : autoradio RD4/RD45, écrans, direction DAE_BVH2, airbag, audio). Sans BSI2004.</span>`,
      vinFull: (b, m, y, nea) => `<span class="badge ${nea !== false ? "b-nea" : "b-full"}">${nea !== false ? "COMPLET (LECTURE SEULE AVEC SGW)" : "SUPPORT COMPLET"} · ${nea === null ? "AEE2010 / NEA2020" : nea ? "NEA2020" : "AEE2010"}</span> <b>${b} — ${m}${y ? " (" + y + ")" : ""}</b><br><span class="muted">Broches OBD : <b>${nea === null ? "3/8 ou 6/14" : nea ? "6/14" : "3/8"}</b> (sélection automatique LionCode) · Diagnostic DTC, assistants CarPlay/caméra/entretien et télécodage.${nea !== false ? " Note : si la passerelle de sécurité (SGW) est active, lecture seule ; les écritures (CarPlay, caméra, codage) sont bloquées." : ""}</span>`,
      fullBadge: "Complet",
      fullSgwBadge: "Complet (lecture seule avec SGW)",
      partBadge: "Partiel",
      platLabel: "Plateforme",
      archLabel: "Arch.",
      showingFeatured: (a, b) => `Affichage de ${a} modèles populaires sur ${b} gammes compatibles (filtrez ou affichez tout).`,
      showingAll: (a, b) => `Affichage de ${a} sur ${b} gammes compatibles.`,
      showMoreBtn: (tot, rem) => `Afficher les ${tot} gammes compatibles (+${rem} modèles)`,
      sgwGeneric: "NEA2020 récent (2021–2024+) : avec la passerelle de sécurité (SGW) active, LionCode lit uniquement ; les écritures sont bloquées."
    },
    en: {
      vinInvalid: "<b>Invalid VIN:</b> must be exactly 17 alphanumeric characters (no letters I, O or Q).",
      vinNoBrand: (w) => `<b>Not compatible (${w}):</b> manufacturer prefix does not match supported PSA / Stellantis vehicles.`,
      vinExtPlat: (b, v) => `<b>NOT COMPATIBLE:</b> ${b} (${v}) uses an external platform (Toyota B0, Mitsubishi or Fiat Sevel/Tofas).`,
      vinFiatOnly: "<b>NOT COMPATIBLE:</b> for Fiat, only PSA K0/K9 platform vans apply (Scudo III, Ulysse, Doblò III).",
      vinUnknown: (b, v) => `<b>NOT RECOGNISED:</b> ${b} (code ${v}) does not match any model on our compatibility list. We cannot guarantee it: send us the VIN and we will confirm before you buy.`,
      vinPartial: (b, m) => `<span class="badge b-part">PARTIAL SUPPORT · AEE2004</span> <b>${b} — ${m}</b><br><span class="muted">OBD pins: 3/8 (automatic on LionCode) · KWP2000 (10 ECUs: RD4/RD45 radio, displays, DAE_BVH2 steering, airbag, audio). No BSI2004.</span>`,
      vinFull: (b, m, y, nea) => `<span class="badge ${nea !== false ? "b-nea" : "b-full"}">${nea !== false ? "FULL (READ-ONLY WITH SGW)" : "FULL SUPPORT"} · ${nea === null ? "AEE2010 / NEA2020" : nea ? "NEA2020" : "AEE2010"}</span> <b>${b} — ${m}${y ? " (" + y + ")" : ""}</b><br><span class="muted">OBD pins: <b>${nea === null ? "3/8 or 6/14" : nea ? "6/14" : "3/8"}</b> (automatic on LionCode) · DTC diagnostics, CarPlay/camera/maintenance wizards & coding.${nea !== false ? " Note: if the car has an active Secure Gateway (SGW), read-only; writes (CarPlay, camera, coding) are blocked." : ""}</span>`,
      fullBadge: "Full",
      fullSgwBadge: "Full (read-only with SGW)",
      partBadge: "Partial",
      platLabel: "Platform",
      archLabel: "Arch.",
      showingFeatured: (a, b) => `Showing ${a} popular models out of ${b} compatible ranges (use filters or show all).`,
      showingAll: (a, b) => `Showing ${a} of ${b} compatible vehicle ranges.`,
      showMoreBtn: (tot, rem) => `Show all ${tot} compatible ranges (+${rem} more)`,
      sgwGeneric: "Recent NEA2020 (2021–2024+): with an active Secure Gateway (SGW), LionCode can only read; writes are blocked."
    },
    de: {
      vinInvalid: "<b>Ungültige FIN (VIN):</b> muss genau 17 alphanumerische Zeichen haben (ohne I, O oder Q).",
      vinNoBrand: (w) => `<b>Nicht kompatibel (${w}):</b> Herstellerpräfix gehört nicht zu unterstützten PSA / Stellantis-Fahrzeugen.`,
      vinExtPlat: (b, v) => `<b>NICHT KOMPATIBEL:</b> ${b} (${v}) nutzt eine Fremdplattform (Toyota B0, Mitsubishi oder Fiat Sevel/Tofas).`,
      vinFiatOnly: "<b>NICHT KOMPATIBEL:</b> bei Fiat werden nur PSA-K0/K9-Modelle unterstützt (Scudo III, Ulysse, Doblò III).",
      vinUnknown: (b, v) => `<b>NICHT ERKANNT:</b> ${b} (Code ${v}) passt zu keinem Modell unserer Kompatibilitätsliste. Keine Garantie: Schreiben Sie uns die FIN, wir bestätigen vor dem Kauf.`,
      vinPartial: (b, m) => `<span class="badge b-part">TEILUNTERSTÜTZUNG · AEE2004</span> <b>${b} — ${m}</b><br><span class="muted">OBD-Pins: 3/8 (automatisch in LionCode) · KWP2000 (10 Steuergeräte: RD4/RD45 Radio, Displays, DAE_BVH2 Lenkung, Airbag, Audio). Ohne BSI2004.</span>`,
      vinFull: (b, m, y, nea) => `<span class="badge ${nea !== false ? "b-nea" : "b-full"}">${nea !== false ? "UMFANGREICH (NUR LESEN MIT SGW)" : "VOLLE UNTERSTÜTZUNG"} · ${nea === null ? "AEE2010 / NEA2020" : nea ? "NEA2020" : "AEE2010"}</span> <b>${b} — ${m}${y ? " (" + y + ")" : ""}</b><br><span class="muted">OBD-Pins: <b>${nea === null ? "3/8 oder 6/14" : nea ? "6/14" : "3/8"}</b> (automatisch in LionCode) · DTC-Diagnose, CarPlay/Kamera/Wartungs-Assistenten & Codierung.${nea !== false ? " Hinweis: Bei aktivem Secure Gateway (SGW) nur Lesezugriff; Schreibvorgänge (CarPlay, Kamera, Codierung) sind gesperrt." : ""}</span>`,
      fullBadge: "Voll",
      fullSgwBadge: "Umfangreich (nur Lesen mit SGW)",
      partBadge: "Teilweise",
      platLabel: "Plattform",
      archLabel: "Arch.",
      showingFeatured: (a, b) => `${a} beliebte Modelle von ${b} kompatiblen Baureihen (Filter nutzen oder alle anzeigen).`,
      showingAll: (a, b) => `${a} von ${b} kompatiblen Baureihen angezeigt.`,
      showMoreBtn: (tot, rem) => `Alle ${tot} kompatiblen Baureihen anzeigen (+${rem} weitere)`,
      sgwGeneric: "Neuere NEA2020 (2021–2024+): Bei aktivem Secure Gateway (SGW) kann LionCode nur lesen; Schreibvorgänge sind gesperrt."
    }
  };
  const T = STR[LANG] || STR.es;

  /* Etiquetas del catálogo traducidas (los datos están en inglés técnico) */
  const CHIP_WORDS = {
    es: { "Camera": "Cámara", "Battery": "Batería", "Tailgate": "Portón", "Steering": "Dirección", "Sensors": "Sensores", "Facelift": "Restyling", "Pre": "Antes del restyling", "S&S": "Start&Stop", "10 ECUs": "10 centralitas" },
    fr: { "Camera": "Caméra", "Battery": "Batterie", "Tailgate": "Hayon", "Steering": "Direction", "Sensors": "Capteurs", "Facelift": "Restylage", "Pre": "Avant restylage", "S&S": "Start&Stop", "10 ECUs": "10 calculateurs" },
    de: { "Camera": "Kamera", "Battery": "Batterie", "Tailgate": "Heckklappe", "Steering": "Lenkung", "Sensors": "Sensoren", "Facelift": "Facelift", "Pre": "Vor Facelift", "S&S": "Start-Stopp", "10 ECUs": "10 Steuergeräte" }
  };
  const chipLabel = (c) => {
    const w = CHIP_WORDS[LANG];
    if (!w) return c;
    return c.replace(/10 ECUs|S&S|\b(Camera|Battery|Tailgate|Steering|Sensors|Facelift|Pre)\b/g, (m) => w[m] || m);
  };

  /* 1. Mobile burger menu */
  const burger = document.getElementById("btnBurger");
  const drawer = document.getElementById("mobileDrawer");
  if (burger && drawer) {
    burger.onclick = () => drawer.classList.toggle("open");
    drawer.querySelectorAll("a").forEach((a) => {
      a.onclick = () => drawer.classList.remove("open");
    });
  }

  /* 2. Lightbox fullscreen zoom */
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const lbClose = document.getElementById("lbClose");
  function openLightbox(src, cap) {
    if (!lb || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = cap || "";
    if (lbCap) lbCap.textContent = cap || "";
    lb.classList.add("open");
  }
  function closeLightbox() { if (lb) lb.classList.remove("open"); }
  if (lbClose) lbClose.onclick = closeLightbox;
  if (lb) lb.onclick = (e) => { if (e.target === lb) closeLightbox(); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  /* 3. Hero product gallery */
  const heroImg = document.getElementById("heroMainImg");
  const heroCap = document.getElementById("heroCaption");
  const heroWrap = document.getElementById("heroMainWrap");
  document.querySelectorAll("#productThumbs .p-thumb").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll("#productThumbs .p-thumb").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (heroImg) heroImg.src = btn.dataset.src;
      if (heroCap) heroCap.textContent = btn.dataset.cap;
    };
  });
  if (heroWrap && heroImg) heroWrap.onclick = () => openLightbox(heroImg.src, heroCap ? heroCap.textContent : "");

  /* 4. Interactive smartphone mockup */
  const phoneImg = document.getElementById("phoneScreenImg");
  const phoneWrap = document.getElementById("phoneScreenWrap");
  let phoneCap = phoneImg ? phoneImg.alt : "";
  document.querySelectorAll("#appTabs .app-tab").forEach((tab) => {
    tab.onclick = () => {
      document.querySelectorAll("#appTabs .app-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      if (phoneImg) phoneImg.src = tab.dataset.img;
      phoneCap = tab.dataset.cap || "";
    };
  });
  if (phoneWrap && phoneImg) phoneWrap.onclick = () => openLightbox(phoneImg.src, phoneCap);

  /* 5. Zoom on radio screen photos */
  document.querySelectorAll("[data-zoom]").forEach((el) => {
    el.onclick = () => openLightbox(el.dataset.zoom, el.dataset.zcap);
  });

  /* 6. Lazy-load 3D hardware viewer (/3d/viewer.html) */
  const vBox = document.getElementById("viewer-3d-container");
  const vPoster = document.getElementById("viewer-poster");
  const vIframe = document.getElementById("viewer-iframe");
  const vOverlay = document.getElementById("viewer-overlay");
  if (vBox && vIframe) {
    let loaded = false;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && !loaded) {
          vIframe.src = vIframe.dataset.src;
          vIframe.style.display = "block";
          if (vPoster) vPoster.style.display = "none";
          vIframe.onload = () => {
            loaded = true;
            if (vOverlay && window.innerWidth <= 1024) vOverlay.style.display = "flex";
          };
          obs.unobserve(vBox);
        }
      });
    }, { threshold: 0.1 });
    obs.observe(vBox);
    if (vOverlay) {
      vOverlay.onclick = () => { vOverlay.style.display = "none"; };
    }
  }

  /* 7. VIN Compatibility Decoder
     Lista blanca estricta: solo se da por compatible un VIN cuyo WMI + familia (pos. 4)
     + versión (pos. 5) + año (pos. 10) coincide con un modelo del catálogo, comprobado con
     VIN reales. Cualquier otra combinación => "no reconocido" (nunca "compatible" por defecto). */
  const WMI = {
    VF3: "Peugeot", VR3: "Peugeot", "8AD": "Peugeot", "936": "Peugeot",
    VF7: "Citroën", VR7: "Citroën", "8BC": "Citroën", "935": "Citroën",
    VR1: "DS Automobiles",
    VXK: "Opel / Vauxhall", W0V: "Opel / Vauxhall", W0L: "Opel / Vauxhall", VXE: "Opel / Vauxhall",
    YAR: "Toyota", ZFA: "Fiat", VXF: "Fiat", VYF: "Fiat"
  };
  // Letra de año (pos. 10). En VIN PSA anteriores a ~2010 aquí hay una cifra (año no deducible).
  const YEAR_MAP = { A:2010,B:2011,C:2012,D:2013,E:2014,F:2015,G:2016,H:2017,J:2018,K:2019,L:2020,M:2021,N:2022,P:2023,R:2024,S:2025,T:2026,V:2027 };
  // Plataformas externas conocidas (pos. 4-5): 107/108/C1, 4007/C-Crosser, 4008/C4 Aircross, Bipper/Nemo, Boxer/Jumper.
  const NO_COMPAT = new Set(["PM","PN","PS","VU","VV","BU","AA","AB","YA","YB","YC","YD","YE"]);
  // [WMIs, pos.4, pos.5 admitidas ("" = cualquiera), modelo (o mapa por pos.5), clave, desde, hasta]
  // "desde" >= 2010 obliga a que la pos. 10 sea una letra de año dentro del rango (descarta 406, C5 I, Xsara, 807/C8...).
  const PSA_P = ["VF3"], PSA_C = ["VF7"];
  const MODELS = [
    [PSA_P, "W", "ABCE",  "207", "P:W", 2006, 2015],
    [PSA_P, "3", "BCEH",  "307 (fase 2, 2005–2008)", "P:3", 2001, 2009],
    [PSA_P, "4", "ABCEH", "308 I", "P:4", 2007, 2014],                  // 4J = RCZ: excluido
    [PSA_P, "0", "UE",    { U:"3008 I", E:"5008 I" }, "P:0", 2009, 2017],
    [PSA_P, "C", "ACU",   { A:"208 I", C:"208 I", U:"2008 I" }, "P:C", 2012, 2020],
    [PSA_P, "D", "D",     "301", "P:D", 2012, 2021],
    [PSA_P, "L", "BCHP",  { B:"308 II", C:"308 SW II", H:"308 II", P:"308 II" }, "P:L", 2013, 2022],
    [PSA_P, "M", "",      "3008 II / 5008 II", "P:M", 2016, 2024],
    [PSA_P, "8", "DEU",   { D:"508 I", E:"508 I / 508 SW I", U:"508 RXH" }, "P:8", 2010, 2019],
    [["VR3"], "U", "",    { P:"208 II", H:"e-208", S:"2008 II", K:"e-2008", _:"208 II / 2008 II" }, "P:U", 2019, 2027],
    [["VR3"], "F", "",    "308 III / 408 / 508 II", "P:F", 2018, 2027],
    [["VR3"], "E", "",    "K9 (Partner / Rifter)", "P:E", 2018, 2027],  // VF3E = 807: excluido
    [["VF3", "VR3"], "V", "", "K0 (Expert / Traveller)", "P:V", 2016, 2027],
    [PSA_C, "S", "CXAB",  { C:"C3 II", X:"C3 III", A:"DS 3", B:"DS 3 Cabrio" }, "C:S", 2009, 2025], // SH = C3 Picasso: excluido
    [PSA_C, "L", "AC",    "C4 I", "C:L", 2004, 2011],
    [PSA_C, "U", "ABDE",  "C4 Picasso I", "C:U", 2006, 2014],
    [PSA_C, "2", "R",     "C3 Aircross I", "C:2", 2017, 2025],
    [PSA_C, "D", "D",     "C-Elysée", "C:D", 2012, 2023],              // VF7DC/DE = C5 I: excluido
    [PSA_C, "N", "CX",    { C:"C4 II", X:"DS 4 I" }, "C:N", 2010, 2019], // VF7N0-2 = Xsara: excluido
    [PSA_C, "0", "BP",    "C4 Cactus", "C:0", 2014, 2022],
    [PSA_C, "3", "ADE",   "C4 Picasso II / SpaceTourer", "C:3", 2013, 2023],
    [PSA_C, "R", "DW",    "C5 II (X7)", "C:R", 2008, 2018],            // VF7RC/RE = C5 I: excluido
    [PSA_C, "K", "",      "DS 5", "C:K", 2011, 2019],
    [["VR7"], "A", "",    "C5 Aircross", "C:A", 2018, 2026],
    [["VR7"], "B", "",    { A:"C4 III", C:"ë-C4", D:"C4 X", _:"C4 III / C4 X" }, "C:B", 2020, 2027],
    [["VR7"], "N", "",    "C5 X", "C:N7", 2021, 2027],
    [["VR7"], "E", "",    "K9 (Berlingo)", "C:E", 2018, 2027],         // VF7E = C8: excluido
    [["VF7", "VR7"], "V", "", "K0 (Jumpy / SpaceTourer)", "C:V", 2016, 2027],
    [["VR1"], "U", "",    "DS 3 Crossback / DS 3", "D:U", 2019, 2027],
    [["VR1"], "F", "",    "DS 4 II", "D:F", 2021, 2027],
    [["VR1"], "J", "",    "DS 7", "D:J", 2017, 2027],
    [["VR1"], "X", "",    "DS 9", "D:X", 2020, 2027],
    [["VXK"], "U", "",    { P:"Corsa F", H:"Corsa-e", S:"Mokka B", K:"Mokka-e", _:"Corsa F / Mokka B" }, "O:U", 2019, 2027],
    [["VXK"], "F", "",    "Astra L", "O:F", 2021, 2027],
    [["W0V", "VXK"], "7", "", "Crossland", "O:7", 2017, 2025],
    [["W0V"], "Z", "",    "Grandland X", "O:Z", 2017, 2025],           // W0VZ también es Insignia B: se filtra por motor
    [["W0V"], "E", "",    "K9 (Combo E / Combo Life)", "O:E", 2018, 2027],
    [["VXE"], "V", "",    "K0 (Vivaro C / Zafira Life)", "O:V", 2019, 2027],
    [["YAR"], "E", "",    "K9 (Proace City)", "T:E", 0, 0],            // Toyota: pos. 10 no es el año
    [["YAR"], "V", "",    "K0 (Proace / Proace Verso)", "T:V", 0, 0],  // YARX = Proace I, YART = Proace Max: excluidos
    [["VYF"], "E", "",    "K9 (Doblò III)", "F:E", 2022, 2027],
    [["VXF"], "V", "",    "K0 (Scudo III / Ulysse)", "F:V", 2022, 2027]
  ];
  // Grandland X (W0VZ) lleva códigos de motor PSA en pos. 6-7; el Insignia B (también W0VZ) no.
  const PSA_ENGINE = /^(HN|HM|HP|YH|BH|EH|AH|RH|5G|5F|DG|ZK|9H|8H)$/;
  // AEE2004 (soporte parcial): clave de familia, o clave + versión.
  const PARTIAL = new Set(["P:W", "P:3", "P:4", "P:0", "C:L", "C:U", "C:R", "C:S:C", "C:S:A", "C:S:B"]);
  // Familias que pasan a NEA2020 en el año indicado (antes AEE2010).
  const NEA_FROM = { "P:U":2023, "O:U":2023, "D:U":2023, "C:B":2023, "D:J":2023, "D:X":2023, "P:F":2023,
    "P:E":2024, "C:E":2024, "O:E":2024, "T:E":2024, "F:E":2024, "P:V":2024, "C:V":2024, "O:V":2024, "T:V":2024, "F:V":2024 };
  // EMP2 V3 nacidos con NEA2020: DS 4 II, Astra L, C5 X.
  const NEA_ALWAYS = new Set(["D:F", "O:F", "C:N7"]);

  function checkVin() {
    const inp = document.getElementById("vinInput");
    const box = document.getElementById("vinResult");
    if (!inp || !box) return;
    const vin = inp.value.trim().toUpperCase().replace(/[\s-]/g, "");
    box.style.display = "block";
    const fail = (html) => { box.className = "vin-result err"; box.innerHTML = html; };
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) return fail(T.vinInvalid);
    const wmi = vin.slice(0, 3), vds2 = vin.slice(3, 5), f4 = vin[3], f5 = vin[4];
    const brand = WMI[wmi];
    if (!brand) return fail(T.vinNoBrand(wmi));
    if (NO_COMPAT.has(vds2)) return fail(T.vinExtPlat(brand, vds2));
    if (wmi === "ZFA") return fail(T.vinFiatOnly);

    const year = YEAR_MAP[vin[9]] || 0;
    const m = MODELS.find((e) => e[0].includes(wmi) && e[1] === f4 && (!e[2] || e[2].includes(f5)));
    const unknown = () => { box.className = "vin-result warn"; box.innerHTML = T.vinUnknown(brand, vds2); };
    if (!m) return unknown();
    const [, , , names, key, yFrom, yTo] = m;
    if (yFrom) {
      if (year && (year < yFrom || year > yTo)) return unknown();   // año fuera de la producción del modelo
      if (!year && yFrom >= 2010) return unknown();                  // VIN antiguo con familia de un modelo reciente
    }
    if (key === "O:Z" && !PSA_ENGINE.test(vin.slice(5, 7))) return unknown();
    let model = typeof names === "object" ? (names[f5] || names._) : names;
    if (!model) return unknown();
    const shownYear = yFrom ? year : 0;

    if (PARTIAL.has(key) || PARTIAL.has(key + ":" + f5)) {
      box.className = "vin-result warn";
      box.innerHTML = T.vinPartial(brand, model);
      return;
    }
    let nea = false;                        // true = NEA2020 · false = AEE2010 · null = depende (3/8 o 6/14)
    if (NEA_ALWAYS.has(key)) nea = true;
    else if (NEA_FROM[key]) nea = shownYear ? shownYear >= NEA_FROM[key] : null;
    // VR3F: 508 II (AEE2010, hasta 2022) comparte prefijo con 308 III / 408 (NEA2020, desde 2021).
    if (key === "P:F" && shownYear) {
      if (shownYear <= 2020) { nea = false; model = "508 II"; }
      else if (shownYear <= 2022) nea = null;
    }
    box.className = "vin-result ok";
    box.innerHTML = T.vinFull(brand, model, shownYear || "", nea);
  }

  const btnVin = document.getElementById("btnCheckVin");
  const vinInput = document.getElementById("vinInput");
  if (btnVin) btnVin.onclick = checkVin;
  if (vinInput) vinInput.onkeydown = (e) => { if (e.key === "Enter") checkVin(); };
  document.querySelectorAll(".vin-sample").forEach((btn) => {
    btn.onclick = () => {
      if (vinInput) vinInput.value = btn.dataset.vin;
      checkVin();
    };
  });

  /* 8. 38-Vehicle Interactive Catalog */
  const VEHICLES = [
    { brand: "Peugeot", model: "207 / 307 CAN / 308 I / 3008 I / 5008 I", code: "A7 / T6 / T7 / T84 / T87", years: "2005–2017", arch: "AEE2004", pins: "3/8", level: "PARTIAL", ev: false, radio: true, nea: false, featured: false, img: "images/vehiculos/peugeot_207_308_i.webp", chips: ["RD4 / RD45 VIN", "AUX / Bluetooth", "EMF / MATT", "DAE_BVH2", "DTC (10 ECUs)"] },
    { brand: "Peugeot", model: "208 I / 2008 I", code: "A9 / A94", years: "2012–2019", arch: "AEE2010", pins: "3/8", level: "FULL", ev: false, radio: false, nea: false, featured: true, img: "images/vehiculos/peugeot_208_i.webp", chips: ["BSI2010", "CarPlay / NAC / RCC", "Camera", "Battery / AdBlue / S&S", "DTC"] },
    { brand: "Peugeot", model: "208 II / e-208 · 2008 II / e-2008", code: "P21 / P24 (CMP)", years: "2019+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: true, sgw: true, img: "images/vehiculos/peugeot_208_ii.webp", chips: ["BSI / NAC / IVI", "CarPlay / Camera", "CIROCCO 3D", "ADAS", "EV (AVAS)", "DTC"] },
    { brand: "Peugeot", model: "301", code: "M33", years: "2012–2023", arch: "AEE2010", pins: "3/8", level: "FULL", ev: false, radio: true, nea: false, featured: false, img: "images/vehiculos/peugeot_301.webp", chips: ["BSI2010", "EMF_C_UDS", "RD45 / RCC", "Steering", "DTC"] },
    { brand: "Peugeot", model: "308 II / 308 SW II", code: "T9 (EMP2)", years: "2013–2021", arch: "AEE2010", pins: "3/8", level: "FULL", ev: false, radio: false, nea: false, featured: true, img: "images/vehiculos/peugeot_308_ii.webp", chips: ["BSI2010", "Retrofit NAC / CarPlay", "Camera 180°", "AdBlue / Battery / S&S", "ADAS / ESP", "DTC"] },
    { brand: "Peugeot", model: "308 III / SW III · 408", code: "P5 / P54 (EMP2 V3)", years: "2021+", arch: "NEA2020", pins: "6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/peugeot_308_iii.webp", chips: ["IVI / FMUX / BSRF", "Visiopark 360°", "ADAS", "EV / PHEV", "DTC"] },
    { brand: "Peugeot", model: "3008 II / 5008 II", code: "P84 / P87 (EMP2)", years: "2016–2024", arch: "AEE2010", pins: "3/8", level: "FULL", ev: true, radio: false, nea: false, featured: true, img: "images/vehiculos/peugeot_3008_ii.webp", chips: ["BSI2010", "CarPlay / NAC / RCC", "i-Cockpit CIROCCO", "Visiopark 360°", "Tailgate", "AdBlue / S&S", "DTC"] },
    { brand: "Peugeot", model: "508 I / SW / RXH", code: "W2", years: "2010–2018", arch: "AEE2010", pins: "3/8", level: "FULL", ev: false, radio: false, nea: false, featured: false, img: "images/vehiculos/peugeot_508_i.webp", chips: ["BSI2010", "HUD VTH2010", "Tailgate", "Battery / AdBlue", "DTC"] },
    { brand: "Peugeot", model: "508 II / SW II", code: "R8 (EMP2)", years: "2018+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/peugeot_508_ii.webp", chips: ["BSI / NAC / IVI", "CIROCCO", "Visiopark 360°", "Tailgate", "PHEV", "DTC"] },
    { brand: "Peugeot", model: "Partner III / Rifter · e-Rifter", code: "K9", years: "2018+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: true, sgw: true, img: "images/vehiculos/peugeot_rifter.webp", chips: ["BSI2010", "CarPlay / Camera", "AdBlue / Battery", "HUD / ADAS", "EV", "DTC"] },
    { brand: "Peugeot", model: "Expert III / Traveller · e-Traveller", code: "K0", years: "2016+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/peugeot_traveller.webp", chips: ["BSI2010", "CarPlay / Visiopark", "AdBlue / Battery", "HUD / ADAS", "EV", "DTC"] },

    { brand: "Citroën", model: "C3 II / C4 I / C4 Picasso I", code: "A51 / B5 / B58", years: "2004–2016", arch: "AEE2004", pins: "3/8", level: "PARTIAL", ev: false, radio: true, nea: false, featured: false, img: "images/vehiculos/citroen_c4_i.webp", chips: ["RD4 / RD45 VIN", "AUX / Bluetooth", "EMF / MATT", "DAE_BVH2", "DTC (10 ECUs)"] },
    { brand: "Citroën", model: "C3 III / C3 Aircross I", code: "B618 / A88", years: "2016–2024", arch: "AEE2010", pins: "3/8", level: "FULL", ev: false, radio: false, nea: false, featured: true, img: "images/vehiculos/citroen_c3_iii.webp", chips: ["BSI2010", "CarPlay / NAC / RCC", "Camera", "HUD (Aircross)", "AdBlue / S&S", "DTC"] },
    { brand: "Citroën", model: "C-Elysée", code: "M43", years: "2012–2023", arch: "AEE2010", pins: "3/8", level: "FULL", ev: false, radio: true, nea: false, featured: false, img: "images/vehiculos/citroen_c_elysee.webp", chips: ["BSI2010", "EMF_C_UDS", "RD45 / RCC", "Steering", "DTC"] },
    { brand: "Citroën", model: "C4 II / C4 Cactus", code: "B7 / E3", years: "2010–2020", arch: "AEE2010", pins: "3/8", level: "FULL", ev: false, radio: true, nea: false, featured: false, img: "images/vehiculos/citroen_c4_ii.webp", chips: ["BSI2010", "NAC / RCC / RD45", "MATT2010", "ESP / Sensors", "DTC"] },
    { brand: "Citroën", model: "C4 Picasso II / SpaceTourer", code: "B78 (EMP2)", years: "2013–2022", arch: "AEE2010", pins: "3/8", level: "FULL", ev: false, radio: false, nea: false, featured: false, img: "images/vehiculos/citroen_c4_picasso_ii.webp", chips: ["BSI2010", "CIROCCO_B78", "Visiopark 360°", "Tailgate", "AdBlue / S&S", "DTC"] },
    { brand: "Citroën", model: "C4 III / ë-C4 · C4 X", code: "C41 / C43 (CMP)", years: "2020+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/citroen_c4_iii.webp", chips: ["BSI / NAC / IVI", "HUD / ADAS", "VP360", "EV (AVAS)", "DTC"] },
    { brand: "Citroën", model: "C5 II (X7)", code: "X7", years: "2008–2017", arch: "AEE2004 / AEE2010", pins: "3/8", level: "PARTIAL", ev: false, radio: true, nea: false, featured: false, img: "images/vehiculos/citroen_c5_ii.webp", chips: ["AEE2004: 10 ECUs", "AEE2010: BSI2010", "RD4 / RD45", "DTC"] },
    { brand: "Citroën", model: "C5 Aircross", code: "C84 (EMP2)", years: "2018+", arch: "AEE2010", pins: "3/8", level: "FULL", ev: true, radio: false, nea: false, featured: true, img: "images/vehiculos/citroen_c5_aircross.webp", chips: ["BSI2010", "CarPlay / NAC / RCC", "CIROCCO", "Visiopark 360°", "Tailgate", "PHEV", "DTC"] },
    { brand: "Citroën", model: "C5 X", code: "E43 (EMP2 V3)", years: "2021+", arch: "NEA2020", pins: "6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/citroen_c5_x.webp", chips: ["IVI / FMUX / BSRF", "ADAS / VP360", "PHEV", "DTC"] },
    { brand: "Citroën", model: "Berlingo III / ë-Berlingo", code: "K9", years: "2018+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: true, sgw: true, img: "images/vehiculos/citroen_berlingo_iii.webp", chips: ["BSI2010", "CarPlay / Camera", "AdBlue / Battery", "HUD / ADAS", "EV", "DTC"] },
    { brand: "Citroën", model: "Jumpy III / SpaceTourer · ë-", code: "K0", years: "2016+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/citroen_spacetourer.webp", chips: ["BSI2010", "CarPlay / Camera", "HUD / ADAS", "AdBlue / Battery", "EV", "DTC"] },

    { brand: "DS", model: "DS 3 / DS 3 Cabrio (I)", code: "A55 / A56", years: "2010–2019", arch: "AEE2004 / AEE2010", pins: "3/8", level: "PARTIAL", ev: false, radio: true, nea: false, featured: false, img: "images/vehiculos/ds_3_i.webp", chips: ["Pre: 10 ECUs KWP", "Facelift: BSI2010 + NAC/RCC", "CarPlay / Camera", "DTC"] },
    { brand: "DS", model: "DS 3 Crossback / DS 3 E-TENSE", code: "D34 (CMP)", years: "2019+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/ds_3_crossback.webp", chips: ["BSI / NAC / IVI", "HUD / CIROCCO", "EV (AVAS)", "DTC"] },
    { brand: "DS", model: "DS 4 I / DS 5", code: "B75 / B81", years: "2011–2018", arch: "AEE2010", pins: "3/8", level: "FULL", ev: false, radio: true, nea: false, featured: false, img: "images/vehiculos/ds_5.webp", chips: ["BSI2010", "HUD (DS 5)", "NAC / RCC / RD45", "AdBlue / Battery", "DTC"] },
    { brand: "DS", model: "DS 4 II", code: "D41 (EMP2 V3)", years: "2021+", arch: "NEA2020", pins: "6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/ds_4_ii.webp", chips: ["IVI / FMUX / BSRF", "ADAS / VP360", "PHEV", "DTC"] },
    { brand: "DS", model: "DS 7 Crossback / DS 7 · DS 9", code: "X74 / X83 (EMP2)", years: "2018+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/ds_7.webp", chips: ["BSI / NAC / IVI", "CIROCCO", "VP360 / Tailgate", "E-TENSE", "DTC"] },

    { brand: "Opel", model: "Corsa F / Corsa-e", code: "P2JO (CMP)", years: "2019+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: true, sgw: true, img: "images/vehiculos/opel_corsa_f.webp", chips: ["BSI2010", "CarPlay / NAC / RCC / IVI", "Camera / ADAS", "EV (AVAS)", "DTC"] },
    { brand: "Opel", model: "Mokka B / Mokka-e", code: "P2QO (CMP)", years: "2020+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/opel_mokka_b.webp", chips: ["BSI / NAC / IVI", "CIROCCO / EV", "ADAS / Sensors", "DTC"] },
    { brand: "Opel", model: "Crossland X / Crossland", code: "P17", years: "2017–2024", arch: "AEE2010", pins: "3/8", level: "FULL", ev: false, radio: false, nea: false, featured: false, img: "images/vehiculos/opel_crossland.webp", chips: ["BSI2010", "CarPlay / Camera / HUD", "AdBlue / Battery / S&S", "DTC"] },
    { brand: "Opel", model: "Grandland X / Grandland", code: "P1UO (EMP2)", years: "2017–2024", arch: "AEE2010", pins: "3/8", level: "FULL", ev: true, radio: false, nea: false, featured: false, img: "images/vehiculos/opel_grandland.webp", chips: ["BSI2010", "VP360 / Tailgate", "AdBlue / Battery / S&S", "PHEV", "DTC"] },
    { brand: "Opel", model: "Astra L / Sports Tourer", code: "OV51 / OV52 (EMP2 V3)", years: "2021+", arch: "NEA2020", pins: "6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/opel_astra_l.webp", chips: ["IVI / FMUX / BSRF", "ADAS / VP360", "EV / PHEV", "DTC"] },
    { brand: "Opel", model: "Combo E / Life / Combo-e", code: "K9", years: "2018+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/opel_combo_e.webp", chips: ["BSI2010", "CarPlay / Camera", "AdBlue / Battery", "EV", "DTC"] },
    { brand: "Opel", model: "Vivaro C / Zafira Life / -e", code: "K0", years: "2019+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/opel_vivaro_c.webp", chips: ["BSI2010", "CarPlay / Camera / HUD", "AdBlue / Battery", "EV", "DTC"] },

    { brand: "Toyota", model: "Proace II / Proace Verso / Electric", code: "K0 (PSA)", years: "2016+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/toyota_proace_ii.webp", chips: ["100% PSA", "BSI2010", "CarPlay / Camera / HUD", "AdBlue / EV", "DTC"] },
    { brand: "Toyota", model: "Proace City / Verso / Electric", code: "K9 (PSA)", years: "2020+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/toyota_proace_city.webp", chips: ["100% PSA", "BSI2010", "CarPlay / Camera", "AdBlue / EV", "DTC"] },

    { brand: "Fiat", model: "Doblò III / E-Doblò", code: "K9 (PSA)", years: "2022+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/fiat_doblo_iii.webp", chips: ["100% PSA", "BSI2010", "CarPlay / Camera", "EV", "DTC"] },
    { brand: "Fiat", model: "Scudo III / Ulysse / E-Scudo", code: "K0 (PSA)", years: "2022+", arch: "AEE2010 / NEA2020", pins: "3/8 · 6/14", level: "FULL", ev: true, radio: false, nea: true, featured: false, sgw: true, img: "images/vehiculos/fiat_scudo_iii.webp", chips: ["100% PSA", "BSI2010", "CarPlay / Camera / HUD", "EV", "DTC"] }
  ];

  const grid = document.getElementById("vehicleGrid");
  const searchInp = document.getElementById("searchInput");
  const countInfo = document.getElementById("countInfo");
  const showWrap = document.getElementById("showMoreWrap");
  const btnShowMore = document.getElementById("btnShowMore");
  let activeBrand = "ALL";
  let activeFeat = "ALL";
  let showAll = false;

  function renderVehicles() {
    if (!grid) return;
    const q = searchInp ? searchInp.value.trim().toLowerCase() : "";
    const isFiltering = activeBrand !== "ALL" || activeFeat !== "ALL" || q.length > 0;
    const filtered = VEHICLES.filter((v) => {
      if (activeBrand !== "ALL" && v.brand !== activeBrand) return false;
      if (activeFeat === "FULL" && v.level !== "FULL") return false;
      if (activeFeat === "PARTIAL" && v.level !== "PARTIAL") return false;
      if (activeFeat === "NEA" && !v.nea) return false;
      if (activeFeat === "EV" && !v.ev) return false;
      if (activeFeat === "RADIO" && !v.radio) return false;
      if (q) {
        const hay = `${v.brand} ${v.model} ${v.code} ${v.years} ${v.arch} ${v.chips.join(" ")} ${v.chips.map(chipLabel).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const list = (!isFiltering && !showAll) ? filtered.filter((v) => v.featured) : filtered;
    if (showWrap && btnShowMore) {
      if (!isFiltering && filtered.length > list.length) {
        showWrap.style.display = "block";
        btnShowMore.textContent = T.showMoreBtn(filtered.length, filtered.length - list.length);
      } else {
        showWrap.style.display = "none";
      }
    }
    if (countInfo) {
      countInfo.textContent = (!isFiltering && !showAll)
        ? T.showingFeatured(list.length, VEHICLES.length)
        : T.showingAll(list.length, VEHICLES.length);
    }

    grid.innerHTML = list.map((v) => {
      const lvl = v.level === "FULL"
        ? (v.sgw ? `<span class="badge b-nea">${T.fullSgwBadge}</span>` : `<span class="badge b-full">${T.fullBadge}</span>`)
        : `<span class="badge b-part">${T.partBadge}</span>`;
      const extra = [
        v.nea ? `<span class="badge b-nea">NEA2020</span>` : "",
        v.ev ? `<span class="badge b-ev">EV / PHEV</span>` : ""
      ].join(" ");
      const chips = v.chips.map((c) => `<span class="f-chip ${v.level === "FULL" ? "yes" : "warn"}">✓ ${chipLabel(c)}</span>`).join("");
      const sgw = v.sgw ? `<div class="v-sgw">⚠️ ${T.sgwGeneric}</div>` : "";
      return `
        <article class="v-card">
          <div class="v-photo-wrap"><img class="v-photo" src="${BASE}${v.img}" alt="${v.brand} ${v.model}" loading="lazy" /></div>
          <div class="v-head">
            <div>
              <div class="v-brand">${v.brand} · ${v.years}</div>
              <div class="v-name">${v.model}</div>
              <div class="v-meta">${T.platLabel}: ${v.code} · ${T.archLabel}: ${v.arch} · OBD ${v.pins}</div>
            </div>
            <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end;">
              ${lvl}
              <div>${extra}</div>
            </div>
          </div>
          <div class="feat-chips">${chips}</div>
          ${sgw}
        </article>
      `;
    }).join("");
  }

  if (btnShowMore) btnShowMore.onclick = () => { showAll = true; renderVehicles(); };
  document.querySelectorAll("#brandPills .pill").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#brandPills .pill").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      activeBrand = b.dataset.brand;
      renderVehicles();
    };
  });
  document.querySelectorAll("#featPills .pill").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#featPills .pill").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      activeFeat = b.dataset.feat;
      renderVehicles();
    };
  });
  if (searchInp) searchInp.oninput = renderVehicles;
  renderVehicles();

  /* 6. Product video player overlay */
  const spotVideo = document.getElementById("spotVideo");
  const spotOverlay = document.getElementById("spotPlayOverlay");
  if (spotVideo && spotOverlay) {
    spotOverlay.addEventListener("click", () => {
      spotOverlay.classList.add("hidden");
      spotVideo.controls = true;
      const p = spotVideo.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => spotOverlay.classList.remove("hidden"));
      }
    });
    spotVideo.addEventListener("play", () => {
      spotOverlay.classList.add("hidden");
      spotVideo.controls = true;
    });
    spotVideo.addEventListener("ended", () => {
      spotOverlay.classList.remove("hidden");
    });
  }

  /* 7. Top-15 forum demand category filter + expand toggle */
  const btnExpandDemand = document.getElementById("btnExpandDemand");
  const demandExtra = document.getElementById("demandExtra");
  if (btnExpandDemand && demandExtra) {
    btnExpandDemand.addEventListener("click", () => {
      const open = demandExtra.classList.toggle("open");
      btnExpandDemand.setAttribute("aria-expanded", String(open));
      const lblOpen = btnExpandDemand.dataset.labelOpen || btnExpandDemand.textContent;
      const lblClose = btnExpandDemand.dataset.labelClose || lblOpen;
      btnExpandDemand.textContent = open ? lblClose : lblOpen;
    });
  }

  const demandFilterBar = document.getElementById("demandFilters");
  if (demandFilterBar) {
    const cards = Array.from(document.querySelectorAll("#demandGrid .demand-card"));
    demandFilterBar.querySelectorAll(".demand-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        demandFilterBar.querySelectorAll(".demand-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.dataset.dcat || "all";
        cards.forEach((c) => {
          const match = cat === "all" || c.dataset.dcat === cat;
          c.classList.toggle("hidden-by-filter", !match);
        });
      });
    });
  }

  /* 9. Permanent on-screen reading guide (desktop side rail + mobile sticky pill bar + progress bar) */
  (function initPageGuide() {
    if (document.body.dataset.guide === "off") return;
    const GUIDE_LABELS = {
      es: [
        { id: "problemas", num: "01", label: "Problemas" },
        { id: "vin", num: "02", label: "Tu coche" },
        { id: "que-hace", num: "03", label: "Qué hace" },
        { id: "app", num: "04", label: "Cómo se usa" },
        { id: "comparativa", num: "05", label: "Calidad" },
        { id: "precio", num: "06", label: `Precio · ${LIONCODE_PRICE}`, price: true },
        { id: "faq", num: "07", label: "Dudas" }
      ],
      fr: [
        { id: "problemas", num: "01", label: "Problèmes" },
        { id: "vin", num: "02", label: "Votre auto" },
        { id: "que-hace", num: "03", label: "Fonctions" },
        { id: "app", num: "04", label: "Utilisation" },
        { id: "comparativa", num: "05", label: "Qualité" },
        { id: "precio", num: "06", label: `Prix · ${LIONCODE_PRICE}`, price: true },
        { id: "faq", num: "07", label: "FAQ" }
      ],
      en: [
        { id: "problemas", num: "01", label: "Problems" },
        { id: "vin", num: "02", label: "Your car" },
        { id: "que-hace", num: "03", label: "Features" },
        { id: "app", num: "04", label: "How it works" },
        { id: "comparativa", num: "05", label: "Quality" },
        { id: "precio", num: "06", label: `Price · ${LIONCODE_PRICE}`, price: true },
        { id: "faq", num: "07", label: "FAQ" }
      ],
      de: [
        { id: "problemas", num: "01", label: "Probleme" },
        { id: "vin", num: "02", label: "Dein Auto" },
        { id: "que-hace", num: "03", label: "Funktionen" },
        { id: "app", num: "04", label: "Anwendung" },
        { id: "comparativa", num: "05", label: "Qualität" },
        { id: "precio", num: "06", label: `Preis · ${LIONCODE_PRICE}`, price: true },
        { id: "faq", num: "07", label: "FAQ" }
      ]
    };

    const items = (GUIDE_LABELS[LANG] || GUIDE_LABELS.es)
      .map((s) => ({ ...s, el: document.getElementById(s.id) }))
      .filter((s) => s.el);
    if (items.length < 3) return;

    // Top hairline reading progress bar
    const prog = document.createElement("div");
    prog.className = "scroll-progress-bar";
    prog.setAttribute("aria-hidden", "true");
    document.body.appendChild(prog);

    // Desktop right-side floating rail
    const rail = document.createElement("nav");
    rail.className = "page-guide-rail";
    rail.setAttribute("aria-label", "Page sections");
    rail.innerHTML = items.map((s) =>
      `<a class="guide-rail-item${s.price ? " is-price" : ""}" href="#${s.id}" data-gid="${s.id}">` +
      `<span class="guide-rail-num">${s.num}</span><span>${s.label}</span></a>`
    ).join("");
    document.body.appendChild(rail);

    // Compact sticky pill bar under header for < 1460px screens
    const header = document.querySelector("header");
    let bar = null;
    if (header) {
      bar = document.createElement("nav");
      bar.className = "page-guide-bar";
      bar.setAttribute("aria-label", "Page sections");
      bar.innerHTML = `<div class="page-guide-bar-inner">${items.map((s) =>
        `<a class="guide-bar-pill${s.price ? " is-price" : ""}" href="#${s.id}" data-gid="${s.id}">` +
        `<b>${s.num}</b><span>${s.label}</span></a>`
      ).join("")}</div>`;
      header.insertAdjacentElement("afterend", bar);
    }

    const railLinks = Array.from(rail.querySelectorAll("a"));
    const barLinks = bar ? Array.from(bar.querySelectorAll("a")) : [];
    const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
    let currentId = "";

    function setActive(id) {
      if (!id || id === currentId) return;
      currentId = id;
      const activeIdx = items.findIndex((s) => s.id === id);
      railLinks.forEach((a, i) => {
        a.classList.toggle("is-active", i === activeIdx);
        a.classList.toggle("is-passed", i < activeIdx);
        if (i === activeIdx) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
      barLinks.forEach((a, i) => {
        const isAct = i === activeIdx;
        a.classList.toggle("is-active", isAct);
        if (isAct) {
          a.setAttribute("aria-current", "location");
          if (bar && getComputedStyle(bar).display !== "none") {
            a.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
          }
        } else {
          a.removeAttribute("aria-current");
        }
      });
      navLinks.forEach((a) => {
        a.classList.toggle("active-sec", a.getAttribute("href") === `#${id}`);
      });
    }

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        prog.style.width = `${Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)).toFixed(1)}%`;

        const probe = window.scrollY + Math.min(220, window.innerHeight * 0.32);
        let active = items[0].id;
        for (const s of items) {
          const top = s.el.getBoundingClientRect().top + window.scrollY;
          if (top <= probe) active = s.id;
        }
        if (window.scrollY + window.innerHeight >= doc.scrollHeight - 40) {
          active = items[items.length - 1].id;
        }
        setActive(active);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
  })();
})();
