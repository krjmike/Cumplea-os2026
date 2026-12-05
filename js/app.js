/**
 * ORQUESTADOR PRINCIPAL DE LA EXPERIENCIA DE CUMPLEAÑOS
 */
(function () {
  const cfg = window.BIRTHDAY_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = "norelis_mimos_sellados_v1";

  let caughtCount = 0;
  let whisperIndex = 0;
  let whisperTimer = null;
  let sunflowerNoteIdx = 0;
  let mapleCanvas = null;
  let candleSparks = null;

  // -------------------------------------------------------
  // 1. POBLAR CONTENIDO DESDE config.js
  // -------------------------------------------------------
  function hydrateContent() {
    // Acto I: Vela
    $("candle-eyebrow").textContent = cfg.candle.eyebrow;
    $("candle-title").textContent = cfg.candle.title;
    $("candle-subtitle").textContent = cfg.candle.subtitle;
    $("candle-hint").textContent = cfg.candle.buttonHint;
    $("skip-intro-btn").textContent = cfg.candle.skipLabel;

    // Acto II: Hero
    $("leaf-count-text").textContent = `0 / ${cfg.mapleWhispers.length} deseos`;
    $("hero-eyebrow").textContent = cfg.hero.eyebrow;
    $("hero-title").textContent = cfg.hero.title;
    $("hero-lead").textContent = cfg.hero.lead;
    $("hero-quote").textContent = cfg.hero.goblinQuote;
    $("hero-quote-cite").textContent = cfg.hero.goblinAttribution;
    $("hero-leaf-prompt").textContent = `🍁 ${cfg.hero.leafPrompt}`;

    // Acto III: Ficha de Patrimonio
    $("heritage-badge").textContent = cfg.heritage.badge;
    $("heritage-code").textContent = cfg.heritage.code;
    $("heritage-title").textContent = cfg.heritage.title;
    $("heritage-subtitle").textContent = cfg.heritage.subtitle;
    $("heritage-intro").textContent = cfg.heritage.intro;

    const fieldsEl = $("heritage-fields");
    fieldsEl.innerHTML = cfg.heritage.fields
      .map(
        (f) => `
      <div class="meta-cell">
        <span class="meta-label">${f.label}</span>
        <span class="meta-value">${f.value}</span>
      </div>`
      )
      .join("");

    const traitsEl = $("heritage-traits");
    traitsEl.innerHTML = cfg.heritage.traits
      .map(
        (t) => `
      <div class="trait-card">
        <span class="trait-icon" aria-hidden="true">${t.icon}</span>
        <h3>${t.title}</h3>
        <p>${t.desc}</p>
      </div>`
      )
      .join("");

    // Acto IV: Girasol Eterno
    $("sunflower-eyebrow").textContent = cfg.sunflower.eyebrow;
    $("sunflower-title").textContent = cfg.sunflower.title;
    $("sunflower-desc").textContent = cfg.sunflower.description;
    $("sunflower-hint").textContent = `✨ ${cfg.sunflower.interactiveHint}`;
    $("sunflower-note").textContent = cfg.sunflower.notes[0];
    $("sunflower-note-counter").textContent = `1 / ${cfg.sunflower.notes.length}`;

    // Acto V: Pasaporte de Mimos
    $("passport-eyebrow").textContent = cfg.passport.eyebrow;
    $("passport-title").textContent = cfg.passport.title;
    $("passport-subtitle").textContent = cfg.passport.subtitle;
    renderTickets();

    // Acto VI: Carta y sobre
    $("letter-eyebrow").textContent = cfg.letter.eyebrow;
    $("letter-title").textContent = cfg.letter.title;
    $("envelope-front").textContent = cfg.letter.envelopeFront;
    $("envelope-hint").textContent = cfg.letter.envelopeHint;
    $("letter-date").textContent = cfg.dateLabel;
    $("letter-salutation").textContent = cfg.letter.salutation;
    $("letter-paragraphs").innerHTML = cfg.letter.paragraphs
      .map((p) => `<p>${p}</p>`)
      .join("");
    $("letter-closing").textContent = cfg.letter.closing;
    $("letter-signoff").textContent = cfg.letter.signOff;
    $("letter-signature").textContent = cfg.letter.signature;
  }

  // -------------------------------------------------------
  // 2. ACTO I: RITUAL DE LA VELA Y APERTURA DE LA PUERTA ROJA
  // -------------------------------------------------------
  function initCandleRitual() {
    const overlay = $("candle-overlay");
    const trigger = $("candle-trigger");
    const wishMsg = $("candle-wish-msg");
    const skipBtn = $("skip-intro-btn");
    const sparksEl = $("candle-sparks");

    candleSparks = new window.CandleSparksCanvas(sparksEl);
    let blown = false;

    const completeRitual = (withAudio = true) => {
      if (blown) return;
      blown = true;

      trigger.classList.add("blown");
      wishMsg.textContent = cfg.candle.wishGranted;
      wishMsg.classList.add("visible");

      const rect = trigger.getBoundingClientRect();
      candleSparks.triggerWishBurst(rect.left + rect.width / 2, rect.top + 48);

      if (withAudio && window.ambientAudio) {
        window.ambientAudio.startAmbient();
        window.ambientAudio.playCandleBlow();
        syncAudioButton(true);
      }

      // Abrir la Puerta Roja suavemente
      setTimeout(() => {
        overlay.classList.add("door-opening");
      }, 950);

      // Revelar el pueblito dorado
      setTimeout(() => {
        overlay.classList.add("hidden");
        document.body.classList.remove("locked");
        $("floating-bar").classList.add("visible");
        if (candleSparks) candleSparks.stop();
        startMapleLeaves();
      }, 2250);
    };

    trigger.addEventListener("click", () => completeRitual(true));

    skipBtn.addEventListener("click", () => {
      if (blown) return;
      blown = true;
      overlay.classList.add("hidden");
      document.body.classList.remove("locked");
      $("floating-bar").classList.add("visible");
      if (candleSparks) candleSparks.stop();
      startMapleLeaves();
    });
  }

  // -------------------------------------------------------
  // 3. HOJAS DE ARCE INTERACTIVAS (GOBLIN)
  // -------------------------------------------------------
  function startMapleLeaves() {
    if (mapleCanvas) return;
    mapleCanvas = new window.MapleLeavesCanvas($("maple-canvas"), () => {
      revealNextWhisper();
    });
    mapleCanvas.start();
  }

  function revealNextWhisper() {
    const list = cfg.mapleWhispers;
    const text = list[whisperIndex % list.length];
    whisperIndex++;
    caughtCount = Math.min(caughtCount + 1, list.length);

    if (window.ambientAudio) {
      window.ambientAudio.playLeafCatch();
    }

    const counterPill = $("leaf-counter");
    $("leaf-count-text").textContent = `${caughtCount} / ${list.length} deseos`;
    counterPill.classList.remove("pulse");
    void counterPill.offsetWidth;
    counterPill.classList.add("pulse");

    const toast = $("whisper-toast");
    $("whisper-text").textContent = text;
    toast.hidden = false;

    clearTimeout(whisperTimer);
    whisperTimer = setTimeout(() => {
      toast.hidden = true;
    }, 6800);
  }

  // -------------------------------------------------------
  // 4. JARDÍN A CIELO ABIERTO (LUCIÉRNAGAS Y PÉTALOS)
  // -------------------------------------------------------
  function initSunflowerRelic() {
    const stage = $("sunflower-stage");
    const sparkleLayer = $("sunflower-sparkles");
    const nextBtn = $("sunflower-next-btn");
    const noteEl = $("sunflower-note");

    // Luciérnagas ambientales flotando suavemente sobre el prado desde el inicio
    for (let i = 0; i < 8; i++) {
      const orb = document.createElement("span");
      orb.className = "ambient-firefly";
      const size = 5 + Math.random() * 5;
      orb.style.width = `${size}px`;
      orb.style.height = `${size}px`;
      orb.style.left = `${12 + Math.random() * 76}%`;
      orb.style.top = `${18 + Math.random() * 68}%`;
      orb.style.setProperty("--dur", `${5.5 + Math.random() * 4.5}s`);
      orb.style.setProperty("--delay", `${-Math.random() * 6}s`);
      orb.style.setProperty("--mx", `${(Math.random() - 0.5) * 46}px`);
      orb.style.setProperty("--my", `${-18 - Math.random() * 38}px`);
      sparkleLayer.appendChild(orb);
    }

    const cycleNote = () => {
      sunflowerNoteIdx = (sunflowerNoteIdx + 1) % cfg.sunflower.notes.length;
      noteEl.classList.add("fading");
      setTimeout(() => {
        noteEl.textContent = cfg.sunflower.notes[sunflowerNoteIdx];
        $("sunflower-note-counter").textContent = `${sunflowerNoteIdx + 1} / ${cfg.sunflower.notes.length}`;
        noteEl.classList.remove("fading");
      }, 240);
    };

    const spawnBloom = (clientX, clientY) => {
      const rect = sparkleLayer.getBoundingClientRect();
      const x = clientX ? clientX - rect.left : rect.width * (0.28 + Math.random() * 0.44);
      const y = clientY ? clientY - rect.top : rect.height * (0.45 + Math.random() * 0.3);

      // 1) Luciérnagas luminosas elevándose con parpadeo cálido
      for (let i = 0; i < 10; i++) {
        const fly = document.createElement("span");
        fly.className = "firefly-orb";
        const size = 6 + Math.random() * 6;
        const duration = 2200 + Math.random() * 1400;
        fly.style.width = `${size}px`;
        fly.style.height = `${size}px`;
        fly.style.left = `${x + (Math.random() - 0.5) * 52}px`;
        fly.style.top = `${y + (Math.random() - 0.5) * 40}px`;
        fly.style.setProperty("--fx1", `${(Math.random() - 0.5) * 70}px`);
        fly.style.setProperty("--fy1", `${-40 - Math.random() * 70}px`);
        fly.style.setProperty("--fx2", `${(Math.random() - 0.5) * 140}px`);
        fly.style.setProperty("--fy2", `${-130 - Math.random() * 130}px`);
        fly.style.setProperty("--fdur", `${duration}ms`);
        sparkleLayer.appendChild(fly);
        setTimeout(() => fly.remove(), duration + 80);
      }

      // 2) Pétalos de girasol y violetas llevados por el viento
      const petalColors = [
        "linear-gradient(135deg, #FFD86B, #E09A20)", // girasol
        "linear-gradient(135deg, #F6C648, #D48918)", // girasol
        "linear-gradient(135deg, #B58CE6, #7A4FA8)", // violeta
        "linear-gradient(135deg, #9C70D1, #663E96)", // violeta
        "linear-gradient(135deg, #DF7857, #A83329)"  // arce otoñal
      ];

      for (let i = 0; i < 7; i++) {
        const petal = document.createElement("span");
        petal.className = "garden-petal";
        const duration = 2000 + Math.random() * 1200;
        const w = 8 + Math.random() * 6;
        const h = 12 + Math.random() * 7;
        petal.style.width = `${w}px`;
        petal.style.height = `${h}px`;
        petal.style.background = petalColors[Math.floor(Math.random() * petalColors.length)];
        petal.style.left = `${x + (Math.random() - 0.5) * 46}px`;
        petal.style.top = `${y + (Math.random() - 0.5) * 32}px`;
        petal.style.setProperty("--px", `${30 + (Math.random() - 0.35) * 140}px`);
        petal.style.setProperty("--py", `${-80 - Math.random() * 110}px`);
        petal.style.setProperty("--prot", `${(Math.random() - 0.5) * 420}deg`);
        petal.style.setProperty("--pdur", `${duration}ms`);
        sparkleLayer.appendChild(petal);
        setTimeout(() => petal.remove(), duration + 80);
      }

      if (window.ambientAudio) {
        window.ambientAudio.playSunflowerBloom();
      }
    };

    stage.addEventListener("click", (e) => {
      spawnBloom(e.clientX, e.clientY);
      cycleNote();
    });

    stage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        spawnBloom();
        cycleNote();
      }
    });

    nextBtn.addEventListener("click", () => {
      spawnBloom();
      cycleNote();
    });
  }

  // -------------------------------------------------------
  // 5. PASAPORTE DE MIMOS SELLABLES (CON PERSISTENCIA)
  // -------------------------------------------------------
  function loadStampedIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveStampedIds(ids) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Ignorar si el navegador bloquea storage local
    }
  }

  function renderTickets() {
    const grid = $("tickets-grid");
    const stamped = new Set(loadStampedIds());

    grid.innerHTML = cfg.passport.tickets
      .map((t) => {
        const isStamped = stamped.has(t.id);
        return `
        <button class="ticket-card ${isStamped ? "stamped" : ""}" type="button" data-ticket-id="${t.id}" aria-pressed="${isStamped}">
          <span class="ticket-top">
            <span>VALE N.º ${t.number}</span>
            <span>${t.tag}</span>
          </span>
          <span class="ticket-icon-row">
            <span class="ticket-icon" aria-hidden="true">${t.icon}</span>
            <h3 class="ticket-title">${t.title}</h3>
          </span>
          <p class="ticket-desc">${t.desc}</p>
          <span class="ticket-footer">
            <span>Sin fecha de vencimiento</span>
            <span class="ticket-action">${isStamped ? "✓ Guardado para ti" : "Tocar para sellar"}</span>
          </span>
          <span class="ticket-stamp" aria-hidden="true">${cfg.passport.stampText}</span>
        </button>`;
      })
      .join("");

    updatePassportCounter(stamped.size);

    grid.querySelectorAll(".ticket-card").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.getAttribute("data-ticket-id");
        const isNowStamped = !card.classList.contains("stamped");
        card.classList.toggle("stamped", isNowStamped);
        card.setAttribute("aria-pressed", String(isNowStamped));
        card.querySelector(".ticket-action").textContent = isNowStamped
          ? "✓ Guardado para ti"
          : "Tocar para sellar";

        if (isNowStamped) {
          stamped.add(id);
          if (window.ambientAudio) window.ambientAudio.playStamp();
        } else {
          stamped.delete(id);
        }
        saveStampedIds(Array.from(stamped));
        updatePassportCounter(stamped.size);
      });
    });
  }

  function updatePassportCounter(count) {
    const total = cfg.passport.tickets.length;
    const el = $("passport-counter");
    if (count === 0) {
      el.textContent = "Toca cualquier boleto para guardarlo en tu pasaporte.";
    } else if (count === total) {
      el.textContent = `Has guardado los ${total} mimos. Todos quedan pendientes para cuando quieras ✨`;
    } else {
      el.textContent = `${count} de ${total} mimos guardados en tu pasaporte.`;
    }
  }

  // -------------------------------------------------------
  // 6. SOBRE LACRADO Y CARTA
  // -------------------------------------------------------
  function initEnvelope() {
    const btn = $("envelope-btn");
    const paper = $("letter-paper");
    const hint = $("envelope-hint");
    let opened = false;

    btn.addEventListener("click", () => {
      if (opened) {
        paper.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      opened = true;
      btn.classList.add("opened");
      btn.setAttribute("aria-expanded", "true");
      hint.textContent = "Sobre abierto · Puedes leerla despacio";

      if (window.ambientAudio) {
        window.ambientAudio.playEnvelopeOpen();
      }

      setTimeout(() => {
        paper.hidden = false;
        paper.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 420);
    });
  }

  // -------------------------------------------------------
  // 7. AUDIO Y REVELACIONES AL SCROLL
  // -------------------------------------------------------
  function syncAudioButton(isPlaying) {
    const btn = $("audio-toggle");
    btn.classList.toggle("playing", isPlaying);
    btn.setAttribute("aria-pressed", String(isPlaying));
    $("audio-label").textContent = isPlaying ? "Sonando" : "Música";
  }

  function initControlsAndScroll() {
    $("audio-toggle").addEventListener("click", () => {
      if (!window.ambientAudio) return;
      const nowPlaying = window.ambientAudio.toggleMute();
      syncAudioButton(nowPlaying);
    });

    $("whisper-close").addEventListener("click", () => {
      $("whisper-toast").hidden = true;
    });

    $("catch-leaf-btn").addEventListener("click", () => {
      revealNextWhisper();
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  }

  // Inicializar todo
  hydrateContent();
  initCandleRitual();
  initSunflowerRelic();
  initEnvelope();
  initControlsAndScroll();
})();
