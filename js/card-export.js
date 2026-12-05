/**
 * TARJETA DE CUMPLEAÑOS: POBLADO, CAMBIO DE VISTA Y EXPORTACIÓN PNG ALTA RESOLUCIÓN
 */
(function () {
  const cfg = window.BIRTHDAY_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);
  const card = cfg.card;

  // 1. Poblar ambas vistas desde config.js
  function hydrateCard() {
    // Postal digital
    $("p-badge").textContent = card.badge;
    $("p-title").textContent = card.coverTitle;
    $("p-name").textContent = card.coverName;
    $("p-body").innerHTML = card.insideBody.map((p) => `<p>${p}</p>`).join("");
    $("p-quote").textContent = card.insideQuote;
    $("p-signoff").textContent = card.signOff;
    $("p-signature").textContent = card.signature;

    // Tarjeta plegable
    $("f-date").textContent = cfg.dateLabel;
    $("f-greeting").textContent = card.insideGreeting;
    $("f-body").innerHTML = card.insideBody.map((p) => `<p>${p}</p>`).join("");
    $("f-quote").textContent = card.insideQuote;
    $("f-signoff").textContent = card.signOff;
    $("f-signature").textContent = card.signature;

    $("f-badge").textContent = card.badge;
    $("f-title").textContent = card.coverTitle;
    $("f-name").textContent = card.coverName;
    $("f-subtitle").textContent = card.coverSubtitle;
  }

  // 2. Cambio de pestaña (Postal vs Plegable)
  function initTabs() {
    const tabPostal = $("tab-postal");
    const tabFoldable = $("tab-foldable");
    const viewPostal = $("view-postal");
    const viewFoldable = $("view-foldable");

    const setMode = (mode) => {
      const isPostal = mode === "postal";
      tabPostal.classList.toggle("active", isPostal);
      tabPostal.setAttribute("aria-selected", String(isPostal));
      tabFoldable.classList.toggle("active", !isPostal);
      tabFoldable.setAttribute("aria-selected", String(!isPostal));
      viewPostal.classList.toggle("active", isPostal);
      viewFoldable.classList.toggle("active", !isPostal);
    };

    tabPostal.addEventListener("click", () => setMode("postal"));
    tabFoldable.addEventListener("click", () => setMode("foldable"));

    $("print-pdf-btn").addEventListener("click", () => {
      setMode("foldable");
      setTimeout(() => window.print(), 120);
    });
  }

  // 3. Exportación nítida a PNG (1080 × 1440px) usando Canvas 2D
  function wrapText(ctx, text, maxWidth) {
    const words = text.split(" ");
    const lines = [];
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function drawFallbackBotanicalFrame(ctx, W, H) {
    // Marco pergamino elegante si se abre directamente por file:// sin servidor HTTP
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#FCF8F0");
    grad.addColorStop(1, "#F2E7D3");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#B08D57";
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, W - 84, H - 84);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(58, 58, W - 116, H - 116);

    // Acentos florales de esquina
    const corners = [
      [92, 92],
      [W - 92, 92],
      [92, H - 92],
      [W - 92, H - 92]
    ];
    corners.forEach(([cx, cy]) => {
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        ctx.save();
        ctx.translate(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
        ctx.rotate(a);
        ctx.fillStyle = i % 2 === 0 ? "#E3A630" : "#D48823";
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fillStyle = "#5A3820";
      ctx.fill();
    });
  }

  async function renderAndDownloadPNG() {
    const status = $("export-status");
    status.textContent = "Preparando tu tarjeta en alta resolución…";

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const W = 1080;
      const H = 1440;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");

      const drawForeground = () => {
        // Suave halo de pergamino en el centro para legibilidad perfecta sin tapar el marco botánico
        const boxX = 185;
        const boxY = 235;
        const boxW = W - 370;
        const boxH = H - 470;

        ctx.save();
        const rad = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 480);
        rad.addColorStop(0, "rgba(250, 245, 236, 0.92)");
        rad.addColorStop(0.8, "rgba(250, 245, 236, 0.65)");
        rad.addColorStop(1, "rgba(250, 245, 236, 0)");
        ctx.fillStyle = rad;
        ctx.fillRect(boxX - 40, boxY - 40, boxW + 80, boxH + 80);
        ctx.restore();

        let y = boxY + 62;
        ctx.textAlign = "center";

        // Badge
        ctx.fillStyle = "#9C7A45";
        ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(card.badge.toUpperCase(), W / 2, y);
        y += 68;

        // Título
        ctx.fillStyle = "#27202A";
        ctx.font = '500 56px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(card.coverTitle, W / 2, y);
        y += 72;

        ctx.fillStyle = "#9E2A2B";
        ctx.font = 'italic 600 74px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(card.coverName, W / 2, y);
        y += 40;

        // Ornamento divisor
        ctx.strokeStyle = "rgba(176, 141, 87, 0.65)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 100, y);
        ctx.lineTo(W / 2 - 24, y);
        ctx.moveTo(W / 2 + 24, y);
        ctx.lineTo(W / 2 + 100, y);
        ctx.stroke();
        ctx.fillStyle = "#B08D57";
        ctx.font = '400 22px Georgia, serif';
        ctx.fillText("✦", W / 2, y + 7);
        y += 54;

        // Cuerpo de la tarjeta
        ctx.fillStyle = "#27202A";
        ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
        const maxTextWidth = boxW - 56;

        card.insideBody.forEach((paragraph) => {
          const lines = wrapText(ctx, paragraph, maxTextWidth);
          lines.forEach((line) => {
            ctx.fillText(line, W / 2, y);
            y += 36;
          });
          y += 20;
        });

        // Cita Goblin
        y += 12;
        ctx.fillStyle = "#9E2A2B";
        ctx.font = 'italic 600 33px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(card.insideQuote, W / 2, y);
        y += 62;

        // Firma
        ctx.fillStyle = "#5A4F5D";
        ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(card.signOff, W / 2, y);
        y += 54;

        ctx.fillStyle = "#9E2A2B";
        ctx.font = '600 60px "Caveat", cursive';
        ctx.fillText(card.signature, W / 2, y);
      };

      let usedIllustratedBg = false;
      try {
        const bgImg = await loadImage("assets/card-botanical-frame.jpg");
        ctx.drawImage(bgImg, 0, 0, W, H);
        drawForeground();
        // Probar si el canvas está libre de taint CORS (en HTTP siempre funciona)
        const dataUrl = canvas.toDataURL("image/png");
        triggerDownload(dataUrl);
        usedIllustratedBg = true;
      } catch {
        // Respaldo limpio si se abrió vía file:// sin servidor local
        const fallbackCanvas = document.createElement("canvas");
        fallbackCanvas.width = W;
        fallbackCanvas.height = H;
        const fctx = fallbackCanvas.getContext("2d");
        drawFallbackBotanicalFrame(fctx, W, H);
        // Re-dibujar texto en el canvas de respaldo
        const origCtx = ctx;
        void origCtx;
        // Reutilizamos el canvas nuevo copiando la función con fctx:
        drawFallbackText(fctx, W, H);
        triggerDownload(fallbackCanvas.toDataURL("image/png"));
      }

      status.textContent = usedIllustratedBg
        ? "✓ Tarjeta descargada (Tarjeta_Cumpleanos_Norelis.png)."
        : "✓ Tarjeta descargada. (Consejo: publícala en Netlify/GitHub Pages para incluir el marco botánico ilustrado en el PNG, o usa Imprimir / PDF).";
    } catch (err) {
      status.textContent = "No se pudo exportar el PNG automáticamente. Puedes usar «Imprimir / PDF».";
      console.error(err);
    }
  }

  function drawFallbackText(ctx, W, H) {
    const boxX = 140;
    const boxY = 175;
    const boxW = W - 280;
    let y = boxY + 95;
    ctx.textAlign = "center";

    ctx.fillStyle = "#B08D57";
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.badge.toUpperCase(), W / 2, y);
    y += 74;

    ctx.fillStyle = "#27202A";
    ctx.font = '500 58px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(card.coverTitle, W / 2, y);
    y += 76;

    ctx.fillStyle = "#9E2A2B";
    ctx.font = 'italic 600 76px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(card.coverName, W / 2, y);
    y += 78;

    ctx.fillStyle = "#27202A";
    ctx.font = '400 25px "Plus Jakarta Sans", sans-serif';
    const maxTextWidth = boxW - 80;

    card.insideBody.forEach((paragraph) => {
      const lines = wrapText(ctx, paragraph, maxTextWidth);
      lines.forEach((line) => {
        ctx.fillText(line, W / 2, y);
        y += 38;
      });
      y += 22;
    });

    y += 16;
    ctx.fillStyle = "#9E2A2B";
    ctx.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(card.insideQuote, W / 2, y);
    y += 70;

    ctx.fillStyle = "#5A4F5D";
    ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.signOff, W / 2, y);
    y += 58;

    ctx.fillStyle = "#9E2A2B";
    ctx.font = '600 62px "Caveat", cursive';
    ctx.fillText(card.signature, W / 2, y);
  }

  function triggerDownload(dataUrl) {
    const link = document.createElement("a");
    link.download = "Tarjeta_Cumpleanos_Norelis.png";
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  hydrateCard();
  initTabs();
  $("download-png-btn").addEventListener("click", renderAndDownloadPNG);
})();
