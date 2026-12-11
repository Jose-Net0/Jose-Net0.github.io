/**
 * ============================================================================
 * LÓGICA PRINCIPAL E MOTOR CINÉTICO INVERTÍVEL — PORTFÓLIO JOSÉ RANIERI
 * ============================================================================
 */

(function () {
  "use strict";

  var data = window.PORTFOLIO_DATA || {};
  function getProjectRepoKey(project) {
    if (!project) return "";
    if (project.repoName) {
      return String(project.repoName).trim().toLowerCase();
    }
    var url = typeof project.repoUrl === "string" ? project.repoUrl : "";
    var match = url.match(/github\.com\/[^/]+\/([^/?#]+)/i);
    return match ? match[1].replace(/\.git$/i, "").toLowerCase() : "";
  }

  function isExcludedPortfolioRepo(project) {
    var gh = data.github || {};
    var username = typeof gh.username === "string" ? gh.username.trim().toLowerCase() : "";
    if (!username) return false;
    var key = getProjectRepoKey(project);
    return key === username || key === username + ".github.io";
  }

  function projectIsFeatured(project) {
    if (!project) return false;
    if (project.featured) return true;
    var gh = data.github || {};
    var featuredList = Array.isArray(gh.featuredRepos) ? gh.featuredRepos : [];
    var key = getProjectRepoKey(project);
    return featuredList.some(function (item) {
      return String(item).trim().toLowerCase() === key;
    });
  }

  function projectHasPhotos(project) {
    if (!project) return false;
    if (Array.isArray(project.images) && project.images.length > 0) {
      return true;
    }
    return typeof project.image === "string" && project.image.trim() !== "";
  }

  function sortProjectsByPriority(list) {
    var gh = data.github || {};
    var orderList = Array.isArray(gh.priorityOrder)
      ? gh.priorityOrder.map(function (name) {
          return String(name).trim().toLowerCase();
        })
      : [];

    return list
      .filter(function (project) {
        return !isExcludedPortfolioRepo(project);
      })
      .slice()
      .sort(function (a, b) {
        var featA = projectIsFeatured(a) ? 0 : 1;
        var featB = projectIsFeatured(b) ? 0 : 1;
        if (featA !== featB) return featA - featB;

        var keyA = getProjectRepoKey(a);
        var keyB = getProjectRepoKey(b);
        var idxA = orderList.indexOf(keyA);
        var idxB = orderList.indexOf(keyB);

        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;

        var starDiff = (b.stars || 0) - (a.stars || 0);
        if (starDiff !== 0) return starDiff;
        return String(b.updatedAt || b.pushedAt || "").localeCompare(
          String(a.updatedAt || a.pushedAt || "")
        );
      });
  }

  function getBaseProjects() {
    var gh = data.github || {};
    var base;
    if (
      gh.useAutoReadmeProjects &&
      Array.isArray(window.GITHUB_AUTO_PROJECTS) &&
      window.GITHUB_AUTO_PROJECTS.length > 0
    ) {
      base = window.GITHUB_AUTO_PROJECTS.slice();
    } else {
      base = Array.isArray(data.projects) ? data.projects.slice() : [];
    }
    return sortProjectsByPriority(base);
  }
  var activeProjects = getBaseProjects();
  var activeCategory = "Todos";
  var INITIAL_VISIBLE_PROJECTS = 3;
  var showAllProjects = false;
  var lastFocusedElement = null;
  var toastTimer = null;
  var kineticController = null;
  var readmeCache = {};
  var modalOpenToken = 0;
  var activeGalleryController = null;

  /* --------------------------------------------------------------------------
     UTILITÁRIOS SEGUROS
     -------------------------------------------------------------------------- */

  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (typeof text === "string") {
      el.textContent = text;
    }
    return el;
  }

  function sanitizeUrl(url, allowMailto) {
    if (typeof url !== "string") {
      return "";
    }
    var trimmed = url.trim();
    if (!trimmed) {
      return "";
    }
    try {
      var parsed = new URL(trimmed, window.location.href);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
      if (allowMailto && parsed.protocol === "mailto:") {
        return parsed.href;
      }
    } catch (e) {
      return "";
    }
    return "";
  }

  function getCurrentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light"
      ? "light"
      : "dark";
  }

  /* --------------------------------------------------------------------------
     MOTOR DE FUNDO CINÉTICO MONOCROMÁTICO INVERTÍVEL (CANVAS 2D)
     - Pinta o fundo sólido (#050505 ou #F6F6F3) e formas de alto contraste.
     - ~42 formas geométricas variadas no desktop, movimento fluido contínuo.
     - Inversão instantânea de polaridade ao alternar o tema.
     -------------------------------------------------------------------------- */

  function initKineticBackground() {
    var canvas = document.getElementById("kinetic-canvas");
    if (!canvas || !canvas.getContext) {
      return null;
    }

    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var dpr = 1;
    var shapes = [];
    var rafId = null;
    var lastTime = 0;
    var isPaused = false;
    var resizeTimer = null;
    var pointer = { x: -9999, y: -9999, active: false };
    var currentTheme = getCurrentTheme();

    var shapeTypes = [
      "triangle",
      "square",
      "pentagon",
      "hexagon",
      "circle",
      "ring",
      "halfmoon",
      "arc",
      "diamond",
      "cross",
      "corner",
      "block"
    ];

    function getThemeColors(theme) {
      if (theme === "light") {
        return {
          bg: "#f6f6f3",
          inkRgb: "5, 5, 5"
        };
      }
      return {
        bg: "#050505",
        inkRgb: "255, 255, 255"
      };
    }

    function buildShapes() {
      var area = width * height;
      var count =
        width < 720
          ? 22
          : Math.min(48, Math.max(38, Math.round(area / 28000)));
      shapes = [];

      for (var i = 0; i < count; i++) {
        var type = shapeTypes[i % shapeTypes.length];
        var layer = i % 3; // 0 = fundo, 1 = médio, 2 = frente
        var speedScale = layer === 0 ? 0.65 : layer === 1 ? 1.0 : 1.35;
        var angleDir = Math.random() * Math.PI * 2;
        var baseSpeed = (0.58 + Math.random() * 0.85) * speedScale;
        var isSolid = type === "block" || (type === "halfmoon" && i % 2 === 0);

        shapes.push({
          type: type,
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angleDir) * baseSpeed,
          vy: Math.sin(angleDir) * baseSpeed,
          size: isSolid
            ? 14 + Math.random() * 20
            : 22 + Math.random() * 52 + layer * 6,
          angle: Math.random() * Math.PI * 2,
          vAngle: (Math.random() < 0.5 ? -1 : 1) * (0.006 + Math.random() * 0.012),
          wobblePhase: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.012 + Math.random() * 0.015,
          depth: 0.35 + layer * 0.32,
          lineWidth: layer === 2 ? 2.1 : 1.55,
          alpha: isSolid
            ? 0.30 + layer * 0.12
            : 0.36 + layer * 0.14 + Math.random() * 0.14,
          filled: isSolid
        });
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildShapes();
      drawFrame(0);
    }

    function drawRegularPolygon(sides, radius, filled) {
      ctx.beginPath();
      for (var k = 0; k < sides; k++) {
        var theta = (k * 2 * Math.PI) / sides;
        var px = Math.cos(theta) * radius;
        var py = Math.sin(theta) * radius;
        if (k === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
      if (filled) {
        ctx.fill();
      } else {
        ctx.stroke();
      }
    }

    function drawShape(shape, drawY, inkRgb) {
      var boostAlpha =
        currentTheme === "light"
          ? Math.min(0.84, shape.alpha + 0.06)
          : shape.alpha;

      ctx.save();
      ctx.translate(shape.x, drawY);
      ctx.rotate(shape.angle);
      ctx.strokeStyle = "rgba(" + inkRgb + ", " + boostAlpha.toFixed(3) + ")";
      ctx.fillStyle = "rgba(" + inkRgb + ", " + boostAlpha.toFixed(3) + ")";
      ctx.lineWidth = shape.lineWidth;

      var s = shape.size;

      if (shape.type === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.52, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shape.type === "ring") {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shape.type === "halfmoon") {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.54, 0, Math.PI);
        ctx.closePath();
        if (shape.filled) {
          ctx.fill();
        } else {
          ctx.stroke();
        }
      } else if (shape.type === "arc") {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.62, 0, Math.PI * 1.25);
        ctx.stroke();
      } else if (shape.type === "cross") {
        var arm = s * 0.45;
        ctx.beginPath();
        ctx.moveTo(-arm, 0);
        ctx.lineTo(arm, 0);
        ctx.moveTo(0, -arm);
        ctx.lineTo(0, arm);
        ctx.stroke();
      } else if (shape.type === "corner") {
        var cArm = s * 0.48;
        ctx.beginPath();
        ctx.moveTo(-cArm, cArm);
        ctx.lineTo(-cArm, -cArm);
        ctx.lineTo(cArm, -cArm);
        ctx.stroke();
      } else if (shape.type === "block") {
        ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
      } else if (shape.type === "diamond") {
        var h = s * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, -h);
        ctx.lineTo(h * 0.85, 0);
        ctx.lineTo(0, h);
        ctx.lineTo(-h * 0.85, 0);
        ctx.closePath();
        ctx.stroke();
      } else if (shape.type === "triangle") {
        drawRegularPolygon(3, s * 0.58, false);
      } else if (shape.type === "square") {
        ctx.strokeRect(-s * 0.44, -s * 0.44, s * 0.88, s * 0.88);
      } else if (shape.type === "pentagon") {
        drawRegularPolygon(5, s * 0.56, false);
      } else {
        drawRegularPolygon(6, s * 0.56, false);
      }

      ctx.restore();
    }

    function drawFrame(dtFactor) {
      var palette = getThemeColors(currentTheme);

      // Pinta diretamente o fundo do canvas (elimina conflitos de camada no claro/escuro)
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      var scrollOffset = (window.scrollY || 0) * 0.12;
      var positions = [];

      for (var i = 0; i < shapes.length; i++) {
        var sh = shapes[i];

        if (dtFactor > 0) {
          sh.wobblePhase += sh.wobbleSpeed * dtFactor;
          sh.x += (sh.vx + Math.cos(sh.wobblePhase) * 0.16) * dtFactor;
          sh.y += (sh.vy + Math.sin(sh.wobblePhase) * 0.16) * dtFactor;
          sh.angle += sh.vAngle * dtFactor;

          // Repulsão responsiva ao ponteiro
          if (pointer.active) {
            var dx = sh.x - pointer.x;
            var dy = sh.y - pointer.y;
            var distSq = dx * dx + dy * dy;
            var radius = 190;
            if (distSq > 1 && distSq < radius * radius) {
              var dist = Math.sqrt(distSq);
              var force = (1 - dist / radius) * 1.45 * dtFactor;
              sh.x += (dx / dist) * force;
              sh.y += (dy / dist) * force;
            }
          }

          var pad = 95;
          if (sh.x < -pad) sh.x = width + pad;
          if (sh.x > width + pad) sh.x = -pad;
          if (sh.y < -pad) sh.y = height + pad;
          if (sh.y > height + pad) sh.y = -pad;
        }

        var rawY = sh.y - scrollOffset * sh.depth;
        var span = height + 190;
        var drawY = ((((rawY + 95) % span) + span) % span) - 95;

        positions.push({ x: sh.x, y: drawY });
        drawShape(sh, drawY, palette.inkRgb);
      }

      // Conexões arquitetônicas finas entre formas próximas
      var maxLinkDist = 170;
      for (var a = 0; a < positions.length; a++) {
        for (var b = a + 1; b < positions.length; b++) {
          var lx = positions[a].x - positions[b].x;
          var ly = positions[a].y - positions[b].y;
          var d = Math.sqrt(lx * lx + ly * ly);
          if (d < maxLinkDist) {
            var lineAlpha = (1 - d / maxLinkDist) * 0.22;
            ctx.beginPath();
            ctx.strokeStyle =
              "rgba(" + palette.inkRgb + ", " + lineAlpha.toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.moveTo(positions[a].x, positions[a].y);
            ctx.lineTo(positions[b].x, positions[b].y);
            ctx.stroke();
          }
        }

        // Conecta também formas próximas ao cursor para reforçar interatividade
        if (pointer.active) {
          var px = positions[a].x - pointer.x;
          var py = positions[a].y - pointer.y;
          var pd = Math.sqrt(px * px + py * py);
          if (pd < 190) {
            var pAlpha = (1 - pd / 190) * 0.34;
            ctx.beginPath();
            ctx.strokeStyle =
              "rgba(" + palette.inkRgb + ", " + pAlpha.toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.moveTo(positions[a].x, positions[a].y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }
    }

    function loop(timestamp) {
      if (isPaused || document.hidden) {
        rafId = null;
        return;
      }
      if (!lastTime) {
        lastTime = timestamp;
      }
      var elapsed = timestamp - lastTime;
      lastTime = timestamp;
      var dtFactor = Math.min(2.5, Math.max(0.2, elapsed / 16.6667));

      drawFrame(dtFactor);
      rafId = window.requestAnimationFrame(loop);
    }

    function start() {
      if (isPaused || document.hidden) {
        return;
      }
      if (!rafId) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 140);
    });

    window.addEventListener(
      "mousemove",
      function (event) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.active = true;
      },
      { passive: true }
    );

    window.addEventListener("mouseleave", function () {
      pointer.active = false;
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    });

    resize();
    start();

    return {
      updateTheme: function (theme) {
        currentTheme = theme === "light" ? "light" : "dark";
        drawFrame(0);
      },
      toggleMotion: function () {
        isPaused = !isPaused;
        if (isPaused) {
          stop();
          drawFrame(0);
        } else {
          start();
        }
        return isPaused;
      },
      isPaused: function () {
        return isPaused;
      }
    };
  }

  /* --------------------------------------------------------------------------
     ARTE GEOMÉTRICA MONOCROMÁTICA PARA O MODAL DE PROJETO
     -------------------------------------------------------------------------- */

  function createProjectPreview(project) {
    var imageSrc = typeof project.image === "string" ? project.image.trim() : "";
    if (imageSrc) {
      var img = document.createElement("img");
      img.src = imageSrc;
      img.alt = "Prévia do projeto " + (project.title || "");
      img.loading = "lazy";
      return img;
    }

    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 640 210");
    svg.setAttribute("class", "modal-art");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");

    for (var x = 80; x < 640; x += 80) {
      var vLine = document.createElementNS(svgNS, "line");
      vLine.setAttribute("x1", String(x));
      vLine.setAttribute("y1", "0");
      vLine.setAttribute("x2", String(x));
      vLine.setAttribute("y2", "210");
      vLine.setAttribute("stroke", "currentColor");
      vLine.setAttribute("stroke-opacity", "0.14");
      svg.appendChild(vLine);
    }

    var shape = project.shape || "grid";
    if (shape === "orbit") {
      [42, 72, 102].forEach(function (r, idx) {
        var c = document.createElementNS(svgNS, "circle");
        c.setAttribute("cx", "320");
        c.setAttribute("cy", "105");
        c.setAttribute("r", String(r));
        c.setAttribute("stroke", "currentColor");
        c.setAttribute("stroke-opacity", idx === 1 ? "0.85" : "0.35");
        c.setAttribute("stroke-width", idx === 1 ? "1.8" : "1.1");
        svg.appendChild(c);
      });
    } else if (shape === "prism") {
      var poly = document.createElementNS(svgNS, "polygon");
      poly.setAttribute("points", "320,30 410,170 230,170");
      poly.setAttribute("stroke", "currentColor");
      poly.setAttribute("stroke-width", "1.8");
      poly.setAttribute("stroke-opacity", "0.9");
      var innerPoly = document.createElementNS(svgNS, "polygon");
      innerPoly.setAttribute("points", "320,72 368,148 272,148");
      innerPoly.setAttribute("fill", "currentColor");
      innerPoly.setAttribute("fill-opacity", "0.18");
      svg.appendChild(poly);
      svg.appendChild(innerPoly);
    } else if (shape === "axis") {
      var axisX = document.createElementNS(svgNS, "line");
      axisX.setAttribute("x1", "120");
      axisX.setAttribute("y1", "105");
      axisX.setAttribute("x2", "520");
      axisX.setAttribute("y2", "105");
      axisX.setAttribute("stroke", "currentColor");
      axisX.setAttribute("stroke-opacity", "0.4");
      var rect = document.createElementNS(svgNS, "rect");
      rect.setAttribute("x", "250");
      rect.setAttribute("y", "52");
      rect.setAttribute("width", "140");
      rect.setAttribute("height", "106");
      rect.setAttribute("stroke", "currentColor");
      rect.setAttribute("stroke-width", "1.8");
      svg.appendChild(axisX);
      svg.appendChild(rect);
    } else {
      for (var i = 0; i < 4; i++) {
        var box = document.createElementNS(svgNS, "rect");
        box.setAttribute("x", String(160 + i * 82));
        box.setAttribute("y", "62");
        box.setAttribute("width", "64");
        box.setAttribute("height", "86");
        box.setAttribute("stroke", "currentColor");
        box.setAttribute("stroke-opacity", i === 1 ? "0.95" : "0.4");
        if (i === 1) {
          box.setAttribute("fill", "currentColor");
          box.setAttribute("fill-opacity", "0.16");
        }
        svg.appendChild(box);
      }
    }

    return svg;
  }

  /* --------------------------------------------------------------------------
     HIDRATAÇÃO DOS DADOS REAIS DE JOSÉ RANIERI
     -------------------------------------------------------------------------- */

  function renderProfileAndContact() {
    var profile = data.profile || {};
    var socials = data.socials || {};
    var contact = data.contact || {};

    if (profile.name) {
      document.title = profile.name + " — Portfólio | Computação & Desenvolvimento de Software";
    }

    var textMap = {
      "nav-brand": profile.brand,
      "hero-location": profile.location,
      "hero-focus": profile.focus,
      "hero-lead": profile.displayLead,
      "hero-accent": profile.displayAccent,
      "hero-tail": profile.displayTail,
      "hero-name-inline":
        (profile.name || "José Ranieri") +
        (profile.handle ? " · " + profile.handle : ""),
      "hero-summary": profile.summary
    };

    Object.keys(textMap).forEach(function (id) {
      var node = document.getElementById(id);
      if (node && textMap[id]) {
        node.textContent = textMap[id];
      }
    });

    var avatarEl = document.getElementById("about-avatar");
    if (avatarEl && profile.avatar) {
      avatarEl.onerror = function () {
        avatarEl.onerror = null;
        avatarEl.src = profile.avatarFallback || "assets/avatar.svg";
      };
      avatarEl.src = profile.avatar;
      avatarEl.alt = "Foto de perfil de " + (profile.name || "José Ranieri");
    }

    var bioEl = document.getElementById("about-bio");
    if (bioEl && Array.isArray(profile.bio)) {
      bioEl.textContent = "";
      profile.bio.forEach(function (paragraph) {
        bioEl.appendChild(createEl("p", "", paragraph));
      });
    }

    var principlesEl = document.getElementById("principles-list");
    if (principlesEl && Array.isArray(data.principles)) {
      principlesEl.textContent = "";
      data.principles.forEach(function (item) {
        var card = createEl("article", "principle-card");
        card.appendChild(createEl("h3", "", item.title || ""));
        card.appendChild(createEl("p", "", item.description || ""));
        principlesEl.appendChild(card);
      });
    }

    var socialContainers = [
      document.getElementById("hero-socials"),
      document.getElementById("contact-socials")
    ];

    var socialEntries = [
      { key: "linkedin", label: "LinkedIn" },
      { key: "github", label: "GitHub" },
      { key: "beecrowd", label: "Beecrowd" }
    ];

    socialContainers.forEach(function (container) {
      if (!container) {
        return;
      }
      container.textContent = "";
      socialEntries.forEach(function (entry) {
        var href = sanitizeUrl(socials[entry.key], false);
        if (!href) {
          return;
        }
        var link = createEl("a", "link-external");
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.appendChild(createEl("span", "", entry.label + " "));
        var arrow = createEl("span", "arrow-ext", "↗");
        arrow.setAttribute("aria-hidden", "true");
        link.appendChild(arrow);
        container.appendChild(link);
      });
    });

    // Bloco de contato adaptativo: exibe e-mail com mailto pré-preenchido + botão LinkedIn (ou fallback)
    var rawEmail = typeof profile.email === "string" ? profile.email.trim() : "";
    var hasEmail = rawEmail !== "";
    var linkedinHref = sanitizeUrl(socials.linkedin, false);
    var channelLabel = hasEmail ? "E-MAIL" : "GITHUB";
    var displayValue = hasEmail
      ? rawEmail
      : contact.primaryDisplay || "github.com/Jose-Net0";
    var copyLabel = hasEmail
      ? "Copiar e-mail"
      : contact.primaryCopyLabel || "Copiar GitHub";

    var actionLabel = linkedinHref
      ? "Falar no LinkedIn"
      : hasEmail
        ? "Enviar e-mail"
        : contact.primaryActionLabel || "Abrir GitHub";
    var actionUrl = linkedinHref
      ? linkedinHref
      : hasEmail
        ? sanitizeUrl(
            "mailto:" + rawEmail + "?subject=" + encodeURIComponent("Contato pelo Portfólio"),
            true
          )
        : sanitizeUrl(contact.primaryActionUrl || socials.github, false);
    var actionOpensNewTab = Boolean(linkedinHref || !hasEmail);

    var channelLabelEl = document.getElementById("contact-channel-label");
    if (channelLabelEl) {
      channelLabelEl.textContent = channelLabel;
    }

    var emailDisplay = document.getElementById("contact-email-display");
    if (emailDisplay) {
      emailDisplay.textContent = displayValue;
      if (hasEmail) {
        var mailtoHref = sanitizeUrl(
          "mailto:" + rawEmail + "?subject=" + encodeURIComponent("Contato pelo Portfólio"),
          true
        );
        if (mailtoHref) {
          emailDisplay.href = mailtoHref;
        }
      } else {
        emailDisplay.href = sanitizeUrl(contact.primaryActionUrl || socials.github, false) || "#contato";
      }
    }

    var copyBtn = document.getElementById("copy-contact-btn");
    if (copyBtn) {
      var copyTextSpan = copyBtn.querySelector("span:first-child");
      if (copyTextSpan) {
        copyTextSpan.textContent = copyLabel;
      }
    }

    var primaryContactBtn = document.getElementById("primary-contact-btn");
    if (primaryContactBtn && actionUrl) {
      primaryContactBtn.href = actionUrl;
      if (actionOpensNewTab) {
        primaryContactBtn.target = "_blank";
        primaryContactBtn.rel = "noopener noreferrer";
      } else {
        primaryContactBtn.removeAttribute("target");
        primaryContactBtn.removeAttribute("rel");
      }
      var primaryTextSpan = primaryContactBtn.querySelector("span:first-child");
      if (primaryTextSpan) {
        primaryTextSpan.textContent = actionLabel;
      }
    }

    var footerCopy = document.getElementById("footer-copy");
    if (footerCopy) {
      footerCopy.textContent =
        "© " +
        new Date().getFullYear() +
        " " +
        (profile.name || "José Ranieri") +
        (profile.handle ? " (" + profile.handle + ")" : "");
    }
  }

  var FEATURED_FILTER_LABEL = "Projetos Principais";
  var PHOTOS_FILTER_LABEL = "Projetos com Fotos";
  var DEMO_FILTER_LABEL = "Demo Online";

  function projectHasDemo(project) {
    return Boolean(project && sanitizeUrl(project.demoUrl, false));
  }

  function renderProjectFilters() {
    var filterBar = document.getElementById("project-filters");
    var projects = activeProjects;
    if (!filterBar) {
      return;
    }

    var counts = { Todos: projects.length };
    var categories = ["Todos"];
    var techCategories = [];
    var featuredCount = 0;
    var photosCount = 0;
    var demoCount = 0;

    projects.forEach(function (project) {
      if (projectIsFeatured(project)) {
        featuredCount += 1;
      }
      if (project.category) {
        if (!counts[project.category]) {
          counts[project.category] = 0;
          techCategories.push(project.category);
        }
        counts[project.category] += 1;
      }
      if (projectHasPhotos(project)) {
        photosCount += 1;
      }
      if (projectHasDemo(project)) {
        demoCount += 1;
      }
    });

    if (featuredCount > 0) {
      counts[FEATURED_FILTER_LABEL] = featuredCount;
      categories.push(FEATURED_FILTER_LABEL);
    }
    techCategories.forEach(function (cat) {
      categories.push(cat);
    });
    if (photosCount > 0) {
      counts[PHOTOS_FILTER_LABEL] = photosCount;
      categories.push(PHOTOS_FILTER_LABEL);
    }
    if (demoCount > 0) {
      counts[DEMO_FILTER_LABEL] = demoCount;
      categories.push(DEMO_FILTER_LABEL);
    }

    if (categories.indexOf(activeCategory) === -1) {
      activeCategory = "Todos";
    }

    filterBar.textContent = "";
    categories.forEach(function (category) {
      var label = category + " [" + counts[category] + "]";
      var btn = createEl("button", "filter-btn", label);
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(category === activeCategory));
      btn.addEventListener("click", function () {
        activeCategory = category;
        showAllProjects = false;
        renderProjectFilters();
        renderProjects();
      });
      filterBar.appendChild(btn);
    });
  }

  function renderProjects() {
    var list = document.getElementById("projects-list");
    var projects = activeProjects;
    if (!list) {
      return;
    }

    var filtered =
      activeCategory === "Todos"
        ? projects
        : activeCategory === FEATURED_FILTER_LABEL
          ? projects.filter(projectIsFeatured)
          : activeCategory === PHOTOS_FILTER_LABEL
            ? projects.filter(projectHasPhotos)
            : activeCategory === DEMO_FILTER_LABEL
              ? projects.filter(projectHasDemo)
              : projects.filter(function (project) {
                  return project.category === activeCategory;
                });

    var visibleProjects = showAllProjects
      ? filtered
      : filtered.slice(0, INITIAL_VISIBLE_PROJECTS);

    var moreWrap = document.getElementById("projects-more-wrap");
    var moreBtn = document.getElementById("projects-more-btn");
    var moreLabel = document.getElementById("projects-more-label");
    var moreArrow = document.getElementById("projects-more-arrow");

    if (moreWrap && moreBtn && moreLabel && moreArrow) {
      if (filtered.length <= INITIAL_VISIBLE_PROJECTS) {
        moreWrap.hidden = true;
      } else {
        moreWrap.hidden = false;
        moreBtn.setAttribute("aria-expanded", String(showAllProjects));
        if (showAllProjects) {
          moreLabel.textContent = "Mostrar menos";
          moreArrow.textContent = "↑";
        } else {
          var remaining = filtered.length - INITIAL_VISIBLE_PROJECTS;
          moreLabel.textContent =
            "Mostrar mais (+" +
            remaining +
            (remaining === 1 ? " projeto)" : " projetos)");
          moreArrow.textContent = "↓";
        }
      }
    }

    list.textContent = "";
    visibleProjects.forEach(function (project, idx) {
      var num = (idx + 1 < 10 ? "0" : "") + String(idx + 1);
      var row = createEl("article", "project-row");
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      row.setAttribute(
        "aria-label",
        "Abrir detalhes do projeto " + (project.title || "")
      );

      row.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
          return;
        }
        openProjectModal(project);
      });

      row.addEventListener("keydown", function (event) {
        if ((event.key === "Enter" || event.key === " ") && event.target === row) {
          event.preventDefault();
          openProjectModal(project);
        }
      });

      row.appendChild(createEl("span", "project-num", num));

      var mainCol = createEl("div", "project-main");
      mainCol.appendChild(createEl("h3", "project-title", project.title || ""));
      mainCol.appendChild(createEl("p", "project-summary", project.summary || ""));
      row.appendChild(mainCol);

      var metaCol = createEl("div", "project-meta-col");
      var liveMeta = createEl("div", "project-live-meta");
      liveMeta.appendChild(
        createEl(
          "span",
          "project-cat",
          (project.category || "Projeto") + (project.year ? " · " + project.year : "")
        )
      );
      if (projectIsFeatured(project)) {
        liveMeta.appendChild(createEl("span", "live-badge", "Principal"));
      }
      if (project.stars > 0) {
        liveMeta.appendChild(createEl("span", "live-badge", "★ " + String(project.stars)));
      }
      if (project.isAutoSynced) {
        liveMeta.appendChild(createEl("span", "live-badge", "Novo · GitHub"));
      }
      metaCol.appendChild(liveMeta);

      var tags = createEl("div", "project-tags");
      (project.tags || []).forEach(function (tag) {
        tags.appendChild(createEl("span", "tag-chip", tag));
      });
      metaCol.appendChild(tags);
      row.appendChild(metaCol);

      var actionsCol = createEl("div", "project-actions-col");

      var repoHref = sanitizeUrl(project.repoUrl, false);
      if (repoHref) {
        var repoLink = createEl("a", "row-link", "Código ↗");
        repoLink.href = repoHref;
        repoLink.target = "_blank";
        repoLink.rel = "noopener noreferrer";
        actionsCol.appendChild(repoLink);
      }

      var demoHref = sanitizeUrl(project.demoUrl, false);
      if (demoHref) {
        var demoLink = createEl("a", "row-link", "Demo ↗");
        demoLink.href = demoHref;
        demoLink.target = "_blank";
        demoLink.rel = "noopener noreferrer";
        actionsCol.appendChild(demoLink);
      }

      var cta = createEl("span", "row-cta");
      cta.appendChild(createEl("span", "", "Detalhes"));
      var ctaArrow = createEl("span", "row-cta-arrow", "→");
      ctaArrow.setAttribute("aria-hidden", "true");
      cta.appendChild(ctaArrow);
      actionsCol.appendChild(cta);

      row.appendChild(actionsCol);
      list.appendChild(row);
    });
  }

  function setupProjectsMoreToggle() {
    var btn = document.getElementById("projects-more-btn");
    if (!btn) {
      return;
    }
    btn.addEventListener("click", function () {
      showAllProjects = !showAllProjects;
      renderProjects();
    });
  }

  function renderSkills() {
    var grid = document.getElementById("skills-grid");
    if (!grid || !Array.isArray(data.skillGroups)) {
      return;
    }

    grid.textContent = "";
    data.skillGroups.forEach(function (group, idx) {
      var num = (idx + 1 < 10 ? "0" : "") + String(idx + 1);
      var row = createEl("article", "skill-row reveal");

      var head = createEl("div", "skill-row-head");
      head.appendChild(createEl("span", "skill-row-index", num));
      head.appendChild(createEl("h3", "skill-row-title", group.category || ""));
      head.appendChild(createEl("p", "skill-row-desc", group.description || ""));

      var chips = createEl("ul", "skill-chips");
      (group.items || []).forEach(function (skill) {
        var rank = Math.max(1, Math.min(3, Number(skill.rank) || 2));
        var isCore = rank >= 3;
        var li = createEl("li", isCore ? "skill-chip is-core" : "skill-chip");
        li.setAttribute(
          "title",
          skill.level || (isCore ? "Base principal" : "Em prática constante")
        );
        li.appendChild(
          createEl("span", "skill-chip-dot", isCore ? "●" : "○")
        );
        li.appendChild(createEl("span", "skill-chip-name", skill.name || ""));
        chips.appendChild(li);
      });

      row.appendChild(head);
      row.appendChild(chips);
      grid.appendChild(row);
    });
  }

  function renderJourney() {
    var timeline = document.getElementById("journey-timeline");
    if (!timeline || !Array.isArray(data.journey)) {
      return;
    }

    timeline.textContent = "";
    data.journey.forEach(function (step) {
      var item = createEl("article", "timeline-item reveal");
      item.appendChild(createEl("span", "timeline-period", step.period || ""));
      item.appendChild(createEl("h3", "timeline-title", step.title || ""));
      item.appendChild(createEl("p", "timeline-desc", step.description || ""));
      timeline.appendChild(item);
    });
  }

  /* --------------------------------------------------------------------------
     MODAL DE DETALHES DO PROJETO + GALERIA DE IMAGENS DO README
     -------------------------------------------------------------------------- */

  function normalizeProjectImages(images) {
    if (!Array.isArray(images)) {
      return [];
    }
    var clean = [];
    var seen = {};
    images.forEach(function (item) {
      if (!item || typeof item.url !== "string") {
        return;
      }
      var safeUrl = sanitizeUrl(item.url, false);
      if (!safeUrl || seen[safeUrl]) {
        return;
      }
      seen[safeUrl] = true;
      clean.push({
        url: safeUrl,
        caption: typeof item.caption === "string" ? item.caption.trim() : ""
      });
    });
    return clean;
  }

  function renderModalPreview(previewEl, project, images) {
    if (!previewEl) {
      return;
    }

    var list = normalizeProjectImages(images);
    var urlSignature = list
      .map(function (item) {
        return item.url;
      })
      .join("|");

    if (previewEl.getAttribute("data-gallery-urls") === urlSignature && urlSignature !== "") {
      return;
    }

    previewEl.textContent = "";
    previewEl.setAttribute("data-gallery-urls", urlSignature);
    activeGalleryController = null;

    if (list.length === 0) {
      previewEl.appendChild(createProjectPreview(project));
      return;
    }

    var currentIndex = 0;
    var gallery = createEl("div", "modal-gallery");
    var stage = createEl("div", "gallery-stage");
    var img = document.createElement("img");
    img.className = "gallery-img";
    stage.appendChild(img);
    gallery.appendChild(stage);

    var bar = createEl("div", "gallery-bar");
    var captionEl = createEl("span", "gallery-caption", "");
    var controls = createEl("div", "gallery-controls");

    var prevBtn = createEl("button", "gallery-nav-btn", "←");
    prevBtn.type = "button";
    prevBtn.setAttribute("aria-label", "Imagem anterior");

    var counterEl = createEl("span", "gallery-counter", "");

    var nextBtn = createEl("button", "gallery-nav-btn", "→");
    nextBtn.type = "button";
    nextBtn.setAttribute("aria-label", "Próxima imagem");

    var openLink = createEl("a", "gallery-open-link", "Ampliar ↗");
    openLink.target = "_blank";
    openLink.rel = "noopener noreferrer";

    function updateSlide() {
      if (list.length === 0) {
        previewEl.textContent = "";
        previewEl.setAttribute("data-gallery-urls", "");
        previewEl.appendChild(createProjectPreview(project));
        activeGalleryController = null;
        return;
      }

      if (currentIndex >= list.length) {
        currentIndex = 0;
      } else if (currentIndex < 0) {
        currentIndex = list.length - 1;
      }

      var item = list[currentIndex];
      img.src = item.url;
      img.alt = item.caption || "Imagem do projeto " + (project.title || "");
      captionEl.textContent = item.caption || project.title || "Prévia do projeto";
      counterEl.textContent = String(currentIndex + 1) + " / " + String(list.length);
      openLink.href = item.url;

      var hasMultiple = list.length > 1;
      prevBtn.hidden = !hasMultiple;
      nextBtn.hidden = !hasMultiple;
      counterEl.hidden = !hasMultiple;
    }

    img.addEventListener("error", function () {
      list.splice(currentIndex, 1);
      updateSlide();
    });

    function goPrev() {
      if (list.length <= 1) return;
      currentIndex = (currentIndex - 1 + list.length) % list.length;
      updateSlide();
    }

    function goNext() {
      if (list.length <= 1) return;
      currentIndex = (currentIndex + 1) % list.length;
      updateSlide();
    }

    prevBtn.addEventListener("click", goPrev);
    nextBtn.addEventListener("click", goNext);

    // Suporte a gesto de arrastar (swipe) na galeria em telas de toque
    var touchStartX = 0;
    var touchStartY = 0;
    stage.addEventListener(
      "touchstart",
      function (event) {
        if (event.touches && event.touches.length === 1) {
          touchStartX = event.touches[0].clientX;
          touchStartY = event.touches[0].clientY;
        }
      },
      { passive: true }
    );
    stage.addEventListener(
      "touchend",
      function (event) {
        if (!event.changedTouches || event.changedTouches.length !== 1 || list.length <= 1) {
          return;
        }
        var dx = event.changedTouches[0].clientX - touchStartX;
        var dy = event.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) {
            goNext();
          } else {
            goPrev();
          }
        }
      },
      { passive: true }
    );

    controls.appendChild(prevBtn);
    controls.appendChild(counterEl);
    controls.appendChild(nextBtn);
    controls.appendChild(openLink);

    bar.appendChild(captionEl);
    bar.appendChild(controls);
    gallery.appendChild(bar);
    previewEl.appendChild(gallery);

    activeGalleryController = {
      prev: goPrev,
      next: goNext
    };

    updateSlide();
  }

  function openProjectModal(project) {
    var modal = document.getElementById("project-modal");
    if (!modal) {
      return;
    }

    modalOpenToken += 1;
    var currentToken = modalOpenToken;
    lastFocusedElement = document.activeElement;

    var preview = document.getElementById("modal-preview");
    preview.removeAttribute("data-gallery-urls");
    renderModalPreview(preview, project, project.images || []);

    document.getElementById("modal-category").textContent = project.category || "Projeto";
    document.getElementById("modal-year").textContent = project.year || "";
    document.getElementById("modal-title").textContent = project.title || "";
    var descEl = document.getElementById("modal-description");
    descEl.textContent = project.description || project.summary || "";

    var learningsList = document.getElementById("modal-learnings");
    learningsList.textContent = "";
    (project.learnings || []).forEach(function (item) {
      learningsList.appendChild(createEl("li", "", item));
    });

    var tagsEl = document.getElementById("modal-tags");
    tagsEl.textContent = "";
    (project.tags || []).forEach(function (tag) {
      tagsEl.appendChild(createEl("span", "tag-chip", tag));
    });

    var actionsEl = document.getElementById("modal-actions");
    actionsEl.textContent = "";

    var repoHref = sanitizeUrl(project.repoUrl, false);
    if (repoHref) {
      var repoBtn = createEl("a", "btn btn-primary");
      repoBtn.href = repoHref;
      repoBtn.target = "_blank";
      repoBtn.rel = "noopener noreferrer";
      repoBtn.appendChild(createEl("span", "", "Ver repositório no GitHub"));
      repoBtn.appendChild(createEl("span", "btn-arrow", "↗"));
      actionsEl.appendChild(repoBtn);
    }

    var demoHref = sanitizeUrl(project.demoUrl, false);
    if (demoHref) {
      var demoBtn = createEl("a", "btn btn-secondary");
      demoBtn.href = demoHref;
      demoBtn.target = "_blank";
      demoBtn.rel = "noopener noreferrer";
      demoBtn.appendChild(createEl("span", "", "Abrir demonstração"));
      demoBtn.appendChild(createEl("span", "btn-arrow", "↗"));
      actionsEl.appendChild(demoBtn);
    }

    modal.hidden = false;
    document.body.classList.add("modal-open");

    loadReadmeDetails(project, preview, descEl, currentToken);

    var closeBtn = document.getElementById("modal-close");
    if (closeBtn) {
      closeBtn.focus();
    }
  }

  function closeProjectModal() {
    var modal = document.getElementById("project-modal");
    if (!modal || modal.hidden) {
      return;
    }
    modalOpenToken += 1;
    activeGalleryController = null;
    modal.hidden = true;
    document.body.classList.remove("modal-open");

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function setupModal() {
    var modal = document.getElementById("project-modal");
    var closeBtn = document.getElementById("modal-close");
    if (!modal || !closeBtn) {
      return;
    }

    closeBtn.addEventListener("click", closeProjectModal);

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeProjectModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (modal.hidden) {
        return;
      }
      if (event.key === "Escape") {
        closeProjectModal();
      } else if (event.key === "ArrowLeft" && activeGalleryController) {
        activeGalleryController.prev();
      } else if (event.key === "ArrowRight" && activeGalleryController) {
        activeGalleryController.next();
      }
    });
  }

  /* --------------------------------------------------------------------------
     CONTROLES DO CABEÇALHO (INVERSOR DE POLARIDADE + PAUSAR/ANIMAR FUNDO)
     -------------------------------------------------------------------------- */

  function updateFavicon(theme) {
    var faviconEl = document.getElementById("site-favicon");
    if (!faviconEl) {
      return;
    }
    var isLight = theme === "light";
    var bg = isLight ? "#F6F6F3" : "#050505";
    var fg = isLight ? "#050505" : "#FFFFFF";
    var borderOpacity = isLight ? "0.35" : "0.24";
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">' +
      '<rect x="1.5" y="1.5" width="61" height="61" rx="10" fill="' +
      bg +
      '" stroke="' +
      fg +
      '" stroke-opacity="' +
      borderOpacity +
      '" stroke-width="2"/>' +
      '<path fill-rule="evenodd" clip-rule="evenodd" d="M20 15H35.5C42.4 15 47 19.3 47 25.5C47 31.7 42.4 36 35.5 36H28V49H20V15ZM28 21.5V29.5H35C38 29.5 39.8 27.9 39.8 25.5C39.8 23.1 38 21.5 35 21.5H28Z" fill="' +
      fg +
      '"/>' +
      "</svg>";

    faviconEl.setAttribute(
      "href",
      "data:image/svg+xml," + encodeURIComponent(svg)
    );
  }

  function setupThemeToggle() {
    var btn = document.getElementById("theme-toggle");
    var labelEl = document.getElementById("theme-toggle-label");
    if (!btn) {
      return;
    }

    function syncButtonState() {
      var isLight = getCurrentTheme() === "light";
      btn.setAttribute("aria-pressed", String(isLight));
      btn.setAttribute(
        "aria-label",
        isLight
          ? "Inverter cores para fundo preto com formas brancas"
          : "Inverter cores para fundo branco com formas pretas"
      );
      if (labelEl) {
        labelEl.textContent = isLight ? "Inverter · Preto" : "Inverter · Branco";
      }
    }

    syncButtonState();
    updateFavicon(getCurrentTheme());

    btn.addEventListener("click", function () {
      var next = getCurrentTheme() === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("portfolio-theme", next);
      } catch (e) {
        // Ignora bloqueio de armazenamento
      }
      syncButtonState();
      updateFavicon(next);
      if (kineticController) {
        kineticController.updateTheme(next);
      }
    });
  }

  function setupMotionToggle() {
    var btn = document.getElementById("motion-toggle");
    var labelEl = document.getElementById("motion-toggle-label");
    if (!btn || !kineticController) {
      return;
    }

    btn.addEventListener("click", function () {
      var paused = kineticController.toggleMotion();
      btn.setAttribute("aria-pressed", String(paused));
      btn.setAttribute(
        "aria-label",
        paused ? "Retomar movimento do fundo" : "Pausar movimento do fundo"
      );
      if (labelEl) {
        labelEl.textContent = paused ? "Animar" : "Pausar";
      }
    });
  }

  /* --------------------------------------------------------------------------
     MENU MOBILE, PROGRESSO DE SCROLL E REVELAÇÃO
     -------------------------------------------------------------------------- */

  function setupMobileMenu() {
    var toggle = document.getElementById("menu-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) {
      return;
    }

    var toggleText = toggle.querySelector(".menu-toggle-text");

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      if (toggleText) {
        toggleText.textContent = open ? "Fechar ✕" : "Menu";
      }
      drawer.hidden = !open;
    }

    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !drawer.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function setupScrollEffects() {
    var progressBar = document.getElementById("scroll-progress");

    function updateProgress() {
      if (!progressBar) {
        return;
      }
      var docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
      progressBar.style.width = pct + "%";
    }

    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    var revealEls = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      document.documentElement.classList.add("js-reveal");

      var revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01 }
      );

      revealEls.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          el.classList.add("is-visible");
        } else {
          revealObserver.observe(el);
        }
      });
    }

    var navLinks = document.querySelectorAll(".nav-desktop .nav-link");
    var sections = document.querySelectorAll("main section[id]");
    if ("IntersectionObserver" in window && navLinks.length && sections.length) {
      var sectionObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) {
              return;
            }
            var id = entry.target.getAttribute("id");
            navLinks.forEach(function (link) {
              var active = link.getAttribute("href") === "#" + id;
              link.classList.toggle("is-active", active);
            });
          });
        },
        { rootMargin: "-40% 0px -50% 0px" }
      );

      sections.forEach(function (section) {
        sectionObserver.observe(section);
      });
    }
  }

  /* --------------------------------------------------------------------------
     COPIAR CONTATO COM FEEDBACK IMEDIATO
     -------------------------------------------------------------------------- */

  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.hidden = false;

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 2800);
  }

  function setupCopyContact() {
    var btn = document.getElementById("copy-contact-btn");
    if (!btn) {
      return;
    }

    var labelSpan = btn.querySelector("span:first-child");
    var arrowSpan = btn.querySelector(".btn-arrow");
    var restoreTimer = null;

    function confirmCopyFeedback(defaultLabel, toastMsg) {
      showToast(toastMsg || "Copiado para a área de transferência.");
      if (labelSpan) {
        labelSpan.textContent = "Copiado";
      }
      if (arrowSpan) {
        arrowSpan.textContent = "✓";
      }
      window.clearTimeout(restoreTimer);
      restoreTimer = window.setTimeout(function () {
        if (labelSpan) {
          labelSpan.textContent = defaultLabel;
        }
        if (arrowSpan) {
          arrowSpan.textContent = "❐";
        }
      }, 2000);
    }

    btn.addEventListener("click", function () {
      var profile = data.profile || {};
      var contact = data.contact || {};
      var hasEmail = typeof profile.email === "string" && profile.email.trim() !== "";
      var valueToCopy = hasEmail
        ? profile.email.trim()
        : contact.primaryCopyValue || "https://github.com/Jose-Net0";
      var defaultLabel = hasEmail
        ? "Copiar e-mail"
        : contact.primaryCopyLabel || "Copiar GitHub";
      var toastMsg = hasEmail
        ? "E-mail copiado para a área de transferência."
        : "Link copiado para a área de transferência.";

      function fallbackCopy(text) {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy");
          confirmCopyFeedback(defaultLabel, toastMsg);
        } catch (e) {
          showToast(text);
        }
        document.body.removeChild(area);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(valueToCopy).then(
          function () {
            confirmCopyFeedback(defaultLabel, toastMsg);
          },
          function () {
            fallbackCopy(valueToCopy);
          }
        );
      } else {
        fallbackCopy(valueToCopy);
      }
    });
  }

  /* --------------------------------------------------------------------------
     ROLAGEM SUAVE ANIMADA ENTRE SEÇÕES
     -------------------------------------------------------------------------- */

  function setupSmoothAnchorScroll() {
    var scrollRaf = null;

    function stopScrollAnim() {
      if (scrollRaf) {
        window.cancelAnimationFrame(scrollRaf);
        scrollRaf = null;
      }
    }

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function animateScrollTo(targetY) {
      stopScrollAnim();

      var startY = window.scrollY || window.pageYOffset || 0;
      var maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      var clampedTarget = Math.max(0, Math.min(maxScroll, targetY));
      var delta = clampedTarget - startY;

      if (Math.abs(delta) < 2) {
        return;
      }

      var duration = Math.min(950, Math.max(460, Math.round(Math.abs(delta) * 0.45)));
      var startTime = null;

      function step(timestamp) {
        if (!startTime) {
          startTime = timestamp;
        }
        var elapsed = timestamp - startTime;
        var progress = Math.min(1, elapsed / duration);
        var eased = easeInOutCubic(progress);

        window.scrollTo(0, startY + delta * eased);

        if (progress < 1) {
          scrollRaf = window.requestAnimationFrame(step);
        } else {
          scrollRaf = null;
        }
      }

      scrollRaf = window.requestAnimationFrame(step);
    }

    window.addEventListener("wheel", stopScrollAnim, { passive: true });
    window.addEventListener("touchstart", stopScrollAnim, { passive: true });
    window.addEventListener("keydown", function (event) {
      var keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
      if (keys.indexOf(event.key) !== -1) {
        stopScrollAnim();
      }
    });

    document.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link) {
        return;
      }

      var hash = link.getAttribute("href");
      if (!hash || hash === "#") {
        return;
      }

      var targetId = hash.slice(1);
      var targetEl = document.getElementById(targetId);
      if (!targetEl) {
        return;
      }

      event.preventDefault();

      var header = document.getElementById("site-header");
      var headerHeight = header ? header.offsetHeight : 68;
      var destinationY =
        targetId === "inicio"
          ? 0
          : targetEl.getBoundingClientRect().top +
            (window.scrollY || window.pageYOffset || 0) -
            (headerHeight + 14);

      animateScrollTo(destinationY);

      try {
        window.history.replaceState(null, "", hash);
      } catch (e) {
        // Ignora caso file:// bloqueie replaceState
      }
    });
  }

  /* --------------------------------------------------------------------------
     INTEGRAÇÃO HÍBRIDA COM A API PÚBLICA DO GITHUB (@Jose-Net0)
     -------------------------------------------------------------------------- */

  function extractRepoNameFromUrl(url) {
    if (typeof url !== "string") {
      return "";
    }
    var match = url.match(/github\.com\/[^/]+\/([^/?#]+)/i);
    return match ? match[1].replace(/\.git$/i, "") : "";
  }

  function formatRepoTitle(name) {
    return String(name || "Projeto")
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\b\w/g, function (ch) {
        return ch.toUpperCase();
      });
  }

  function inferCategory(repo) {
    var topics = Array.isArray(repo.topics)
      ? repo.topics.map(function (t) {
          return String(t).toLowerCase();
        })
      : [];
    var lang = String(repo.language || "").toLowerCase();

    var hasTopic = function (list) {
      return list.some(function (item) {
        return topics.indexOf(item) !== -1;
      });
    };

    if (
      hasTopic(["ml", "ai", "ia", "dados", "data", "machine-learning"]) ||
      lang === "jupyter notebook" ||
      lang === "python"
    ) {
      return "Dados & IA";
    }
    if (
      hasTopic(["frontend", "front-end", "web", "ui", "html", "css"]) ||
      lang === "html" ||
      lang === "css" ||
      lang === "javascript" ||
      lang === "typescript"
    ) {
      return "Front-end";
    }
    if (
      hasTopic(["algoritmos", "algorithms", "estruturas", "cpp", "c"]) ||
      lang === "c" ||
      lang === "c++"
    ) {
      return "Algoritmos";
    }
    if (
      hasTopic(["backend", "back-end", "api", "spring", "java", "sql"]) ||
      lang === "java" ||
      lang === "c#" ||
      lang === "go" ||
      lang === "sql"
    ) {
      return "Back-end";
    }
    return "Projetos";
  }

  function inferShapeByCategory(category) {
    if (category === "Dados & IA") return "prism";
    if (category === "Front-end") return "axis";
    if (category === "Algoritmos") return "orbit";
    return "grid";
  }

  function decodeBase64Utf8(base64Str) {
    var clean = String(base64Str || "").replace(/\s+/g, "");
    var binary = window.atob(clean);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    if (typeof TextDecoder !== "undefined") {
      return new TextDecoder("utf-8").decode(bytes);
    }
    return decodeURIComponent(escape(binary));
  }

  function extractCleanReadmeSummary(markdown) {
    var lines = String(markdown || "").split(/\r?\n/);
    var collected = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line || line.indexOf("#") === 0 || line.indexOf("![") === 0 || line.indexOf("|") === 0 || line === "---") {
        continue;
      }
      var cleanLine = line
        .replace(/^>\s*/, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[*_`]/g, "")
        .trim();
      if (cleanLine.length >= 25) {
        collected.push(cleanLine);
        if (collected.join(" ").length >= 260) {
          break;
        }
      }
    }
    return collected.join(" ");
  }

  function resolveReadmeAssetUrl(rawSrc, downloadUrl) {
    if (typeof rawSrc !== "string") {
      return "";
    }
    var cleaned = rawSrc.trim().replace(/^<|>$/g, "");
    if (!cleaned || cleaned.indexOf("data:") === 0 || cleaned.indexOf("#") === 0) {
      return "";
    }

    var resolved = "";
    try {
      if (/^https?:\/\//i.test(cleaned)) {
        resolved = cleaned;
      } else if (downloadUrl) {
        resolved = new URL(cleaned, downloadUrl).href;
      }
    } catch (e) {
      return "";
    }

    // Converte links /blob/ do GitHub para raw.githubusercontent.com
    resolved = resolved.replace(
      /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/i,
      "https://raw.githubusercontent.com/$1/$2/$3"
    );

    return sanitizeUrl(resolved, false);
  }

  function isBadgeOrDecorativeUrl(url) {
    var lower = String(url || "").toLowerCase();
    var blockedHosts = [
      "img.shields.io",
      "shields.io",
      "badgen.net",
      "komarev.com",
      "github-readme-stats",
      "streak-stats",
      "activity-graph",
      "skillicons.dev",
      "badge.fury.io",
      "camo.githubusercontent.com"
    ];
    for (var i = 0; i < blockedHosts.length; i++) {
      if (lower.indexOf(blockedHosts[i]) !== -1) {
        return true;
      }
    }
    return lower.indexOf("/badge") !== -1;
  }

  function extractReadmeImages(markdown, downloadUrl) {
    var text = String(markdown || "");
    var found = [];
    var seen = {};

    function pushCandidate(rawSrc, caption) {
      var resolved = resolveReadmeAssetUrl(rawSrc, downloadUrl);
      if (!resolved || isBadgeOrDecorativeUrl(resolved) || seen[resolved]) {
        return;
      }
      seen[resolved] = true;
      found.push({
        url: resolved,
        caption: typeof caption === "string" ? caption.trim() : ""
      });
    }

    var mdRegex = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    var match;
    while ((match = mdRegex.exec(text)) !== null) {
      pushCandidate(match[2], match[1]);
    }

    var htmlRegex = /<img\b[^>]*>/gi;
    var tagMatch;
    while ((tagMatch = htmlRegex.exec(text)) !== null) {
      var tag = tagMatch[0];
      var srcMatch = tag.match(/src=["']([^"']+)["']/i);
      if (srcMatch) {
        var altMatch = tag.match(/alt=["']([^"']*)["']/i);
        pushCandidate(srcMatch[1], altMatch ? altMatch[1] : "");
      }
    }

    return found;
  }

  function loadReadmeDetails(project, previewEl, descEl, token) {
    var gh = data.github || {};
    var defaultUser = typeof gh.username === "string" ? gh.username.trim() : "";
    var repoName = project.repoName || extractRepoNameFromUrl(project.repoUrl);
    if (!defaultUser || !repoName || !previewEl) {
      return;
    }

    var cacheKey = defaultUser.toLowerCase() + "/" + repoName.toLowerCase();
    var storageKey = "portfolio-gh-readme-v1-" + defaultUser.toLowerCase() + "-" + repoName.toLowerCase();
    var ttlMs = 30 * 60 * 1000;

    function applyDetails(details) {
      var modal = document.getElementById("project-modal");
      if (!details || !modal || modal.hidden || token !== modalOpenToken) {
        return;
      }
      if (project.isAutoSynced && details.summary && descEl) {
        descEl.textContent = details.summary;
      }
      if (Array.isArray(details.images) && details.images.length > 0) {
        if (!Array.isArray(project.images) || project.images.length === 0) {
          project.images = details.images;
          renderProjectFilters();
        }
        renderModalPreview(previewEl, project, details.images);
      }
    }

    if (readmeCache[cacheKey]) {
      applyDetails(readmeCache[cacheKey]);
      return;
    }

    try {
      var rawStored = localStorage.getItem(storageKey);
      if (rawStored) {
        var parsed = JSON.parse(rawStored);
        if (parsed && Date.now() - (parsed.timestamp || 0) < ttlMs) {
          readmeCache[cacheKey] = parsed;
          applyDetails(parsed);
          return;
        }
      }
    } catch (e) {
      // Ignora cache corrompido
    }

    var apiUrl =
      "https://api.github.com/repos/" +
      encodeURIComponent(defaultUser) +
      "/" +
      encodeURIComponent(repoName) +
      "/readme";

    fetch(apiUrl)
      .then(function (response) {
        if (!response.ok) {
          throw new Error("README status " + response.status);
        }
        return response.json();
      })
      .then(function (payload) {
        if (!payload || !payload.content) {
          return;
        }
        var decoded = decodeBase64Utf8(payload.content);
        var details = {
          timestamp: Date.now(),
          summary: extractCleanReadmeSummary(decoded),
          images: extractReadmeImages(decoded, payload.download_url || "")
        };
        readmeCache[cacheKey] = details;
        try {
          localStorage.setItem(storageKey, JSON.stringify(details));
        } catch (e) {
          // Ignora bloqueio de armazenamento
        }
        applyDetails(details);
      })
      .catch(function () {
        // Mantém imagens/descrição locais caso não tenha README ou esteja offline
      });
  }

  function mergeProjectsWithGitHub(curatedList, repos, username) {
    var repoMap = {};
    repos.forEach(function (repo) {
      if (repo && repo.name) {
        repoMap[repo.name.toLowerCase()] = repo;
      }
    });

    var usedKeys = {};
    var mergedCurated = curatedList.map(function (project) {
      var copy = Object.assign({}, project);
      copy.tags = Array.isArray(project.tags) ? project.tags.slice() : [];
      var repoName = extractRepoNameFromUrl(project.repoUrl);
      var match = repoName ? repoMap[repoName.toLowerCase()] : null;

      if (match) {
        usedKeys[match.name.toLowerCase()] = true;
        copy.stars = match.stargazers_count || 0;
        copy.updatedAt = match.pushed_at || match.updated_at || "";
        if (!copy.demoUrl && !copy.ignoreGithubHomepage && match.homepage) {
          copy.demoUrl = sanitizeUrl(match.homepage, false);
        }
        if (Array.isArray(match.topics)) {
          match.topics.forEach(function (topic) {
            var lowerTags = copy.tags.map(function (t) {
              return String(t).toLowerCase();
            });
            if (
              copy.tags.length < 6 &&
              topic !== "portfolio" &&
              topic !== "ocultar" &&
              lowerTags.indexOf(String(topic).toLowerCase()) === -1
            ) {
              copy.tags.push(topic);
            }
          });
        }
      }
      return copy;
    });

    var discovered = [];
    repos.forEach(function (repo) {
      if (!repo || !repo.name) {
        return;
      }
      var lowerName = repo.name.toLowerCase();
      var topics = Array.isArray(repo.topics)
        ? repo.topics.map(function (t) {
            return String(t).toLowerCase();
          })
        : [];

      if (
        lowerName === username.toLowerCase() ||
        lowerName === (username + ".github.io").toLowerCase() ||
        usedKeys[lowerName]
      ) {
        return;
      }
      if (topics.indexOf("ocultar") !== -1) {
        return;
      }
      if (repo.fork && topics.indexOf("portfolio") === -1) {
        return;
      }

      var category = inferCategory(repo);
      var tags = [];
      if (repo.language) {
        tags.push(repo.language);
      }
      topics.forEach(function (t) {
        if (t !== "portfolio" && tags.length < 5 && tags.indexOf(t) === -1) {
          tags.push(t);
        }
      });

      var yearStr = "";
      if (repo.created_at) {
        yearStr = String(repo.created_at).slice(0, 4);
      }

      discovered.push({
        id: "gh-" + lowerName,
        year: yearStr || "2026",
        title: formatRepoTitle(repo.name),
        category: category,
        summary:
          repo.description ||
          "Repositório público em " +
            (repo.language || "Computação") +
            " sincronizado automaticamente do GitHub.",
        description:
          repo.description ||
          "Projeto sincronizado automaticamente a partir do repositório " +
            repo.name +
            " no GitHub.",
        learnings: [
          "Repositório sincronizado diretamente da conta @" + username + ".",
          "Linguagem principal detectada: " + (repo.language || "Não especificada") + ".",
          "Acompanhe o código completo e histórico de commits no GitHub."
        ],
        tags: tags.length ? tags : ["GitHub"],
        shape: inferShapeByCategory(category),
        image: "",
        repoUrl: repo.html_url || "",
        demoUrl: sanitizeUrl(repo.homepage || "", false),
        stars: repo.stargazers_count || 0,
        isAutoSynced: true,
        repoName: repo.name
      });
    });

    return sortProjectsByPriority(mergedCurated.concat(discovered));
  }

  function syncProjectsWithGitHub() {
    var gh = data.github || {};
    var username = typeof gh.username === "string" ? gh.username.trim() : "";
    var statusEl = document.getElementById("github-sync-status");
    var syncBtn = document.getElementById("github-sync-btn");
    var syncLabel = syncBtn ? syncBtn.querySelector(".sync-btn-label") : null;
    var profileLink = document.getElementById("github-profile-link");

    if (!gh.showLiveRepos || !username) {
      return;
    }

    if (profileLink) {
      var safeProfileUrl = sanitizeUrl(
        "https://github.com/" + encodeURIComponent(username),
        false
      );
      if (safeProfileUrl) {
        profileLink.href = safeProfileUrl;
      }
    }

    var cacheKey = "portfolio-gh-cache-v1-" + username.toLowerCase();
    var cacheTtlMs = 20 * 60 * 1000; // 20 minutos

    function applyRepos(repos, sourceLabel) {
      var baseList = getBaseProjects();
      activeProjects = mergeProjectsWithGitHub(baseList, repos, username);
      renderProjectFilters();
      renderProjects();

      if (statusEl) {
        var newCount = activeProjects.filter(function (p) {
          return p.isAutoSynced;
        }).length;
        var gh = data.github || {};
        var modeText =
          gh.useAutoReadmeProjects && Array.isArray(window.GITHUB_AUTO_PROJECTS)
            ? "README automático · "
            : "";
        var extra = newCount > 0 ? " · " + newCount + " novo(s)" : "";
        statusEl.textContent =
          modeText + "Sincronizado com @" + username + " (" + sourceLabel + ")" + extra;
      }
    }

    function setLoading(loading) {
      if (!syncBtn) return;
      syncBtn.disabled = loading;
      syncBtn.classList.toggle("is-loading", loading);
      if (syncLabel) {
        syncLabel.textContent = loading ? "Sincronizando..." : "Atualizar do GitHub";
      }
    }

    function fetchFromGitHub(isManual) {
      var apiUrl =
        "https://api.github.com/users/" +
        encodeURIComponent(username) +
        "/repos?sort=updated&per_page=100";

      setLoading(true);
      if (statusEl && isManual) {
        statusEl.textContent = "Consultando API do GitHub...";
      }

      fetch(apiUrl)
        .then(function (response) {
          if (!response.ok) {
            throw new Error("GitHub API status " + response.status);
          }
          return response.json();
        })
        .then(function (repos) {
          if (!Array.isArray(repos)) {
            return;
          }
          try {
            localStorage.setItem(
              cacheKey,
              JSON.stringify({ timestamp: Date.now(), repos: repos })
            );
          } catch (e) {
            // Ignora caso localStorage esteja indisponível
          }
          applyRepos(repos, "agora");
          if (isManual) {
            showToast("Projetos sincronizados com @" + username + ".");
          }
        })
        .catch(function () {
          if (statusEl) {
            statusEl.textContent = "Exibindo base local (offline ou limite da API)";
          }
          if (isManual) {
            showToast("Não foi possível consultar o GitHub agora.");
          }
        })
        .finally(function () {
          setLoading(false);
        });
    }

    // Tenta usar cache recente antes de chamar a API
    var usedFreshCache = false;
    try {
      var raw = localStorage.getItem(cacheKey);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.repos)) {
          var ageMs = Date.now() - (parsed.timestamp || 0);
          var mins = Math.max(1, Math.round(ageMs / 60000));
          applyRepos(parsed.repos, "cache · " + mins + " min");
          if (ageMs < cacheTtlMs) {
            usedFreshCache = true;
          }
        }
      }
    } catch (e) {
      // Ignora cache corrompido
    }

    if (!usedFreshCache) {
      fetchFromGitHub(false);
    }

    if (syncBtn) {
      syncBtn.addEventListener("click", function () {
        fetchFromGitHub(true);
      });
    }
  }

  /* --------------------------------------------------------------------------
     INICIALIZAÇÃO
     -------------------------------------------------------------------------- */

  document.addEventListener("DOMContentLoaded", function () {
    kineticController = initKineticBackground();

    renderProfileAndContact();
    renderProjectFilters();
    renderProjects();
    renderSkills();
    renderJourney();

    setupThemeToggle();
    setupMotionToggle();
    setupMobileMenu();
    setupModal();
    setupCopyContact();
    setupProjectsMoreToggle();
    setupSmoothAnchorScroll();
    setupScrollEffects();
    syncProjectsWithGitHub();
  });
})();
