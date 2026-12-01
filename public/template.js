(function () {
  "use strict";

  const FONT_OPTIONS = [
    {
      key: "sans",
      label: "Sans",
      family:
        "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
    },
    {
      key: "serif",
      label: "Serif",
      family: "ui-serif, Georgia, Cambria, Times New Roman, Times, serif",
    },
    {
      key: "mono",
      label: "Mono",
      family:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, monospace",
    },
    {
      key: "cursive",
      label: "Cursive",
      family: "Brush Script MT, Segoe Script, cursive",
    },
    {
      key: "rounded",
      label: "Rounded",
      family: "Avenir, Nunito, Quicksand, Comfortaa, sans-serif",
    },
    {
      key: "impact",
      label: "Impact",
      family: "Impact, Haettenschweiler, Arial Narrow Bold, sans-serif",
    },
    {
      key: "comic",
      label: "Comic",
      family: "Comic Sans MS, Comic Neue, Chalkboard SE, cursive",
    },
    {
      key: "condensed",
      label: "Condensed",
      family: "Arial Narrow, Roboto Condensed, sans-serif",
    },
    {
      key: "grotesk",
      label: "Grotesk",
      family: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    },
    {
      key: "geometric",
      label: "Geometric",
      family: 'Futura, "Century Gothic", "Avenir Next", sans-serif',
    },
    {
      key: "editorial",
      label: "Editorial",
      family: '"Iowan Old Style", Palatino, "Palatino Linotype", Georgia, serif',
    },
    {
      key: "didone",
      label: "Didone",
      family: 'Didot, "Bodoni MT", "Playfair Display", Georgia, serif',
    },
    {
      key: "typewriter",
      label: "Typewriter",
      family: '"Courier New", Courier, monospace',
    },
    {
      key: "handwritten",
      label: "Handwritten",
      family: '"Bradley Hand", "Snell Roundhand", "Segoe Script", cursive',
    },
    {
      key: "marker",
      label: "Marker",
      family: 'Chalkboard SE, "Comic Sans MS", "Comic Neue", cursive',
    },
  ];

  const BACKGROUNDS = [
    {
      key: "bg01",
      label: "Background 01",
      src: "/template/backgrounds/bg-01.jpg",
      format: "any",
    },
    {
      key: "bg02",
      label: "Background 02",
      src: "/template/backgrounds/bg-02.jpg",
      format: "any",
    },
    {
      key: "bg03",
      label: "Background 03",
      src: "/template/backgrounds/bg-03.jpg",
      format: "any",
    },
    {
      key: "bg04",
      label: "Background 04",
      src: "/template/backgrounds/bg-04.jpg",
      format: "any",
    },
    {
      key: "bg05",
      label: "Background 05",
      src: "/template/backgrounds/bg-05.jpg",
      format: "any",
    },
    {
      key: "bg06",
      label: "Background 06",
      src: "/template/backgrounds/bg-06.jpg",
      format: "any",
    },
    {
      key: "bg07",
      label: "Background 07",
      src: "/template/backgrounds/bg-07.jpg",
      format: "any",
    },
    {
      key: "bg08",
      label: "Background 08",
      src: "/template/backgrounds/bg-08.jpg",
      format: "any",
    },
    {
      key: "bg09",
      label: "Background 09",
      src: "/template/backgrounds/bg-09.jpg",
      format: "any",
    },
    {
      key: "bg10",
      label: "Background 10",
      src: "/template/backgrounds/bg-10.jpg",
      format: "any",
    },
    {
      key: "bg11",
      label: "Background 11",
      src: "/template/backgrounds/bg-11.jpg",
      format: "any",
    },
    {
      key: "bg12",
      label: "Background 12",
      src: "/template/backgrounds/bg-12.jpg",
      format: "any",
    },
    {
      key: "bg13",
      label: "Background 13",
      src: "/template/backgrounds/bg-13.jpg",
      format: "any",
    },
    {
      key: "bg14",
      label: "Background 14",
      src: "/template/backgrounds/bg-14.jpg",
      format: "any",
    },
    {
      key: "bg15",
      label: "Background 15",
      src: "/template/backgrounds/bg-15.jpg",
      format: "any",
    },
  ];

  const EMOJI_GROUPS = [
    {
      key: "hearts",
      label: "♡",
      emojis: [
        "♥️",
        "💖",
        "💕",
        "💗",
        "💓",
        "💞",
        "💘",
        "💝",
        "🩷",
        "🩵",
        "🤍",
        "🖤",
        "💜",
        "💙",
        "💚",
        "💛",
        "🧡",
        "❤️‍🔥",
        "❤️‍🩹",
        "💔",
      ],
    },
    {
      key: "sparkles",
      label: "✦",
      emojis: [
        "✨",
        "⭐",
        "🌟",
        "💫",
        "⚡",
        "🌈",
        "☀️",
        "🌙",
        "🪐",
        "🌠",
        "🎇",
        "🎆",
        "🔮",
        "🫧",
        "💎",
        "🪩",
        "🪄",
        "🌌",
        "🛸",
        "🔭",
      ],
    },
    {
      key: "faces",
      label: "☺",
      emojis: [
        "😊",
        "😍",
        "🥰",
        "😘",
        "😎",
        "🥹",
        "😭",
        "😂",
        "🤭",
        "🫠",
        "😴",
        "🤩",
        "🥳",
        "😇",
        "🙃",
        "😉",
        "🫶",
        "🫰",
        "🫵",
        "🤟",
      ],
    },
    {
      key: "nature",
      label: "🌸",
      emojis: [
        "🌸",
        "🌷",
        "🌹",
        "🌺",
        "🪷",
        "🌻",
        "🌼",
        "💐",
        "🍀",
        "🌿",
        "🌱",
        "🪴",
        "🍃",
        "🦋",
        "🐝",
        "🐞",
        "🕊️",
        "🦢",
        "🌊",
        "☁️",
      ],
    },
    {
      key: "cute",
      label: "🎀",
      emojis: [
        "🎀",
        "🎁",
        "🎈",
        "🎉",
        "🪅",
        "🧸",
        "🍰",
        "🧁",
        "🍭",
        "🍬",
        "🍓",
        "🍒",
        "🫧",
        "🪞",
        "👑",
        "💌",
        "💋",
        "📸",
        "🎧",
        "🎵",
      ],
    },
    {
      key: "symbols",
      label: "✧",
      emojis: [
        "♡",
        "♥",
        "☆",
        "★",
        "✦",
        "✧",
        "✩",
        "✪",
        "✫",
        "✬",
        "✭",
        "✮",
        "✯",
        "✰",
        "❀",
        "✿",
        "❁",
        "❃",
        "✾",
        "❋",
        "✺",
        "✹",
        "✸",
        "✷",
        "✶",
        "✵",
        "✴",
        "❂",
        "☾",
        "☽",
        "∞",
        "♪",
        "♫",
        "♬",
        "♩",
        "➜",
        "→",
        "←",
        "↑",
        "↓",
        "↔",
        "⇢",
        "⇠",
        "⇒",
        "⇐",
        "•",
        "…",
        "—",
        "~",
        "≈",
        "≠",
        "±",
        "×",
        "÷",
        "✓",
        "✔",
        "✗",
        "✘",
        "!",
        "?",
        "!?",
      ],
    },
    {
      key: "kaomoji",
      label: "顔",
      emojis: [
        "(｡•̀ᴗ-)✧",
        "(´｡• ᵕ •｡`)",
        "♡( ◡‿◡ )",
        "(๑>ᴗ<๑)",
        "(*≧ω≦)",
        "(¬‿¬)",
        "(￣▽￣)",
        "(・ω・)",
        "(╥﹏╥)",
        "(づ｡◕‿‿◕｡)づ",
        "(っ˘ω˘ς )",
        "(๑˃ᴗ˂)ﻭ",
        "( ˘ ³˘)♥",
        "(๑•̀ㅂ•́)و✧",
        "ヽ(・∀・)ﾉ",
        "(＾▽＾)",
        "(￣︶￣)",
        "(._.)",
        "(´• ω •`)",
        "(≧◡≦)",
        "(｡･ω･｡)ﾉ♡",
        "(⌒‿⌒)",
        "(•‿•)",
        "(◍•ᴗ•◍)",
        "(๑･̑◡･̑๑)",
        "(｡•́︿•̀｡)",
        "(╯°□°）╯︵ ┻━┻",
        "┬─┬ ノ( ゜-゜ノ)",
        "( ͡° ͜ʖ ͡°)",
        "ʕ•ᴥ•ʔ",
        "(=^･ω･^=)",
        "(•ө•)♡",
        "(๑>؂<๑)",
        "(≧∇≦)/",
        "(´▽`)",
        "(＠_＠;)",
        "(・_・;)",
      ],
    },
  ];

  const FORMATS = {
    post: { width: 1080, height: 1080 },
    story: { width: 1080, height: 1920 },
  };

  const PHOTOCARD_ASPECT = 85 / 55;
  const SNAP_THRESHOLD = 8;
  const MAX_TEMPLATE_CARDS = 60;
  const GAP = 18;
  const SIDE_PADDING = 56;
  const TEXT_SIDE_PADDING = 48;
  const TEXT_GAP = 28;
  const EMPTY_IMAGE = document.createElement("canvas");
  EMPTY_IMAGE.width = 1;
  EMPTY_IMAGE.height = 1;

  const state = {
    open: false,
    cards: [],
    loaded: false,
    format: "post",
    cardSize: 160,
    background: {
      color: "#f8fafc",
      imageEl: null,
      opacity: 100,
      presetKey: null,
      fit: "contain",
    },
    border: {
      color: "#ffffff",
      width: 0,
    },
    watermarkEnabled: true,
    title: {
      text: "",
      color: "#0f172a",
      font: "sans",
      size: 60,
      bold: true,
      italic: false,
      underline: false,
      strike: false,
      bg: "none",
    },
    subtitle: {
      text: "",
      color: "#0f172a",
      font: "sans",
      size: 30,
      bold: false,
      italic: false,
      underline: false,
      strike: false,
      bg: "none",
    },
    emojis: [],
    emojiCategory: "hearts",
    stickerColor: "#0f172a",
    texts: [],
    textSeq: 0,
    textStyleTarget: "title",
    selectedCardId: null,
    selectedEmojiId: null,
    selectedTextId: null,
    emojiSeq: 0,
    loadToken: 0,
    bgToken: 0,
    dirty: false,
    layoutCustomized: false,
    onClose: null,
    stage: null,
    bgLayer: null,
    textLayer: null,
    cardLayer: null,
    uiLayer: null,
    watermarkLayer: null,
    bgRect: null,
    bgImageNode: null,
    titleNode: null,
    subtitleNode: null,
    guidesGroup: null,
    centerGuidesGroup: null,
    cardTransformer: null,
    emojiTransformer: null,
    textTransformer: null,
    cardNodes: new Map(),
    emojiNodes: new Map(),
    textNodes: new Map(),
    dom: {},
    previousOverflow: "",
    konvaPromise: null,
    resizeObserver: null,
    hasTitleAtLayout: false,
    historyPushed: false,
    confirmResolve: null,
  };

  function tr(key, vars) {
    try {
      return typeof t === "function" ? t(key, vars) : key;
    } catch (_error) {
      return key;
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
      const map = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      };
      return map[character] || character;
    });
  }

  function notify(message, type) {
    if (typeof showToast === "function") {
      showToast(message, type || "success");
      return;
    }
    setStatus(message, type === "error");
    if (!type) {
      setTimeout(() => setStatus(""), 2800);
    }
  }

  function setStatus(message, isError) {
    const status = state.dom.status;
    if (!status) return;
    status.textContent = message || "";
    status.classList.toggle("is-error", Boolean(isError));
  }

  function getPreset() {
    return FORMATS[state.format] || FORMATS.post;
  }

  function fontByKey(key) {
    return FONT_OPTIONS.find((font) => font.key === key) || FONT_OPTIONS[0];
  }

  function fontFamily(key) {
    return fontByKey(key).family;
  }

  function fontStyle(value) {
    return `${value.bold ? "bold" : "normal"} ${
      value.italic ? "italic" : ""
    }`.trim();
  }

  function textDecoration(value) {
    const parts = [];
    if (value.underline) parts.push("underline");
    if (value.strike) parts.push("line-through");
    return parts.join(" ");
  }

  function isIOS() {
    return (
      /iP(hone|ad|od)/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );
  }

  function ensureKonva() {
    if (window.Konva) return Promise.resolve(window.Konva);
    if (!state.konvaPromise) {
      state.konvaPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "/vendor/konva.min.js";
        script.async = true;
        script.onload = () => {
          if (window.Konva) {
            resolve(window.Konva);
          } else {
            state.konvaPromise = null;
            reject(new Error("Konva non disponibile"));
          }
        };
        script.onerror = () => {
          state.konvaPromise = null;
          reject(new Error("Konva non disponibile"));
        };
        document.head.appendChild(script);
      });
    }
    return state.konvaPromise;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Immagine non caricata"));
      image.src = src;
    });
  }

  function placeholderImage(name) {
    const canvas = document.createElement("canvas");
    canvas.width = 550;
    canvas.height = 850;
    const context = canvas.getContext("2d");
    context.fillStyle = "#e5e7eb";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#cbd5e1";
    context.lineWidth = 10;
    context.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
    context.fillStyle = "#64748b";
    context.font = "700 34px system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    const words = String(name || "Photocard").split(/\s+/);
    const lines = [];
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (context.measureText(candidate).width > canvas.width - 80 && line) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line) lines.push(line);
    const startY = canvas.height / 2 - (lines.length - 1) * 44;
    lines.slice(0, 6).forEach((text, index) => {
      context.fillText(text, canvas.width / 2, startY + index * 44);
    });
    return canvas;
  }

  function dataUrlToBlob(dataUrl) {
    const parts = String(dataUrl).split(",");
    const header = parts[0] || "";
    const payload = parts[1] || "";
    const mime = header.match(/data:([^;]+)/)?.[1] || "image/jpeg";
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return new Blob([bytes], { type: mime });
  }

  function timestamp() {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, "0");
    return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(
      now.getDate(),
    )}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  }

  function buildShell() {
    document.getElementById("tpl-editor")?.remove();

    const overlay = document.createElement("div");
    overlay.id = "tpl-editor";
    overlay.className = "tpl-editor";
    overlay.innerHTML = `
      <header class="tpl-topbar">
        <button type="button" class="tpl-icon-btn" id="tpl-back" aria-label="${escapeHtml(
          tr("template.back"),
        )}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg></button>
        <div class="tpl-topbar-title">
          <strong>${escapeHtml(tr("template.title"))}</strong>
          <span class="tpl-count" id="tpl-count"></span>
        </div>
        <span class="tpl-status" id="tpl-status" role="status"></span>
        <button type="button" class="tpl-btn tpl-btn-primary" id="tpl-download">${escapeHtml(
          tr("template.download"),
        )}</button>
      </header>
      <div class="tpl-body">
        <aside class="tpl-panel">
          <nav class="tpl-tabs" role="tablist">
            <button type="button" class="tpl-tab on" data-tab="layout">${escapeHtml(
              tr("template.tabLayout"),
            )}</button>
            <button type="button" class="tpl-tab" data-tab="text">${escapeHtml(
              tr("template.tabText"),
            )}</button>
            <button type="button" class="tpl-tab" data-tab="deco">${escapeHtml(
              tr("template.tabDeco"),
            )}</button>
          </nav>

          <div class="tpl-pane" data-pane="layout">
            <div class="tpl-section">
              <h3 class="tpl-section-title">${escapeHtml(tr("template.sectionCanvas"))}</h3>

              <div class="tpl-field">
                <label class="tpl-label" for="tpl-format">${escapeHtml(
                  tr("template.format"),
                )}</label>
                <select class="tpl-select" id="tpl-format">
                  <option value="post">${escapeHtml(tr("template.post"))}</option>
                  <option value="story">${escapeHtml(tr("template.story"))}</option>
                </select>
              </div>

              <div class="tpl-field">
                <div class="tpl-label-row">
                  <span class="tpl-label">${escapeHtml(tr("template.cardSize"))}</span>
                  <span class="tpl-value" id="tpl-card-size-value">160px</span>
                </div>
                <input class="tpl-range" type="range" id="tpl-card-size" min="60" max="400" step="10" />
              </div>

              <div class="tpl-field">
                <button type="button" class="tpl-btn tpl-btn-ghost tpl-block" id="tpl-auto-layout">${escapeHtml(
                  tr("template.autoLayout"),
                )}</button>
              </div>
            </div>

            <div class="tpl-section">
              <h3 class="tpl-section-title">${escapeHtml(tr("template.sectionPhotocard"))}</h3>

              <div class="tpl-field">
                <div class="tpl-label-row">
                  <span class="tpl-label">${escapeHtml(tr("template.cardBorder"))}</span>
                  <span class="tpl-value" id="tpl-border-value">0px</span>
                </div>
                <div class="tpl-color-row">
                  <input class="tpl-color" type="color" id="tpl-border-color" />
                  <input class="tpl-input tpl-color-text" type="text" id="tpl-border-color-text" />
                </div>
                <input class="tpl-range" type="range" id="tpl-border-width" min="0" max="24" step="1" />
              </div>
            </div>

            <div class="tpl-section">
              <h3 class="tpl-section-title">${escapeHtml(tr("template.background"))}</h3>

              <div class="tpl-field">
                <span class="tpl-label">${escapeHtml(tr("template.color"))}</span>
                <div class="tpl-color-row">
                  <input class="tpl-color" type="color" id="tpl-bg-color" />
                  <input class="tpl-input tpl-color-text" type="text" id="tpl-bg-color-text" value="#f8fafc" />
                </div>
              </div>

              <div class="tpl-field">
                <span class="tpl-label">${escapeHtml(tr("template.backgroundImage"))}</span>
                <div class="tpl-preset-grid" id="tpl-presets"></div>
                <div class="tpl-actions">
                  <button type="button" class="tpl-btn tpl-btn-ghost" id="tpl-bg-upload">${escapeHtml(
                    tr("template.uploadBg"),
                  )}</button>
                  <button type="button" class="tpl-btn tpl-btn-ghost" id="tpl-bg-remove">${escapeHtml(
                    tr("template.removeBg"),
                  )}</button>
                </div>
                <input type="file" id="tpl-bg-file" accept="image/*" hidden />
              </div>

              <div class="tpl-field" id="tpl-bg-fit-field" hidden>
                <span class="tpl-label">${escapeHtml(tr("template.fit"))}</span>
                <div class="tpl-segment" id="tpl-bg-fit">
                  <button type="button" data-fit="contain">${escapeHtml(tr("template.contain"))}</button>
                  <button type="button" data-fit="cover">${escapeHtml(tr("template.cover"))}</button>
                </div>
              </div>

              <div class="tpl-field" id="tpl-bg-opacity-field">
                <div class="tpl-label-row">
                  <span class="tpl-label">${escapeHtml(tr("template.opacity"))}</span>
                  <span class="tpl-value" id="tpl-bg-opacity-value">100%</span>
                </div>
                <input class="tpl-range" type="range" id="tpl-bg-opacity" min="0" max="100" step="5" />
              </div>
            </div>

            <div class="tpl-section tpl-selected-field">
              <h3 class="tpl-section-title">${escapeHtml(tr("template.selectedElement"))}</h3>
              <div class="tpl-actions">
                <button type="button" class="tpl-btn tpl-btn-ghost" id="tpl-bring-front" disabled>${escapeHtml(
                  tr("template.bringFront"),
                )}</button>
                <button type="button" class="tpl-btn tpl-btn-ghost" id="tpl-send-back" disabled>${escapeHtml(
                  tr("template.sendBack"),
                )}</button>
                <button type="button" class="tpl-btn tpl-btn-danger" id="tpl-delete-card" disabled>${escapeHtml(
                  tr("template.deleteCard"),
                )}</button>
              </div>
            </div>

            <div class="tpl-section">
              <h3 class="tpl-section-title">${escapeHtml(tr("template.watermark"))}</h3>
              <label class="tpl-check-row tpl-check-row--plain">
                <input type="checkbox" id="tpl-watermark" checked />
                <span>
                  <strong>Made with K-Claims ♡</strong>
                  <small>${escapeHtml(tr("template.watermarkHint"))}</small>
                </span>
              </label>
            </div>
          </div>

          <div class="tpl-pane" data-pane="text" hidden>
            <div class="tpl-section">
              <h3 class="tpl-section-title">${escapeHtml(tr("template.textContent"))}</h3>
              <div class="tpl-field">
                <label class="tpl-label" for="tpl-title-text">${escapeHtml(tr("template.titleText"))}</label>
                <input class="tpl-input" type="text" id="tpl-title-text" autocomplete="off" />
              </div>
              <div class="tpl-field">
                <label class="tpl-label" for="tpl-subtitle-text">${escapeHtml(tr("template.subtitleText"))}</label>
                <input class="tpl-input" type="text" id="tpl-subtitle-text" autocomplete="off" />
              </div>
            </div>

            <div class="tpl-section">
              <div class="tpl-section-head">
                <h3 class="tpl-section-title">${escapeHtml(tr("template.textStyle"))}</h3>
                <div class="tpl-segment tpl-target-select" id="tpl-text-target">
                  <button type="button" data-text-target="title" class="on">${escapeHtml(
                    tr("template.titleText"),
                  )}</button>
                  <button type="button" data-text-target="subtitle">${escapeHtml(
                    tr("template.subtitleText"),
                  )}</button>
                </div>
              </div>
              <div class="tpl-row">
                <label class="tpl-inline">${escapeHtml(tr("template.color"))}
                  <input class="tpl-color" type="color" id="tpl-text-color" />
                </label>
                <select class="tpl-select tpl-select-grow" id="tpl-text-font" aria-label="${escapeHtml(
                  tr("template.font"),
                )}"></select>
                <input class="tpl-input tpl-number" type="number" id="tpl-text-size" min="8" max="240" step="1" aria-label="${escapeHtml(
                  tr("template.size"),
                )}" />
              </div>
              <div class="tpl-style-group" data-style="text-active">
                <button type="button" class="tpl-style-btn" data-key="bold">B</button>
                <button type="button" class="tpl-style-btn" data-key="italic">I</button>
                <button type="button" class="tpl-style-btn" data-key="underline">U</button>
                <button type="button" class="tpl-style-btn" data-key="strike">S</button>
              </div>
              <div class="tpl-field">
                <span class="tpl-label">${escapeHtml(tr("template.textBackground"))}</span>
                <div class="tpl-segment tpl-text-bg" data-text-bg="active">
                  <button type="button" data-bg="none">${escapeHtml(tr("template.textBgNone"))}</button>
                  <button type="button" data-bg="dark">${escapeHtml(tr("template.textBgDark"))}</button>
                  <button type="button" data-bg="light">${escapeHtml(tr("template.textBgLight"))}</button>
                </div>
              </div>
            </div>

            <div class="tpl-section">
              <div class="tpl-section-head">
                <h3 class="tpl-section-title">${escapeHtml(tr("template.freeText"))}</h3>
                <button type="button" class="tpl-btn tpl-btn-ghost tpl-btn-sm" id="tpl-add-text">+ ${escapeHtml(
                  tr("template.addText"),
                )}</button>
              </div>
              <p class="tpl-hint" id="tpl-text-hint">${escapeHtml(
                tr("template.freeTextHint"),
              )}</p>
              <div class="tpl-free-text-editor" id="tpl-text-editor" hidden>
                <textarea class="tpl-input tpl-textarea" id="tpl-free-text" rows="2"></textarea>
                <div class="tpl-row">
                  <label class="tpl-inline">${escapeHtml(tr("template.color"))}
                    <input class="tpl-color" type="color" id="tpl-free-color" />
                  </label>
                  <select class="tpl-select tpl-select-grow" id="tpl-free-font" aria-label="${escapeHtml(
                    tr("template.font"),
                  )}"></select>
                  <input class="tpl-input tpl-number" type="number" id="tpl-free-size" min="8" max="240" step="1" aria-label="${escapeHtml(
                    tr("template.size"),
                  )}" />
                </div>
                <div class="tpl-style-group" data-style="free">
                  <button type="button" class="tpl-style-btn" data-key="bold">B</button>
                  <button type="button" class="tpl-style-btn" data-key="italic">I</button>
                  <button type="button" class="tpl-style-btn" data-key="underline">U</button>
                  <button type="button" class="tpl-style-btn" data-key="strike">S</button>
                </div>
                <div class="tpl-field">
                  <span class="tpl-label">${escapeHtml(tr("template.textBackground"))}</span>
                  <div class="tpl-segment tpl-text-bg" data-text-bg="free">
                    <button type="button" data-bg="none">${escapeHtml(tr("template.textBgNone"))}</button>
                    <button type="button" data-bg="dark">${escapeHtml(tr("template.textBgDark"))}</button>
                    <button type="button" data-bg="light">${escapeHtml(tr("template.textBgLight"))}</button>
                  </div>
                </div>
              </div>
            </div>

            <div class="tpl-pane-actions" id="tpl-text-actions" hidden>
              <button type="button" class="tpl-btn tpl-btn-danger" id="tpl-delete-text" disabled>${escapeHtml(
                tr("template.deleteText"),
              )}</button>
            </div>
          </div>

          <div class="tpl-pane" data-pane="deco" hidden>
            <p class="tpl-hint tpl-pane-hint">${escapeHtml(tr("template.stickerHint"))}</p>

            <div class="tpl-field" id="tpl-sticker-color-field" hidden>
              <span class="tpl-label">${escapeHtml(tr("template.stickerColor"))}</span>
              <div class="tpl-color-row">
                <input class="tpl-color" type="color" id="tpl-sticker-color" />
                <input class="tpl-input tpl-color-text" type="text" id="tpl-sticker-color-text" />
              </div>
              <p class="tpl-hint">${escapeHtml(tr("template.stickerColorHint"))}</p>
            </div>

            <div class="tpl-sticker-picker" id="tpl-sticker-picker">
              <div class="tpl-emoji-cats" id="tpl-emoji-cats"></div>
              <div class="tpl-emoji-grid" id="tpl-emoji-grid"></div>
            </div>

            <div class="tpl-pane-actions">
              <button type="button" class="tpl-btn tpl-btn-danger" id="tpl-delete-emoji" disabled>${escapeHtml(
                tr("template.deleteSticker"),
              )}</button>
            </div>
          </div>
        </aside>

        <div class="tpl-stage-wrap" id="tpl-stage-wrap">
          <div class="tpl-loading" id="tpl-loading">${escapeHtml(tr("template.loading"))}</div>
          <div class="tpl-stage" id="tpl-stage"></div>
        </div>
      </div>

      <div class="tpl-preview" id="tpl-preview" hidden>
        <div class="tpl-preview-card">
          <img id="tpl-preview-img" alt="" />
          <p class="tpl-hint">${escapeHtml(tr("template.previewHint"))}</p>
          <div class="tpl-actions">
            <button type="button" class="tpl-btn tpl-btn-primary" id="tpl-preview-save">${escapeHtml(
              tr("template.download"),
            )}</button>
            <button type="button" class="tpl-btn tpl-btn-ghost" id="tpl-preview-close">${escapeHtml(
              tr("template.close"),
            )}</button>
          </div>
        </div>
      </div>

      <div class="tpl-confirm" id="tpl-confirm" hidden>
        <div class="tpl-confirm-card" role="dialog" aria-modal="true" aria-labelledby="tpl-confirm-title">
          <h3 id="tpl-confirm-title">${escapeHtml(tr("template.discardTitle"))}</h3>
          <p>${escapeHtml(tr("template.discard"))}</p>
          <div class="tpl-actions">
            <button type="button" class="tpl-btn tpl-btn-ghost" id="tpl-confirm-cancel">${escapeHtml(
              tr("template.discardCancel"),
            )}</button>
            <button type="button" class="tpl-btn tpl-btn-danger" id="tpl-confirm-discard">${escapeHtml(
              tr("template.discardOk"),
            )}</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const $ = (selector) => overlay.querySelector(selector);
    state.dom = {
      overlay,
      back: $("#tpl-back"),
      download: $("#tpl-download"),
      status: $("#tpl-status"),
      count: $("#tpl-count"),
      tabs: Array.from(overlay.querySelectorAll(".tpl-tab")),
      panes: Array.from(overlay.querySelectorAll(".tpl-pane")),
      stageWrap: $("#tpl-stage-wrap"),
      stageContainer: $("#tpl-stage"),
      loading: $("#tpl-loading"),
      format: $("#tpl-format"),
      cardSize: $("#tpl-card-size"),
      cardSizeValue: $("#tpl-card-size-value"),
      borderWidth: $("#tpl-border-width"),
      borderValue: $("#tpl-border-value"),
      borderColor: $("#tpl-border-color"),
      borderColorText: $("#tpl-border-color-text"),
      watermark: $("#tpl-watermark"),
      bgColor: $("#tpl-bg-color"),
      bgColorText: $("#tpl-bg-color-text"),
      presets: $("#tpl-presets"),
      bgUpload: $("#tpl-bg-upload"),
      bgRemove: $("#tpl-bg-remove"),
      bgFile: $("#tpl-bg-file"),
      bgFit: $("#tpl-bg-fit"),
      bgFitField: $("#tpl-bg-fit-field"),
      bgOpacity: $("#tpl-bg-opacity"),
      bgOpacityValue: $("#tpl-bg-opacity-value"),
      bgOpacityField: $("#tpl-bg-opacity-field"),
      autoLayout: $("#tpl-auto-layout"),
      bringFront: $("#tpl-bring-front"),
      sendBack: $("#tpl-send-back"),
      deleteCard: $("#tpl-delete-card"),
      titleText: $("#tpl-title-text"),
      subtitleText: $("#tpl-subtitle-text"),
      textColor: $("#tpl-text-color"),
      textFont: $("#tpl-text-font"),
      textSize: $("#tpl-text-size"),
      textTargetButtons: Array.from(
        overlay.querySelectorAll("#tpl-text-target [data-text-target]"),
      ),
      addText: $("#tpl-add-text"),
      textHint: $("#tpl-text-hint"),
      textEditor: $("#tpl-text-editor"),
      freeText: $("#tpl-free-text"),
      freeColor: $("#tpl-free-color"),
      freeFont: $("#tpl-free-font"),
      freeSize: $("#tpl-free-size"),
      deleteText: $("#tpl-delete-text"),
      textActions: $("#tpl-text-actions"),
      styleGroups: Array.from(overlay.querySelectorAll(".tpl-style-group")),
      textBgGroups: Array.from(overlay.querySelectorAll(".tpl-text-bg")),
      stickerPicker: $("#tpl-sticker-picker"),
      emojiCats: $("#tpl-emoji-cats"),
      emojiGrid: $("#tpl-emoji-grid"),
      stickerColorField: $("#tpl-sticker-color-field"),
      stickerColor: $("#tpl-sticker-color"),
      stickerColorText: $("#tpl-sticker-color-text"),
      deleteEmoji: $("#tpl-delete-emoji"),
      preview: $("#tpl-preview"),
      previewImg: $("#tpl-preview-img"),
      previewSave: $("#tpl-preview-save"),
      previewClose: $("#tpl-preview-close"),
      confirm: $("#tpl-confirm"),
      confirmCancel: $("#tpl-confirm-cancel"),
      confirmDiscard: $("#tpl-confirm-discard"),
    };
  }

  function renderPresets() {
    const container = state.dom.presets;
    if (!container) return;
    container.innerHTML = BACKGROUNDS.map(
        (background) => `
          <button type="button" class="tpl-bg-preset" data-preset="${escapeHtml(
            background.key,
          )}" title="${escapeHtml(background.label)}">
            <img src="${escapeHtml(background.src)}" alt="${escapeHtml(
              background.label,
            )}" loading="lazy" />
          </button>
        `,
      )
      .join("");
  }

  function renderFontSelects() {
    const options = FONT_OPTIONS.map(
      (font) =>
        `<option value="${escapeHtml(font.key)}" style="font-family:${escapeHtml(
          font.family,
        )}">${escapeHtml(font.label)}</option>`,
    ).join("");
    if (state.dom.textFont) state.dom.textFont.innerHTML = options;
    if (state.dom.freeFont) state.dom.freeFont.innerHTML = options;
  }

  function renderEmojiPicker() {
    if (!state.dom.emojiCats || !state.dom.emojiGrid) return;
    state.dom.emojiCats.innerHTML = EMOJI_GROUPS.map(
      (group) =>
        `<button type="button" class="tpl-emoji-cat ${
          group.key === state.emojiCategory ? "on" : ""
        }" data-category="${escapeHtml(group.key)}">${escapeHtml(
          group.label,
        )}</button>`,
    ).join("");

    const group =
      EMOJI_GROUPS.find((item) => item.key === state.emojiCategory) ||
      EMOJI_GROUPS[0];
    state.dom.emojiGrid.classList.toggle("is-kaomoji", group.key === "kaomoji");
    state.dom.emojiGrid.innerHTML = group.emojis
      .map(
        (emoji) =>
          `<button type="button" class="tpl-emoji-btn" data-emoji="${escapeHtml(
            emoji,
          )}">${escapeHtml(emoji)}</button>`,
      )
      .join("");
  }

  function bindControls() {
    const dom = state.dom;

    dom.back.addEventListener("click", requestClose);
    dom.download.addEventListener("click", () => {
      void exportJpeg();
    });

    for (const tab of dom.tabs) {
      tab.addEventListener("click", () => activateTab(tab.dataset.tab));
    }

    dom.format.addEventListener("change", () => {
      setFormat(dom.format.value);
    });

    dom.cardSize.addEventListener("input", () => {
      const value = Number(dom.cardSize.value);
      state.cardSize = Math.max(60, Math.min(value, computeMaxCardSize()));
      applyAutoLayout();
      updateCardSizeLabel();
      markDirty();
    });

    dom.borderWidth.addEventListener("input", () => {
      state.border.width = clampNumber(dom.borderWidth.value, 0, 24, 0);
      dom.borderValue.textContent = `${state.border.width}px`;
      updateCardBorders();
      markDirty();
    });

    dom.borderColor.addEventListener("input", () => {
      state.border.color = dom.borderColor.value;
      dom.borderColorText.value = state.border.color;
      updateCardBorders();
      markDirty();
    });

    dom.borderColorText.addEventListener("change", () => {
      const value = String(dom.borderColorText.value || "").trim();
      if (/^#[0-9a-fA-F]{6}$/.test(value)) {
        state.border.color = value;
        updateCardBorders();
        syncBorderControls();
        markDirty();
      } else {
        dom.borderColorText.value = state.border.color;
      }
    });

    dom.watermark.addEventListener("change", () => {
      state.watermarkEnabled = Boolean(dom.watermark.checked);
      updateWatermark();
      markDirty();
    });

    dom.bgColor.addEventListener("input", () => {
      state.background.color = dom.bgColor.value;
      state.background.presetKey = null;
      updateBackground();
      syncBackgroundControls();
      markDirty();
    });

    dom.bgColorText.addEventListener("change", () => {
      const value = String(dom.bgColorText.value || "").trim();
      if (/^#[0-9a-fA-F]{6}$/.test(value)) {
        state.background.color = value;
        updateBackground();
        syncBackgroundControls();
        markDirty();
      } else {
        dom.bgColorText.value = state.background.color;
      }
    });

    dom.presets.addEventListener("click", (event) => {
      const button = event.target.closest(".tpl-bg-preset");
      if (!button) return;
      const preset = BACKGROUNDS.find((item) => item.key === button.dataset.preset);
      if (!preset) return;
      void setBackgroundImage(preset.src, preset.key);
    });

    dom.bgUpload.addEventListener("click", () => dom.bgFile.click());
    dom.bgFile.addEventListener("change", () => {
      const file = dom.bgFile.files?.[0];
      if (!file) return;
      void setCustomBackground(file);
      dom.bgFile.value = "";
    });

    dom.bgRemove.addEventListener("click", () => {
      state.background.imageEl = null;
      state.background.presetKey = null;
      updateBackground();
      syncBackgroundControls();
      markDirty();
    });

    dom.bgOpacity.addEventListener("input", () => {
      state.background.opacity = Number(dom.bgOpacity.value) || 0;
      dom.bgOpacityValue.textContent = `${state.background.opacity}%`;
      updateBackground();
      markDirty();
    });

    dom.bgFit.addEventListener("click", (event) => {
      const button = event.target.closest("[data-fit]");
      if (!button) return;
      state.background.fit = button.dataset.fit === "cover" ? "cover" : "contain";
      updateBackground();
      syncBackgroundControls();
      markDirty();
    });

    dom.autoLayout.addEventListener("click", () => {
      applyAutoLayout();
      syncUI();
      markDirty();
    });

    dom.bringFront.addEventListener("click", () => moveSelectedCard("front"));
    dom.sendBack.addEventListener("click", () => moveSelectedCard("back"));
    dom.deleteCard.addEventListener("click", deleteSelectedCard);

    dom.titleText.addEventListener("input", () => {
      const hadTitle = Boolean(state.title.text.trim());
      state.title.text = dom.titleText.value;
      const hasTitle = Boolean(state.title.text.trim());
      updateTextNodes();
      if (hadTitle !== hasTitle) {
        updateCardSizeLabel();
      }
      reflowCardsBelowText();
      markDirty();
    });

    dom.subtitleText.addEventListener("input", () => {
      const hadSubtitle = Boolean(state.subtitle.text.trim());
      state.subtitle.text = dom.subtitleText.value;
      const hasSubtitle = Boolean(state.subtitle.text.trim());
      updateTextNodes();
      if (hadSubtitle !== hasSubtitle) updateCardSizeLabel();
      reflowCardsBelowText();
      markDirty();
    });

    dom.titleText.addEventListener("focus", () =>
      setTextStyleTarget("title"),
    );
    dom.subtitleText.addEventListener("focus", () =>
      setTextStyleTarget("subtitle"),
    );

    for (const button of dom.textTargetButtons) {
      button.addEventListener("click", () =>
        setTextStyleTarget(button.dataset.textTarget),
      );
    }

    dom.textColor.addEventListener("input", () => {
      activeTextTarget().color = dom.textColor.value;
      updateTextNodes();
      markDirty();
    });

    dom.textFont.addEventListener("change", () => {
      activeTextTarget().font = dom.textFont.value;
      updateTextNodes();
      updateCardSizeLabel();
      reflowCardsBelowText();
      markDirty();
    });

    dom.textSize.addEventListener("change", () => {
      const target = activeTextTarget();
      target.size = clampNumber(dom.textSize.value, 8, 240, target.size);
      dom.textSize.value = String(target.size);
      updateTextNodes();
      updateCardSizeLabel();
      reflowCardsBelowText();
      markDirty();
    });

    for (const group of dom.styleGroups) {
      group.addEventListener("click", (event) => {
        const button = event.target.closest(".tpl-style-btn");
        if (!button) return;
        const target = styleTarget(group.dataset.style);
        if (!target) return;
        const key = button.dataset.key;
        target[key] = !target[key];
        button.classList.toggle("on", Boolean(target[key]));
        if (group.dataset.style === "free") {
          updateFreeTextNode(target);
          markDirty();
        } else {
          updateTextNodes();
          updateCardSizeLabel();
          reflowCardsBelowText();
          markDirty();
        }
      });
    }

    for (const group of dom.textBgGroups) {
      group.addEventListener("click", (event) => {
        const button = event.target.closest("[data-bg]");
        if (!button) return;
        const scope = group.dataset.textBg;
        const value = ["none", "dark", "light"].includes(button.dataset.bg)
          ? button.dataset.bg
          : "none";
        if (scope === "free") {
          const item = selectedText();
          if (!item) return;
          item.bg = value;
          ensureReadableTextColor(item, value);
          updateFreeTextNode(item);
        } else if (scope === "active") {
          const target = activeTextTarget();
          target.bg = value;
          ensureReadableTextColor(target, value);
          updateTextNodes();
        } else {
          return;
        }
        syncTextControls();
        syncFreeTextControls();
        markDirty();
      });
    }

    dom.addText.addEventListener("click", addText);
    dom.freeText.addEventListener("input", () => {
      const item = selectedText();
      if (!item) return;
      item.text = dom.freeText.value;
      updateFreeTextNode(item);
      markDirty();
    });
    dom.freeColor.addEventListener("input", () => {
      const item = selectedText();
      if (!item) return;
      item.color = dom.freeColor.value;
      updateFreeTextNode(item);
      markDirty();
    });
    dom.freeFont.addEventListener("change", () => {
      const item = selectedText();
      if (!item) return;
      item.font = dom.freeFont.value;
      updateFreeTextNode(item);
      markDirty();
    });
    dom.freeSize.addEventListener("change", () => {
      const item = selectedText();
      if (!item) return;
      item.fontSize = clampNumber(dom.freeSize.value, 8, 240, 48);
      dom.freeSize.value = String(item.fontSize);
      updateFreeTextNode(item);
      markDirty();
    });
    dom.deleteText.addEventListener("click", deleteSelectedText);

    dom.stickerColor.addEventListener("input", () => {
      const value = dom.stickerColor.value;
      state.stickerColor = value;
      const item = findEmoji(state.selectedEmojiId);
      if (item) {
        item.color = value;
        const node = state.emojiNodes.get(item.id);
        if (node) node.fill(value);
        state.uiLayer.batchDraw();
        markDirty();
      }
      syncStickerColorControls();
    });

    dom.stickerColorText.addEventListener("change", () => {
      const value = String(dom.stickerColorText.value || "").trim();
      if (!/^#[0-9a-fA-F]{6}$/.test(value)) {
        syncStickerColorControls();
        return;
      }
      state.stickerColor = value;
      const item = findEmoji(state.selectedEmojiId);
      if (item) {
        item.color = value;
        const node = state.emojiNodes.get(item.id);
        if (node) node.fill(value);
        state.uiLayer.batchDraw();
        markDirty();
      }
      syncStickerColorControls();
    });

    dom.emojiCats.addEventListener("click", (event) => {
      const button = event.target.closest(".tpl-emoji-cat");
      if (!button) return;
      state.emojiCategory = button.dataset.category || "hearts";
      renderEmojiPicker();
      updateStickerColorVisibility();
    });

    dom.emojiGrid.addEventListener("click", (event) => {
      const button = event.target.closest(".tpl-emoji-btn");
      if (!button) return;
      addEmoji(button.dataset.emoji || "");
    });

    dom.deleteEmoji.addEventListener("click", deleteSelectedEmoji);

    dom.previewClose.addEventListener("click", () => {
      dom.preview.hidden = true;
    });
    dom.previewSave.addEventListener("click", () => {
      if (state.exportBlob && state.exportFilename) {
        void saveJpeg(state.exportBlob, state.exportFilename, state.exportDataUrl, false);
      }
    });

    dom.confirmCancel.addEventListener("click", () => settleConfirm(false));
    dom.confirmDiscard.addEventListener("click", () => settleConfirm(true));
    dom.confirm.addEventListener("click", (event) => {
      if (event.target === dom.confirm) settleConfirm(false);
    });
  }

  function activateTab(name) {
    if (!state.dom.tabs) return;
    for (const tab of state.dom.tabs) {
      tab.classList.toggle("on", tab.dataset.tab === name);
    }
    for (const pane of state.dom.panes) {
      pane.hidden = pane.dataset.pane !== name;
    }
  }

  function activeTextTarget() {
    return state.textStyleTarget === "subtitle"
      ? state.subtitle
      : state.title;
  }

  function setTextStyleTarget(target) {
    state.textStyleTarget = target === "subtitle" ? "subtitle" : "title";
    syncTextControls();
  }

  function styleTarget(scope) {
    if (scope === "text-active") return activeTextTarget();
    if (scope === "title") return state.title;
    if (scope === "subtitle") return state.subtitle;
    if (scope === "free") return selectedText();
    return null;
  }

  function clampNumber(value, min, max, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(min, Math.min(max, number));
  }

  function drawCenterGuides() {
    if (!state.centerGuidesGroup) return;
    state.centerGuidesGroup.destroyChildren();
    const preset = getPreset();
    const stroke = "rgba(177, 255, 8, 0.3)";
    state.centerGuidesGroup.add(
      new Konva.Line({
        points: [preset.width / 2, 0, preset.width / 2, preset.height],
        stroke,
        strokeWidth: 1.5,
        dash: [10, 10],
        listening: false,
      }),
      new Konva.Line({
        points: [0, preset.height / 2, preset.width, preset.height / 2],
        stroke,
        strokeWidth: 1.5,
        dash: [10, 10],
        listening: false,
      }),
    );
    state.uiLayer.batchDraw();
  }

  function createWatermarkGroup(preset) {
    const group = new Konva.Group({
      listening: false,
      visible: state.watermarkEnabled,
    });
    if (!state.watermarkEnabled) return group;

    const fontSize = Math.max(16, Math.round(preset.width * 0.018));
    const margin = Math.round(preset.width * 0.022);
    const text = new Konva.Text({
      text: "Made with K-Claims ♡",
      fontSize,
      fontFamily:
        "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
      fontStyle: "bold",
      fill: "rgba(255,255,255,0.84)",
      listening: false,
    });
    const textWidth =
      typeof text.getTextWidth === "function"
        ? text.getTextWidth()
        : text.measureSize(text.text()).width;
    const padX = Math.round(fontSize * 0.55);
    const padY = Math.round(fontSize * 0.3);
    const pillWidth = textWidth + padX * 2;
    const pillHeight = fontSize + padY * 2;
    const x = preset.width - margin - pillWidth;
    const y = preset.height - margin - pillHeight;

    group.add(
      new Konva.Rect({
        x,
        y,
        width: pillWidth,
        height: pillHeight,
        fill: "rgba(5,9,8,0.46)",
        cornerRadius: pillHeight / 2,
        listening: false,
      }),
      new Konva.Text({
        x: x + padX,
        y: y + (pillHeight - fontSize) / 2,
        text: "Made with K-Claims ♡",
        fontSize,
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
        fontStyle: "bold",
        fill: "rgba(255,255,255,0.84)",
        listening: false,
      }),
    );

    return group;
  }

  function updateWatermark() {
    if (!state.watermarkLayer) return;
    state.watermarkLayer.destroyChildren();
    if (state.watermarkEnabled) {
      state.watermarkLayer.add(createWatermarkGroup(getPreset()));
    }
    state.watermarkLayer.batchDraw();
  }

  function createStage() {
    const preset = getPreset();
    state.stage = new Konva.Stage({
      container: state.dom.stageContainer,
      width: preset.width,
      height: preset.height,
    });

    state.bgLayer = new Konva.Layer();
    state.textLayer = new Konva.Layer();
    state.cardLayer = new Konva.Layer();
    state.uiLayer = new Konva.Layer();
    state.watermarkLayer = new Konva.Layer({ listening: false });
    state.stage.add(
      state.bgLayer,
      state.textLayer,
      state.cardLayer,
      state.uiLayer,
      state.watermarkLayer,
    );

    state.bgRect = new Konva.Rect({
      x: 0,
      y: 0,
      width: preset.width,
      height: preset.height,
      fill: state.background.color,
    });
    state.bgImageNode = new Konva.Image({
      x: 0,
      y: 0,
      width: preset.width,
      height: preset.height,
      opacity: state.background.opacity / 100,
      visible: false,
      listening: false,
    });
    state.bgLayer.add(state.bgRect, state.bgImageNode);

    state.titleBgNode = new Konva.Rect({
      id: "tpl-title-bg",
      listening: false,
      cornerRadius: 14,
      visible: false,
    });
    state.subtitleBgNode = new Konva.Rect({
      id: "tpl-subtitle-bg",
      listening: false,
      cornerRadius: 14,
      visible: false,
    });
    state.titleNode = new Konva.Text({
      id: "tpl-title",
      x: 0,
      y: 0,
      width: preset.width,
      align: "center",
      listening: false,
    });
    state.subtitleNode = new Konva.Text({
      id: "tpl-subtitle",
      x: 0,
      y: 0,
      width: preset.width,
      align: "center",
      listening: false,
    });
    state.textLayer.add(
      state.titleBgNode,
      state.subtitleBgNode,
      state.titleNode,
      state.subtitleNode,
    );

    state.centerGuidesGroup = new Konva.Group({ listening: false });
    state.uiLayer.add(state.centerGuidesGroup);
    state.guidesGroup = new Konva.Group({ listening: false });
    state.uiLayer.add(state.guidesGroup);

    state.cardTransformer = new Konva.Transformer({
      rotateEnabled: true,
      enabledAnchors: ["top-left", "top-right", "bottom-left", "bottom-right"],
      boundBoxFunc: (oldBox, newBox) => {
        if (Math.abs(newBox.width) < 20 || Math.abs(newBox.height) < 20) {
          return oldBox;
        }
        return newBox;
      },
    });
    state.cardLayer.add(state.cardTransformer);

    state.textTransformer = new Konva.Transformer({
      rotateEnabled: true,
      enabledAnchors: ["top-left", "top-right", "bottom-left", "bottom-right"],
      keepRatio: true,
    });
    state.uiLayer.add(state.textTransformer);

    state.emojiTransformer = new Konva.Transformer({
      rotateEnabled: true,
      enabledAnchors: ["top-left", "top-right", "bottom-left", "bottom-right"],
      keepRatio: true,
    });
    state.uiLayer.add(state.emojiTransformer);

    drawCenterGuides();
    updateWatermark();

    state.stage.on("mousedown touchstart", (event) => {
      if (event.target === state.stage) clearSelection();
    });
    state.bgRect.on("mousedown touchstart", () => clearSelection());

    fitStage();
    updateBackground();
    updateTextNodes();
    updateTransformers();
  }

  function fitStage() {
    if (!state.stage || !state.dom.stageWrap) return;
    const rect = state.dom.stageWrap.getBoundingClientRect();
    const preset = getPreset();
    const availableWidth = Math.max(160, rect.width - 28);
    const availableHeight = Math.max(160, rect.height - 28);
    const scale = Math.min(
      availableWidth / preset.width,
      availableHeight / preset.height,
      1,
    );
    state.stage.width(Math.max(1, Math.round(preset.width * scale)));
    state.stage.height(Math.max(1, Math.round(preset.height * scale)));
    state.stage.scaleX(scale);
    state.stage.scaleY(scale);
    state.stage.batchDraw();
  }

  function backgroundDrawRect(image, preset) {
    const canvasRatio = preset.width / preset.height;
    const imageRatio = image.naturalWidth / image.naturalHeight;
    let width = preset.width;
    let height = preset.height;

    if (state.background.fit === "cover") {
      if (imageRatio > canvasRatio) {
        height = preset.height;
        width = height * imageRatio;
      } else {
        width = preset.width;
        height = width / imageRatio;
      }
    } else if (imageRatio > canvasRatio) {
      width = preset.width;
      height = width / imageRatio;
    } else {
      height = preset.height;
      width = height * imageRatio;
    }

    return {
      x: (preset.width - width) / 2,
      y: (preset.height - height) / 2,
      width,
      height,
    };
  }

  function updateBackground() {
    if (!state.bgRect || !state.bgImageNode) return;
    const preset = getPreset();
    state.bgRect.setAttrs({
      width: preset.width,
      height: preset.height,
      fill: state.background.color,
    });

    const image = state.background.imageEl;
    if (!image) {
      state.bgImageNode.visible(false);
    } else {
      state.bgImageNode.setAttrs({
        image,
        ...backgroundDrawRect(image, preset),
        opacity: state.background.opacity / 100,
        visible: true,
      });
    }
    state.bgLayer.batchDraw();
  }

  function colorLuminance(color) {
    const match = /^#([0-9a-f]{6})$/i.exec(String(color || "").trim());
    if (!match) return null;
    const value = match[1];
    const channels = [0, 2, 4].map(
      (offset) => parseInt(value.slice(offset, offset + 2), 16) / 255,
    );
    const linear = channels.map((channel) =>
      channel <= 0.04045
        ? channel / 12.92
        : Math.pow((channel + 0.055) / 1.055, 2.4),
    );
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }

  function ensureReadableTextColor(target, bg) {
    if (!target || bg === "none") return;
    const luminance = colorLuminance(target.color);
    if (luminance === null) return;
    if (bg === "dark" && luminance < 0.5) {
      target.color = "#f8fafc";
    } else if (bg === "light" && luminance >= 0.5) {
      target.color = "#0f172a";
    }
  }

  function textBackgroundFill(bg) {
    if (bg === "dark") return "rgba(5, 9, 8, 0.66)";
    if (bg === "light") return "rgba(255, 255, 255, 0.82)";
    return null;
  }

  function textBackgroundPadding(fontSize) {
    return {
      padX: Math.max(8, Math.round(fontSize * 0.5)),
      padY: Math.max(3, Math.round(fontSize * 0.12)),
    };
  }

  function subtitleGap() {
    const titlePad =
      state.title.bg === "none"
        ? 0
        : textBackgroundPadding(state.title.size).padY;
    const subtitlePad =
      state.subtitle.bg === "none"
        ? 0
        : textBackgroundPadding(state.subtitle.size).padY;
    if (!titlePad && !subtitlePad) return 12;
    return Math.max(16, 12 + titlePad + subtitlePad);
  }

  function subtitleYForNode(titleNode, titleY) {
    const titleHeight = titleNode
      ? Math.max(titleNode.height(), state.title.size)
      : state.title.size;
    return titleY + titleHeight + subtitleGap();
  }

  function measuredTextWidth(node) {
    if (typeof node.getTextWidth === "function") return node.getTextWidth();
    return node.measureSize(node.text()).width;
  }

  function centeredTextBgAttrs(value, textNode, preset) {
    const fill = textBackgroundFill(value.bg);
    if (!fill || !value.text.trim()) return null;
    const { padX, padY } = textBackgroundPadding(value.size);
    const textWidth = measuredTextWidth(textNode);
    const textHeight = textNode.height();
    const width = textWidth + padX * 2;
    const height = textHeight + padY * 2;
    return {
      x: (preset.width - textWidth) / 2 - padX,
      y: textNode.y() - padY,
      width,
      height,
      fill,
      cornerRadius: Math.min(18, height / 2),
      visible: true,
    };
  }

  function freeTextBgAttrs(value, textNode) {
    const fill = textBackgroundFill(value.bg);
    if (!fill || !value.text.trim()) return null;
    const { padX, padY } = textBackgroundPadding(value.fontSize);
    const width = measuredTextWidth(textNode) + padX * 2;
    const height = textNode.height() + padY * 2;
    return {
      x: -padX,
      y: -padY,
      width,
      height,
      fill,
      cornerRadius: Math.min(18, height / 2),
      visible: true,
    };
  }

  function applyTextBgNode(bgNode, value, textNode, preset, centered) {
    if (!bgNode || !textNode) return;
    const attrs = centered
      ? centeredTextBgAttrs(value, textNode, preset)
      : freeTextBgAttrs(value, textNode);
    if (!attrs) {
      bgNode.visible(false);
      return;
    }
    bgNode.setAttrs(attrs);
    bgNode.listening(false);
  }

  function updateTextNodes() {
    if (!state.titleNode || !state.subtitleNode) return;
    const preset = getPreset();
    const titleY = state.format === "story" ? 200 : 64;

    state.titleNode.setAttrs({
      text: state.title.text,
      x: TEXT_SIDE_PADDING,
      y: titleY,
      width: preset.width - TEXT_SIDE_PADDING * 2,
      align: "center",
      fill: state.title.color,
      fontSize: state.title.size,
      fontFamily: fontFamily(state.title.font),
      fontStyle: fontStyle(state.title),
      textDecoration: textDecoration(state.title),
      visible: Boolean(state.title.text.trim()),
    });

    state.subtitleNode.setAttrs({
      text: state.subtitle.text,
      x: TEXT_SIDE_PADDING,
      y: subtitleYForNode(state.titleNode, titleY),
      width: preset.width - TEXT_SIDE_PADDING * 2,
      align: "center",
      fill: state.subtitle.color,
      fontSize: state.subtitle.size,
      fontFamily: fontFamily(state.subtitle.font),
      fontStyle: fontStyle(state.subtitle),
      textDecoration: textDecoration(state.subtitle),
      visible: Boolean(state.subtitle.text.trim()),
    });

    applyTextBgNode(
      state.titleBgNode,
      state.title,
      state.titleNode,
      preset,
      true,
    );
    applyTextBgNode(
      state.subtitleBgNode,
      state.subtitle,
      state.subtitleNode,
      preset,
      true,
    );

    state.textLayer.batchDraw();
  }

  function ensureCardNode(card) {
    let node = state.cardNodes.get(card.id);
    if (!node) {
      node = new Konva.Image({
        id: `tpl-card-${card.id}`,
        image: card.image || EMPTY_IMAGE,
        x: card.x,
        y: card.y,
        width: card.width,
        height: card.height,
        rotation: card.rotation,
        cornerRadius: card.borderRadius ?? 14,
        stroke: state.border.color,
        strokeWidth: state.border.width,
        draggable: true,
      });
      node.on("mousedown touchstart", (event) => {
        event.cancelBubble = true;
        selectCard(card.id);
      });
      node.on("dragstart", () => selectCard(card.id));
      node.on("dragmove", () => handleCardDrag(card.id));
      node.on("dragend", () => handleCardDragEnd(card.id));
      node.on("transformend", () => handleCardTransformEnd(card.id));
      state.cardLayer.add(node);
      state.cardNodes.set(card.id, node);
    } else {
      node.setAttrs({
        image: card.image || EMPTY_IMAGE,
        x: card.x,
        y: card.y,
        width: card.width,
        height: card.height,
        rotation: card.rotation,
        cornerRadius: card.borderRadius ?? 14,
        stroke: state.border.color,
        strokeWidth: state.border.width,
      });
    }
    return node;
  }

  function updateCardBorders() {
    if (!state.cardLayer) return;
    for (const node of state.cardNodes.values()) {
      node.setAttrs({
        stroke: state.border.color,
        strokeWidth: state.border.width,
      });
    }
    state.cardLayer.batchDraw();
  }

  function syncCardNodes() {
    if (!state.cardLayer) return;
    const ids = new Set(state.cards.map((card) => card.id));
    for (const [id, node] of state.cardNodes) {
      if (!ids.has(id)) {
        node.destroy();
        state.cardNodes.delete(id);
      }
    }
    for (const card of state.cards) ensureCardNode(card);
    state.cardTransformer.moveToTop();
    state.cardLayer.batchDraw();
  }

  function selectedText() {
    return state.selectedTextId
      ? state.texts.find((item) => item.id === state.selectedTextId) || null
      : null;
  }

  function freeTextChildren(group) {
    return {
      textNode: group ? group.findOne(".tpl-free-text-content") : null,
      bgNode: group ? group.findOne(".tpl-free-text-bg") : null,
    };
  }

  function ensureTextNode(item) {
    let group = state.textNodes.get(item.id);
    if (!group) {
      group = new Konva.Group({
        id: item.id,
        x: item.x,
        y: item.y,
        rotation: item.rotation,
        draggable: true,
      });
      const bgNode = new Konva.Rect({
        name: "tpl-free-text-bg",
        listening: false,
        visible: false,
      });
      const textNode = new Konva.Text({
        name: "tpl-free-text-content",
        text: item.text,
        x: 0,
        y: 0,
        fill: item.color,
        fontSize: item.fontSize,
        fontFamily: fontFamily(item.font),
        fontStyle: fontStyle(item),
        textDecoration: textDecoration(item),
      });
      group.add(bgNode, textNode);
      group.on("mousedown touchstart", (event) => {
        event.cancelBubble = true;
        selectText(item.id);
      });
      group.on("dragstart", () => selectText(item.id));
      group.on("dragend", () => {
        const current = state.texts.find((entry) => entry.id === item.id);
        if (!current) return;
        current.x = Math.round(group.x());
        current.y = Math.round(group.y());
        markDirty();
      });
      group.on("transformend", () => handleTextTransformEnd(item.id));
      state.uiLayer.add(group);
      state.textNodes.set(item.id, group);
      bringOverlaysToTop();
    }
    updateFreeTextNode(item);
    return group;
  }

  function updateFreeTextNode(item) {
    const group = state.textNodes.get(item.id);
    if (!group) return;
    const { textNode, bgNode } = freeTextChildren(group);
    if (!textNode) return;
    group.setAttrs({
      x: item.x,
      y: item.y,
      rotation: item.rotation,
    });
    textNode.setAttrs({
      text: item.text,
      fontSize: item.fontSize,
      fill: item.color,
      fontFamily: fontFamily(item.font),
      fontStyle: fontStyle(item),
      textDecoration: textDecoration(item),
    });
    applyTextBgNode(bgNode, item, textNode, null, false);
    state.uiLayer.batchDraw();
  }

  function syncTextNodes() {
    if (!state.uiLayer) return;
    const ids = new Set(state.texts.map((item) => item.id));
    for (const [id, node] of state.textNodes) {
      if (!ids.has(id)) {
        node.destroy();
        state.textNodes.delete(id);
      }
    }
    for (const item of state.texts) ensureTextNode(item);
    bringOverlaysToTop();
    state.uiLayer.batchDraw();
  }

  function addText() {
    const preset = getPreset();
    state.textSeq += 1;
    const item = {
      id: `tpl-text-${state.textSeq}`,
      text: tr("template.freeTextDefault"),
      x: Math.round(preset.width / 2 - 90),
      y: Math.round(preset.height / 2 - 24),
      fontSize: 48,
      rotation: 0,
      color: "#0f172a",
      font: "sans",
      bold: false,
      italic: false,
      underline: false,
      strike: false,
      bg: "none",
    };
    state.texts.push(item);
    ensureTextNode(item);
    activateTab("text");
    selectText(item.id);
    markDirty();
    if (state.dom.freeText) {
      state.dom.freeText.focus();
      state.dom.freeText.select();
    }
  }

  function deleteSelectedText() {
    if (!state.selectedTextId) return;
    const id = state.selectedTextId;
    state.texts = state.texts.filter((item) => item.id !== id);
    state.selectedTextId = null;
    syncTextNodes();
    updateTransformers();
    syncSelectedControls();
    markDirty();
  }

  function handleTextTransformEnd(id) {
    const group = state.textNodes.get(id);
    const item = state.texts.find((entry) => entry.id === id);
    if (!group || !item) return;
    const scale = group.scaleX();
    group.scaleX(1);
    group.scaleY(1);
    item.x = Math.round(group.x());
    item.y = Math.round(group.y());
    item.fontSize = Math.max(8, Math.round(item.fontSize * scale));
    item.rotation = Math.round(group.rotation());
    updateFreeTextNode(item);
    syncFreeTextControls();
    markDirty();
  }

  function ensureEmojiNode(item) {
    let node = state.emojiNodes.get(item.id);
    if (!node) {
      node = new Konva.Text({
        id: item.id,
        text: item.emoji,
        x: item.x,
        y: item.y,
        fontSize: item.fontSize,
        rotation: item.rotation,
        fill: item.color,
        draggable: true,
      });
      node.on("mousedown touchstart", (event) => {
        event.cancelBubble = true;
        selectEmoji(item.id);
      });
      node.on("dragstart", () => {
        selectEmoji(item.id);
        drawGuides([]);
      });
      node.on("dragmove", () => handleEmojiDrag(item.id));
      node.on("dragend", () => {
        const current = findEmoji(item.id);
        if (!current) return;
        current.x = Math.round(node.x());
        current.y = Math.round(node.y());
        drawGuides([]);
        markDirty();
      });
      node.on("transformend", () => handleEmojiTransformEnd(item.id));
      state.uiLayer.add(node);
      state.emojiNodes.set(item.id, node);
      bringOverlaysToTop();
    } else {
      node.setAttrs({
        text: item.emoji,
        x: item.x,
        y: item.y,
        fontSize: item.fontSize,
        rotation: item.rotation,
        fill: item.color,
      });
    }
    return node;
  }

  function syncEmojiNodes() {
    if (!state.uiLayer) return;
    const ids = new Set(state.emojis.map((item) => item.id));
    for (const [id, node] of state.emojiNodes) {
      if (!ids.has(id)) {
        node.destroy();
        state.emojiNodes.delete(id);
      }
    }
    for (const item of state.emojis) ensureEmojiNode(item);
    bringOverlaysToTop();
    state.uiLayer.batchDraw();
  }

  function bringOverlaysToTop() {
    if (!state.uiLayer) return;
    state.guidesGroup?.moveToTop();
    state.textTransformer?.moveToTop();
    state.emojiTransformer?.moveToTop();
  }

  function updateTransformers() {
    if (!state.stage) return;
    const cardNode = state.selectedCardId
      ? state.cardNodes.get(state.selectedCardId)
      : null;
    state.cardTransformer.nodes(cardNode ? [cardNode] : []);
    const emojiNode = state.selectedEmojiId
      ? state.emojiNodes.get(state.selectedEmojiId)
      : null;
    state.emojiTransformer.nodes(emojiNode ? [emojiNode] : []);
    const textNode = state.selectedTextId
      ? state.textNodes.get(state.selectedTextId)
      : null;
    state.textTransformer.nodes(textNode ? [textNode] : []);
    state.cardTransformer.moveToTop();
    bringOverlaysToTop();
    state.cardLayer.batchDraw();
    state.uiLayer.batchDraw();
  }

  function selectCard(id) {
    state.selectedCardId = id;
    state.selectedEmojiId = null;
    state.selectedTextId = null;
    updateTransformers();
    syncSelectedControls();
  }

  function selectEmoji(id) {
    state.selectedEmojiId = id;
    state.selectedCardId = null;
    state.selectedTextId = null;
    updateTransformers();
    syncSelectedControls();
  }

  function selectText(id) {
    state.selectedTextId = id;
    state.selectedCardId = null;
    state.selectedEmojiId = null;
    activateTab("text");
    updateTransformers();
    syncSelectedControls();
  }

  function clearSelection() {
    state.selectedCardId = null;
    state.selectedEmojiId = null;
    state.selectedTextId = null;
    updateTransformers();
    syncSelectedControls();
  }

  function findCard(id) {
    return state.cards.find((card) => card.id === id) || null;
  }

  function findEmoji(id) {
    return state.emojis.find((item) => item.id === id) || null;
  }

  function snapPoints(excludeId) {
    const preset = getPreset();
    const vertical = [0, preset.width / 2, preset.width];
    const horizontal = [0, preset.height / 2, preset.height];
    for (const card of state.cards) {
      if (card.id === excludeId) continue;
      vertical.push(card.x, card.x + card.width / 2, card.x + card.width);
      horizontal.push(card.y, card.y + card.height / 2, card.y + card.height);
    }
    return { vertical, horizontal };
  }

  function nearestRectSnap(position, size, snaps) {
    let best = { delta: Infinity, value: position, guide: null };
    for (const snap of snaps) {
      for (const anchor of [0, size / 2, size]) {
        const value = snap - anchor;
        const delta = Math.abs(value - position);
        if (delta < best.delta) {
          best = { delta, value, guide: snap };
        }
      }
    }
    return best;
  }

  function handleCardDrag(id) {
    const node = state.cardNodes.get(id);
    if (!node) return;
    const points = snapPoints(id);
    const snapX = nearestRectSnap(node.x(), node.width(), points.vertical);
    const snapY = nearestRectSnap(node.y(), node.height(), points.horizontal);
    const guides = [];

    if (snapX.delta <= SNAP_THRESHOLD && snapX.guide !== null) {
      node.x(snapX.value);
      guides.push({ orientation: "v", position: snapX.guide });
    }
    if (snapY.delta <= SNAP_THRESHOLD && snapY.guide !== null) {
      node.y(snapY.value);
      guides.push({ orientation: "h", position: snapY.guide });
    }
    drawGuides(guides);
  }

  function handleCardDragEnd(id) {
    const node = state.cardNodes.get(id);
    const card = findCard(id);
    if (node && card) {
      card.x = Math.round(node.x());
      card.y = Math.round(node.y());
      state.layoutCustomized = true;
    }
    drawGuides([]);
    markDirty();
  }

  function handleCardTransformEnd(id) {
    const node = state.cardNodes.get(id);
    const card = findCard(id);
    if (!node || !card) return;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);
    card.x = Math.round(node.x());
    card.y = Math.round(node.y());
    card.width = Math.max(20, Math.round(node.width() * scaleX));
    card.height = Math.max(20, Math.round(node.height() * scaleY));
    card.rotation = Math.round(node.rotation());
    node.setAttrs({
      width: card.width,
      height: card.height,
      rotation: card.rotation,
    });
    state.layoutCustomized = true;
    drawGuides([]);
    markDirty();
  }

  function handleEmojiDrag(id) {
    const node = state.emojiNodes.get(id);
    if (!node) return;
    const preset = getPreset();
    const centerX = preset.width / 2;
    const centerY = preset.height / 2;
    const targetX = centerX - node.width() / 2;
    const targetY = centerY - node.height() / 2;
    const guides = [];

    if (Math.abs(node.x() - targetX) <= SNAP_THRESHOLD) {
      node.x(targetX);
      guides.push({ orientation: "v", position: centerX });
    }
    if (Math.abs(node.y() - targetY) <= SNAP_THRESHOLD) {
      node.y(targetY);
      guides.push({ orientation: "h", position: centerY });
    }
    drawGuides(guides);
  }

  function handleEmojiTransformEnd(id) {
    const node = state.emojiNodes.get(id);
    const item = findEmoji(id);
    if (!node || !item) return;
    const scale = node.scaleX();
    node.scaleX(1);
    node.scaleY(1);
    item.x = Math.round(node.x());
    item.y = Math.round(node.y());
    item.fontSize = Math.max(12, Math.round(item.fontSize * scale));
    item.rotation = Math.round(node.rotation());
    node.setAttrs({
      fontSize: item.fontSize,
      rotation: item.rotation,
    });
    markDirty();
  }

  function drawGuides(guides) {
    if (!state.guidesGroup) return;
    state.guidesGroup.destroyChildren();
    const preset = getPreset();
    for (const guide of guides) {
      const line =
        guide.orientation === "v"
          ? new Konva.Line({
              points: [guide.position, 0, guide.position, preset.height],
              stroke: "#2196f3",
              strokeWidth: 2,
              dash: [6, 4],
            })
          : new Konva.Line({
              points: [0, guide.position, preset.width, guide.position],
              stroke: "#2196f3",
              strokeWidth: 2,
              dash: [6, 4],
            });
      state.guidesGroup.add(line);
    }
    bringOverlaysToTop();
    state.uiLayer.batchDraw();
  }

  function textBlockBottom() {
    const titleY = state.format === "story" ? 200 : 64;
    let bottom = 0;

    if (state.title.text.trim()) {
      const height = state.titleNode
        ? Math.max(state.titleNode.height(), state.title.size)
        : state.title.size;
      bottom = Math.max(bottom, titleY + height);
    }

    if (state.subtitle.text.trim()) {
      const y = state.subtitleNode
        ? state.subtitleNode.y()
        : subtitleYForNode(state.titleNode, titleY);
      const height = state.subtitleNode
        ? Math.max(state.subtitleNode.height(), state.subtitle.size)
        : state.subtitle.size;
      bottom = Math.max(bottom, y + height);
    }

    return bottom;
  }

  function textAreaTop() {
    const hasText = Boolean(
      state.title.text.trim() || state.subtitle.text.trim(),
    );
    if (!hasText) return state.format === "story" ? 200 : 56;
    return textBlockBottom() + TEXT_GAP;
  }

  function reflowCardsBelowText() {
    if (!state.cards.length) return;
    const hasText = Boolean(
      state.title.text.trim() || state.subtitle.text.trim(),
    );
    if (!hasText) return;

    updateTextNodes();
    const preset = getPreset();
    const top = textAreaTop();
    const bottomLimit = preset.height - SIDE_PADDING;
    const availableHeight = bottomLimit - top;
    if (availableHeight <= 0) return;

    let minY = Infinity;
    let maxY = -Infinity;
    for (const card of state.cards) {
      minY = Math.min(minY, card.y);
      maxY = Math.max(maxY, card.y + card.height);
    }
    if (!Number.isFinite(minY) || !Number.isFinite(maxY)) return;

    const blockHeight = maxY - minY;
    const targetCenter = (top + bottomLimit) / 2;
    let delta = targetCenter - (minY + maxY) / 2;

    if (blockHeight <= availableHeight) {
      delta = Math.max(top - minY, Math.min(delta, bottomLimit - maxY));
    } else {
      delta = top - minY;
    }

    if (Math.abs(delta) < 0.5) return;
    for (const card of state.cards) {
      card.y = Math.round(card.y + delta);
      const node = state.cardNodes.get(card.id);
      if (node) node.y(card.y);
    }
    state.cardLayer.batchDraw();
    markDirty();
  }

  function computeMaxCardSize() {
    const count = state.cards.length;
    if (count <= 1) return 400;
    const preset = getPreset();
    const top = textAreaTop();
    const availableWidth = preset.width - SIDE_PADDING * 2;
    const availableHeight = preset.height - top - SIDE_PADDING;
    let best = 60;
    for (let columns = 1; columns <= Math.min(12, count); columns += 1) {
      const rows = Math.ceil(count / columns);
      const maxWidth = (availableWidth - GAP * (columns - 1)) / columns;
      const maxHeight = (availableHeight - GAP * (rows - 1)) / (rows * PHOTOCARD_ASPECT);
      const fit = Math.floor(Math.min(maxWidth, maxHeight));
      if (fit > best) best = fit;
    }
    return Math.max(60, Math.min(400, best));
  }

  function applyAutoLayout() {
    const preset = getPreset();
    const count = state.cards.length;
    if (!count) {
      syncCardNodes();
      return;
    }

    updateTextNodes();
    const maxSize = computeMaxCardSize();
    if (state.cardSize > maxSize) state.cardSize = maxSize;
    const cardWidth = Math.max(60, state.cardSize);
    const cardHeight = Math.floor(cardWidth * PHOTOCARD_ASPECT);
    const top = textAreaTop();
    const bottom = SIDE_PADDING;
    const availableWidth = preset.width - SIDE_PADDING * 2;
    const maxColumns = Math.max(
      1,
      Math.min(count, Math.floor((availableWidth + GAP) / (cardWidth + GAP))),
    );
    let columns = maxColumns;
    if (count <= 12 && count % maxColumns !== 0) {
      for (let candidate = maxColumns; candidate >= 2; candidate -= 1) {
        const candidateRows = Math.ceil(count / candidate);
        const candidateHeight =
          candidateRows * cardHeight + (candidateRows - 1) * GAP;
        if (
          count % candidate === 0 &&
          candidate * cardWidth + (candidate - 1) * GAP <= availableWidth &&
          candidateHeight <= preset.height - top - bottom
        ) {
          columns = candidate;
          break;
        }
      }
    }

    const rows = Math.ceil(count / columns);
    const gridHeight = rows * cardHeight + (rows - 1) * GAP;
    const startY = Math.floor(
      top + (preset.height - top - bottom - gridHeight) / 2,
    );

    state.cards.forEach((card, index) => {
      const row = Math.floor(index / columns);
      const column = index % columns;
      const itemsInRow = Math.min(columns, count - row * columns);
      const rowWidth = itemsInRow * cardWidth + (itemsInRow - 1) * GAP;
      const rowStartX = Math.floor((preset.width - rowWidth) / 2);
      card.x = rowStartX + column * (cardWidth + GAP);
      card.y = startY + row * (cardHeight + GAP);
      card.width = cardWidth;
      card.height = cardHeight;
      card.rotation = 0;
      card.borderRadius = 14;
    });

    state.hasTitleAtLayout = Boolean(
      state.title.text.trim() || state.subtitle.text.trim(),
    );
    syncCardNodes();
    updateCardSizeLabel();
    state.layoutCustomized = false;
  }

  function updateCardSizeLabel() {
    if (!state.dom.cardSize || !state.dom.cardSizeValue) return;
    const max = Math.max(computeMaxCardSize(), state.cardSize);
    state.dom.cardSize.max = String(max);
    state.dom.cardSize.value = String(state.cardSize);
    state.dom.cardSizeValue.textContent = `${state.cardSize}px`;
  }

  function syncBackgroundControls() {
    if (!state.dom.bgColor) return;
    state.dom.bgColor.value = state.background.color;
    state.dom.bgColorText.value = state.background.color;
    state.dom.bgOpacity.value = String(state.background.opacity);
    state.dom.bgOpacityValue.textContent = `${state.background.opacity}%`;
    state.dom.bgOpacityField.hidden = !state.background.imageEl;
    state.dom.bgFitField.hidden = !state.background.imageEl;
    state.dom.bgRemove.disabled = !state.background.imageEl;
    for (const button of state.dom.presets.querySelectorAll(".tpl-bg-preset")) {
      button.classList.toggle(
        "on",
        button.dataset.preset === state.background.presetKey,
      );
    }
    if (state.dom.bgFit) {
      for (const button of state.dom.bgFit.querySelectorAll("[data-fit]")) {
        button.classList.toggle("on", button.dataset.fit === state.background.fit);
      }
    }
  }

  function syncBorderControls() {
    if (!state.dom.borderWidth) return;
    state.dom.borderWidth.value = String(state.border.width);
    state.dom.borderValue.textContent = `${state.border.width}px`;
    state.dom.borderColor.value = state.border.color;
    state.dom.borderColorText.value = state.border.color;
  }

  function syncTextBgGroup(scope, value) {
    for (const group of state.dom.textBgGroups || []) {
      if (group.dataset.textBg !== scope) continue;
      for (const button of group.querySelectorAll("[data-bg]")) {
        button.classList.toggle("on", button.dataset.bg === value);
      }
    }
  }

  function syncTextControls() {
    if (!state.dom.titleText) return;
    const target = activeTextTarget();
    if (state.dom.titleText.value !== state.title.text) {
      state.dom.titleText.value = state.title.text;
    }
    if (state.dom.subtitleText.value !== state.subtitle.text) {
      state.dom.subtitleText.value = state.subtitle.text;
    }
    state.dom.textColor.value = target.color;
    state.dom.textFont.value = target.font;
    state.dom.textSize.value = String(target.size);

    for (const button of state.dom.textTargetButtons) {
      button.classList.toggle(
        "on",
        button.dataset.textTarget === state.textStyleTarget,
      );
    }

    for (const group of state.dom.styleGroups) {
      if (group.dataset.style === "free") continue;
      for (const button of group.querySelectorAll(".tpl-style-btn")) {
        button.classList.toggle("on", Boolean(target[button.dataset.key]));
      }
    }
    syncTextBgGroup("active", target.bg || "none");
    syncFreeTextControls();
  }

  function syncFreeTextControls() {
    if (!state.dom.textEditor) return;
    const item = selectedText();
    state.dom.textEditor.hidden = !item;
    state.dom.textHint.hidden = Boolean(item);
    state.dom.deleteText.disabled = !item;
    if (state.dom.textActions) state.dom.textActions.hidden = !item;
    if (!item) syncTextBgGroup("free", "none");
    for (const group of state.dom.styleGroups) {
      if (group.dataset.style !== "free") continue;
      for (const button of group.querySelectorAll(".tpl-style-btn")) {
        button.classList.toggle(
          "on",
          Boolean(item && item[button.dataset.key]),
        );
      }
    }
    if (!item) return;
    state.dom.freeText.value = item.text;
    state.dom.freeColor.value = item.color;
    state.dom.freeFont.value = item.font;
    state.dom.freeSize.value = String(item.fontSize);
    syncTextBgGroup("free", item.bg || "none");
  }

  function isColorableCategory(category) {
    return category === "symbols" || category === "kaomoji";
  }

  function isColorableSticker(item) {
    if (!item) return false;
    if (typeof item.colorable === "boolean") return item.colorable;
    const group = EMOJI_GROUPS.find((entry) =>
      entry.emojis.includes(item.emoji),
    );
    return group
      ? isColorableCategory(group.key)
      : true;
  }

  function updateStickerColorVisibility() {
    if (!state.dom.stickerColorField) return;
    const item = findEmoji(state.selectedEmojiId);
    const show = item
      ? isColorableSticker(item)
      : isColorableCategory(state.emojiCategory);
    state.dom.stickerColorField.hidden = !show;
  }

  function syncStickerColorControls() {
    if (!state.dom.stickerColor) return;
    const item = findEmoji(state.selectedEmojiId);
    const color = item ? item.color : state.stickerColor;
    state.dom.stickerColor.value = color;
    state.dom.stickerColorText.value = color;
  }

  function syncSelectedControls() {
    const hasCard = Boolean(state.selectedCardId);
    const hasEmoji = Boolean(state.selectedEmojiId);
    const hasText = Boolean(state.selectedTextId);
    if (state.dom.bringFront) state.dom.bringFront.disabled = !hasCard;
    if (state.dom.sendBack) state.dom.sendBack.disabled = !hasCard;
    if (state.dom.deleteCard) state.dom.deleteCard.disabled = !hasCard;
    if (state.dom.deleteEmoji) state.dom.deleteEmoji.disabled = !hasEmoji;
    const decoActions = state.dom.deleteEmoji?.closest(".tpl-pane-actions");
    if (decoActions) decoActions.hidden = !hasEmoji;
    if (state.dom.deleteText) state.dom.deleteText.disabled = !hasText;
    syncStickerColorControls();
    updateStickerColorVisibility();
    syncFreeTextControls();
  }

  function syncUI() {
    if (!state.dom.overlay) return;
    state.dom.format.value = state.format;
    state.dom.loading.hidden = state.loaded;
    state.dom.download.disabled = !state.loaded;
    state.dom.count.textContent = tr("template.cards", { n: state.cards.length });
    renderPresets();
    syncBackgroundControls();
    syncBorderControls();
    state.dom.watermark.checked = state.watermarkEnabled;
    syncTextControls();
    syncSelectedControls();
    updateCardSizeLabel();
    renderEmojiPicker();
  }

  function markDirty() {
    state.dirty = true;
  }

  function fitCardsToPreset() {
    const preset = getPreset();
    if (!state.cards.length) {
      syncCardNodes();
      return;
    }
    updateTextNodes();
    const top = textAreaTop();
    const availableWidth = preset.width - SIDE_PADDING * 2;
    const availableHeight = Math.max(1, preset.height - top - SIDE_PADDING);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const card of state.cards) {
      minX = Math.min(minX, card.x);
      minY = Math.min(minY, card.y);
      maxX = Math.max(maxX, card.x + card.width);
      maxY = Math.max(maxY, card.y + card.height);
    }
    const blockWidth = Math.max(1, maxX - minX);
    const blockHeight = Math.max(1, maxY - minY);
    const scale = Math.min(
      1,
      availableWidth / blockWidth,
      availableHeight / blockHeight,
    );
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const targetX = preset.width / 2;
    const targetY = top + availableHeight / 2;
    for (const card of state.cards) {
      card.x = Math.round((card.x - centerX) * scale + targetX);
      card.y = Math.round((card.y - centerY) * scale + targetY);
      card.width = Math.max(20, Math.round(card.width * scale));
      card.height = Math.max(20, Math.round(card.height * scale));
    }
    if (scale < 1) {
      state.cardSize = Math.max(60, Math.round(state.cardSize * scale));
    }
    syncCardNodes();
    updateCardBorders();
    updateCardSizeLabel();
  }

  function setFormat(format) {
    if (!FORMATS[format] || format === state.format) {
      state.dom.format.value = state.format;
      return;
    }
    const preserveLayout = state.layoutCustomized && state.cards.length > 0;
    state.format = format;
    state.cardSize = Math.min(state.cardSize, computeMaxCardSize());
    fitStage();
    drawCenterGuides();
    updateWatermark();
    updateBackground();
    if (preserveLayout) {
      fitCardsToPreset();
    } else {
      applyAutoLayout();
    }
    syncUI();
    markDirty();
  }

  async function setBackgroundImage(src, presetKey) {
    const token = ++state.bgToken;
    try {
      const image = await loadImage(src);
      if (!state.open || token !== state.bgToken) return;
      state.background.imageEl = image;
      state.background.presetKey = presetKey || null;
      updateBackground();
      syncBackgroundControls();
      markDirty();
    } catch (_error) {
      notify(tr("template.errorLoad"), "error");
    }
  }

  async function setCustomBackground(file) {
    const token = ++state.bgToken;
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("File non leggibile"));
        reader.readAsDataURL(file);
      });
      let image = await loadImage(dataUrl);
      const maxDimension = 2400;
      if (
        image.naturalWidth > maxDimension ||
        image.naturalHeight > maxDimension
      ) {
        const scale = Math.min(
          maxDimension / image.naturalWidth,
          maxDimension / image.naturalHeight,
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.naturalWidth * scale);
        canvas.height = Math.round(image.naturalHeight * scale);
        canvas
          .getContext("2d")
          .drawImage(image, 0, 0, canvas.width, canvas.height);
        image = await loadImage(canvas.toDataURL("image/jpeg", 0.92));
      }
      if (!state.open || token !== state.bgToken) return;
      state.background.imageEl = image;
      state.background.presetKey = null;
      updateBackground();
      syncBackgroundControls();
      markDirty();
    } catch (_error) {
      notify(tr("template.errorLoad"), "error");
    }
  }

  function addEmoji(emoji) {
    const value = String(emoji || "").trim();
    if (!value) return;
    const preset = getPreset();
    state.emojiSeq += 1;
    const item = {
      id: `tpl-emoji-${state.emojiSeq}`,
      emoji: value,
      x: Math.round(preset.width / 2 - 32),
      y: Math.round(preset.height / 2 - 32),
      fontSize: value.length > 3 ? 38 : 72,
      rotation: 0,
      color: state.stickerColor,
      colorable: isColorableCategory(state.emojiCategory),
    };
    state.emojis.push(item);
    ensureEmojiNode(item);
    selectEmoji(item.id);
    markDirty();
    syncSelectedControls();
  }

  function deleteSelectedEmoji() {
    if (!state.selectedEmojiId) return;
    const id = state.selectedEmojiId;
    state.emojis = state.emojis.filter((item) => item.id !== id);
    state.selectedEmojiId = null;
    syncEmojiNodes();
    updateTransformers();
    syncSelectedControls();
    markDirty();
  }

  function deleteSelectedCard() {
    if (!state.selectedCardId) return;
    const id = state.selectedCardId;
    state.cards = state.cards.filter((card) => card.id !== id);
    state.selectedCardId = null;
    state.layoutCustomized = true;
    syncCardNodes();
    updateTransformers();
    updateCardSizeLabel();
    state.dom.count.textContent = tr("template.cards", { n: state.cards.length });
    syncSelectedControls();
    notify(tr("template.cardRemoved"));
    markDirty();
  }

  function moveSelectedCard(direction) {
    if (!state.selectedCardId) return;
    const node = state.cardNodes.get(state.selectedCardId);
    if (!node) return;
    if (direction === "front") node.moveToTop();
    else node.moveToBottom();
    state.cardTransformer.moveToTop();
    markDirty();
  }

  async function loadCardImages() {
    const token = ++state.loadToken;
    const pending = state.cards.filter((card) => !card.image);
    let index = 0;
    let done = 0;
    let errors = 0;

    const worker = async () => {
      while (index < pending.length) {
        if (!state.open || token !== state.loadToken) return;
        const card = pending[index];
        index += 1;
        try {
          card.image = await loadImage(card.src);
        } catch (_error) {
          card.image = placeholderImage(card.name);
          errors += 1;
        }
        done += 1;
        const node = state.cardNodes.get(card.id);
        if (node) node.image(card.image);
        if (done % 4 === 0 || done === pending.length) {
          setStatus(`${tr("template.loading")} ${done}/${pending.length}`);
        }
      }
    };

    await Promise.all(
      Array.from(
        { length: Math.min(6, Math.max(1, pending.length)) },
        () => worker(),
      ),
    );
    if (!state.open || token !== state.loadToken) return;
    state.loaded = true;
    state.dom.loading.hidden = true;
    setStatus("");
    if (errors > 0) notify(tr("template.errorLoad"), "error");
    syncCardNodes();
    applyAutoLayout();
    syncUI();
  }

  function buildTextNode(value, y, width) {
    return new Konva.Text({
      text: value.text.trim(),
      x: 0,
      y,
      width,
      align: "center",
      fill: value.color,
      fontSize: value.size,
      fontFamily: fontFamily(value.font),
      fontStyle: fontStyle(value),
      textDecoration: textDecoration(value),
    });
  }

  function buildExportStage() {
    const preset = getPreset();
    const container = document.createElement("div");
    container.style.cssText =
      "position:fixed;left:-100000px;top:0;width:1px;height:1px;overflow:hidden;";
    document.body.appendChild(container);

    const stage = new Konva.Stage({
      container,
      width: preset.width,
      height: preset.height,
    });
    const bgLayer = new Konva.Layer({ listening: false });
    const textLayer = new Konva.Layer({ listening: false });
    const cardLayer = new Konva.Layer({ listening: false });
    const emojiLayer = new Konva.Layer({ listening: false });
    const watermarkLayer = new Konva.Layer({ listening: false });
    stage.add(bgLayer, textLayer, cardLayer, emojiLayer, watermarkLayer);

    bgLayer.add(
      new Konva.Rect({
        x: 0,
        y: 0,
        width: preset.width,
        height: preset.height,
        fill: state.background.color,
      }),
    );

    const backgroundImage = state.background.imageEl;
    if (backgroundImage) {
      bgLayer.add(
        new Konva.Image({
          image: backgroundImage,
          ...backgroundDrawRect(backgroundImage, preset),
          opacity: state.background.opacity / 100,
        }),
      );
    }

    const titleY = state.format === "story" ? 200 : 64;
    let titleNode = null;
    if (state.title.text.trim()) {
      titleNode = buildTextNode(state.title, titleY, preset.width);
      const bg = centeredTextBgAttrs(state.title, titleNode, preset);
      if (bg) textLayer.add(new Konva.Rect({ ...bg, listening: false }));
      textLayer.add(titleNode);
    }
    if (state.subtitle.text.trim()) {
      const subtitleNode = buildTextNode(
        state.subtitle,
        subtitleYForNode(titleNode, titleY),
        preset.width,
      );
      const bg = centeredTextBgAttrs(state.subtitle, subtitleNode, preset);
      if (bg) textLayer.add(new Konva.Rect({ ...bg, listening: false }));
      textLayer.add(subtitleNode);
    }

    for (const card of state.cards) {
      cardLayer.add(
        new Konva.Image({
          image: card.image || EMPTY_IMAGE,
          x: card.x,
          y: card.y,
          width: card.width,
          height: card.height,
          rotation: card.rotation,
          cornerRadius: card.borderRadius ?? 14,
          stroke: state.border.color,
          strokeWidth: state.border.width,
        }),
      );
    }

    for (const item of state.texts) {
      const group = new Konva.Group({
        x: item.x,
        y: item.y,
        rotation: item.rotation,
      });
      const textNode = new Konva.Text({
        text: item.text,
        x: 0,
        y: 0,
        fontSize: item.fontSize,
        fill: item.color,
        fontFamily: fontFamily(item.font),
        fontStyle: fontStyle(item),
        textDecoration: textDecoration(item),
      });
      const bg = freeTextBgAttrs(item, textNode);
      if (bg) group.add(new Konva.Rect({ ...bg, listening: false }));
      group.add(textNode);
      emojiLayer.add(group);
    }

    for (const item of state.emojis) {
      emojiLayer.add(
        new Konva.Text({
          text: item.emoji,
          x: item.x,
          y: item.y,
          fontSize: item.fontSize,
          rotation: item.rotation,
          fill: item.color,
        }),
      );
    }

    if (state.watermarkEnabled) {
      watermarkLayer.add(createWatermarkGroup(preset));
    }

    stage.draw();
    return { stage, container };
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  async function shareBlob(blob, filename) {
    if (typeof navigator.share !== "function") return false;
    let file;
    try {
      file = new File([blob], filename, { type: "image/jpeg" });
    } catch (_error) {
      return false;
    }
    if (typeof navigator.canShare === "function") {
      try {
        if (!navigator.canShare({ files: [file] })) return false;
      } catch (_error) {
        return false;
      }
    }
    try {
      await navigator.share({ files: [file], title: "K-Claims template" });
      return true;
    } catch (error) {
      if (error && error.name === "AbortError") return true;
      return false;
    }
  }

  function showPreview(dataUrl) {
    if (!state.dom.preview) return;
    state.dom.previewImg.src = dataUrl;
    state.dom.preview.hidden = false;
  }

  async function saveJpeg(blob, filename, dataUrl, allowPreview) {
    if (isIOS()) {
      const shared = await shareBlob(blob, filename);
      if (shared) {
        notify(tr("template.saved"));
        return;
      }
    }

    try {
      downloadBlob(blob, filename);
      notify(tr("template.saved"));
    } catch (_error) {
      notify(tr("template.saveError"), "error");
      return;
    }

    if (allowPreview !== false && isIOS()) {
      showPreview(dataUrl);
    }
  }

  async function exportJpeg() {
    if (!state.loaded) return;
    if (!state.cards.length) {
      notify(tr("template.noCards"), "error");
      return;
    }

    setStatus(tr("template.exporting"));
    try {
      const { stage, container } = buildExportStage();
      const dataUrl = stage.toDataURL({
        mimeType: "image/jpeg",
        quality: 0.92,
        pixelRatio: 2,
      });
      stage.destroy();
      container.remove();

      const blob = dataUrlToBlob(dataUrl);
      const filename = `k-claims-template-${timestamp()}.jpg`;
      state.exportBlob = blob;
      state.exportFilename = filename;
      state.exportDataUrl = dataUrl;
      await saveJpeg(blob, filename, dataUrl, true);
      setStatus("");
    } catch (_error) {
      setStatus("");
      notify(tr("template.saveError"), "error");
    }
  }

  function onKeyDown(event) {
    if (!state.open) return;
    if (event.key === "Escape") {
      if (state.dom.confirm && !state.dom.confirm.hidden) {
        settleConfirm(false);
        return;
      }
      if (!state.dom.preview.hidden) {
        state.dom.preview.hidden = true;
        return;
      }
      const escapeTarget = event.target;
      const escapeTag = escapeTarget?.tagName?.toLowerCase();
      if (
        escapeTag === "input" ||
        escapeTag === "textarea" ||
        escapeTarget?.isContentEditable
      ) {
        escapeTarget.blur();
        return;
      }
      void requestClose();
      return;
    }

    if (state.confirmResolve) return;
    const target = event.target;
    const tag = target?.tagName?.toLowerCase();
    if (tag === "input" || tag === "textarea" || target?.isContentEditable) {
      return;
    }
    if (event.key === "Delete" || event.key === "Backspace") {
      if (state.selectedTextId) {
        event.preventDefault();
        deleteSelectedText();
        return;
      }
      if (state.selectedEmojiId) {
        event.preventDefault();
        deleteSelectedEmoji();
      }
    }
  }

  function onBeforeUnload(event) {
    if (!state.open || !state.dirty) return;
    event.preventDefault();
    event.returnValue = "";
  }

  function askDiscard() {
    if (!state.dirty) return Promise.resolve(true);
    if (state.confirmResolve) return Promise.resolve(false);
    return new Promise((resolve) => {
      state.confirmResolve = resolve;
      state.dom.confirm.hidden = false;
      state.dom.confirmCancel.focus();
    });
  }

  function settleConfirm(result) {
    const resolve = state.confirmResolve;
    state.confirmResolve = null;
    if (state.dom.confirm) state.dom.confirm.hidden = true;
    if (resolve) resolve(Boolean(result));
  }

  async function onPopState() {
    if (!state.open) return;
    state.historyPushed = false;
    if (state.dirty) {
      const confirmed = await askDiscard();
      if (!state.open) return;
      if (!confirmed) {
        state.historyPushed = true;
        try {
          window.history.pushState({ kcTemplate: true }, "", location.href);
        } catch (_error) {
          state.historyPushed = false;
        }
        return;
      }
    }
    closeEditor();
  }

  async function requestClose() {
    if (!state.open) return;
    if (state.dirty) {
      const confirmed = await askDiscard();
      if (!state.open || !confirmed) return;
    }
    state.dirty = false;
    if (state.historyPushed) {
      state.historyPushed = false;
      window.history.back();
      return;
    }
    closeEditor();
  }

  function closeEditor() {
    state.open = false;
    state.loadToken += 1;
    state.bgToken += 1;
    state.dirty = false;
    state.loaded = false;
    state.cards = [];
    state.emojis = [];
    state.texts = [];
    state.selectedCardId = null;
    state.selectedEmojiId = null;
    state.selectedTextId = null;
    if (state.confirmResolve) {
      const resolve = state.confirmResolve;
      state.confirmResolve = null;
      resolve(false);
    }
    state.exportBlob = null;
    state.exportFilename = "";
    state.exportDataUrl = "";

    if (state.resizeObserver) {
      state.resizeObserver.disconnect();
      state.resizeObserver = null;
    }
    if (state.windowResizeHandler) {
      window.removeEventListener("resize", state.windowResizeHandler);
      state.windowResizeHandler = null;
    }
    if (state.stage) {
      state.stage.destroy();
      state.stage = null;
    }
    state.cardNodes.clear();
    state.emojiNodes.clear();
    state.textNodes.clear();
    state.bgLayer = null;
    state.textLayer = null;
    state.cardLayer = null;
    state.uiLayer = null;
    state.watermarkLayer = null;
    state.bgRect = null;
    state.bgImageNode = null;
    state.titleBgNode = null;
    state.subtitleBgNode = null;
    state.titleNode = null;
    state.subtitleNode = null;
    state.guidesGroup = null;
    state.centerGuidesGroup = null;
    state.cardTransformer = null;
    state.emojiTransformer = null;
    state.textTransformer = null;

    document.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("beforeunload", onBeforeUnload);
    window.removeEventListener("popstate", onPopState);
    state.historyPushed = false;
    document.body.style.overflow = state.previousOverflow || "";

    const overlay = document.getElementById("tpl-editor");
    if (overlay) overlay.remove();
    state.dom = {};

    const onClose = state.onClose;
    state.onClose = null;
    if (onClose) {
      try {
        onClose();
      } catch (error) {
        console.error("[template]", error);
      }
    }
  }

  function resetEditorState() {
    state.loaded = false;
    state.format = "post";
    state.cardSize = 160;
    state.background = {
      color: "#f8fafc",
      imageEl: null,
      opacity: 100,
      presetKey: null,
      fit: "contain",
    };
    state.border = {
      color: "#ffffff",
      width: 0,
    };
    state.watermarkEnabled = true;
    state.title = {
      text: "",
      color: "#0f172a",
      font: "sans",
      size: 60,
      bold: true,
      italic: false,
      underline: false,
      strike: false,
      bg: "none",
    };
    state.subtitle = {
      text: "",
      color: "#0f172a",
      font: "sans",
      size: 30,
      bold: false,
      italic: false,
      underline: false,
      strike: false,
      bg: "none",
    };
    state.emojis = [];
    state.emojiCategory = "hearts";
    state.stickerColor = "#0f172a";
    state.texts = [];
    state.textSeq = 0;
    state.textStyleTarget = "title";
    state.selectedCardId = null;
    state.selectedEmojiId = null;
    state.selectedTextId = null;
    state.emojiSeq = 0;
    state.dirty = false;
    state.hasTitleAtLayout = false;
    state.exportBlob = null;
    state.exportFilename = "";
    state.exportDataUrl = "";
    state.cardNodes.clear();
    state.emojiNodes.clear();
    state.textNodes.clear();
  }

  async function open(cards, options = {}) {
    if (!Array.isArray(cards) || cards.length === 0) {
      notify(tr("template.noCards"), "error");
      return;
    }
    if (cards.length > MAX_TEMPLATE_CARDS) {
      notify(tr("collection.tooManyCards", { max: MAX_TEMPLATE_CARDS }), "error");
      return;
    }
    if (state.open) closeEditor();

    resetEditorState();
    state.open = true;
    state.onClose =
      options && typeof options.onClose === "function" ? options.onClose : null;
    state.cards = cards.map((card) => ({
      id: String(card.id),
      name: String(card.name || ""),
      src: String(card.imageUrl || ""),
      image: null,
      x: 0,
      y: 0,
      width: 160,
      height: Math.round(160 * PHOTOCARD_ASPECT),
      rotation: 0,
      borderRadius: 14,
    }));

    state.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    buildShell();
    renderFontSelects();
    renderEmojiPicker();
    bindControls();
    syncUI();

    try {
      await ensureKonva();
    } catch (_error) {
      if (state.dom.loading) state.dom.loading.hidden = true;
      setStatus(tr("template.errorLoad"), true);
      notify(tr("template.errorLoad"), "error");
      return;
    }
    if (!state.open) return;

    createStage();
    if (typeof ResizeObserver === "function") {
      state.resizeObserver = new ResizeObserver(() => fitStage());
      state.resizeObserver.observe(state.dom.stageWrap);
    } else {
      state.windowResizeHandler = () => fitStage();
      window.addEventListener("resize", state.windowResizeHandler);
    }

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("popstate", onPopState);
    try {
      window.history.pushState({ kcTemplate: true }, "", location.href);
      state.historyPushed = true;
    } catch (_error) {
      state.historyPushed = false;
    }

    applyAutoLayout();
    await loadCardImages();
  }

  window.KTemplate = {
    open: (cards, options) =>
      open(cards, options).catch((error) => {
        console.error("[template]", error);
        notify(tr("template.errorLoad"), "error");
      }),
  };
})();
