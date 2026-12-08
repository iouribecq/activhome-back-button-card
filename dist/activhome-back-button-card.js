// Activhome Back Button Card - v0.1.1
// Type: custom:activhome-back-button-card
//
// CHANGELOG v0.1.1:
// - CORRECTIF: éditeur visuel vide avec les versions récentes de Home Assistant.
//   HA peut appeler setConfig() avant d'insérer l'éditeur dans la page : la zone de
//   dessin (shadowRoot) n'existait pas encore, le rendu échouait sans bruit et n'était
//   jamais retenté. La zone de dessin est désormais créée dès la construction.
// - CORRECTIF INSTALLATION: hacs.json enregistré sans BOM (caractère invisible en tête
//   de fichier) ; HACS refusait la mise à jour (« missing the hacs.json file »).
//
// Objectif : une carte dédiée au bouton "Retour" (sous-vues incluses)
// + option "flottante" (position fixe) + styles/presets Activhome identiques aux autres cartes
//
// YAML (exemple):
// type: custom:activhome-back-button-card
// style: minimal_matte
// theme: ""                 # optionnel
// accent_color: "#FF9800"   # optionnel
// floating: true
// corner: haut_gauche       # haut_gauche | haut_droit | bas_gauche | bas_droit
// offset_x: 16
// offset_y: 16
// z_index: 999
// show_label: false
// label: "Retour"
// icon: mdi:arrow-left
// compact: false
// confirm: false
// confirm_text: "Revenir en arrière ?"
// fallback_path: "/dashboard-maison/accueil"   # optionnel si pas d’historique

(() => {
  const VERSION = "v20260110-02";

  const DEFAULTS = {
    // Styles
    style: "minimal_matte",
    theme: "",
    accent_color: "",

    // Floating
    floating: true,
    corner: "haut_gauche",
    offset_x: 16,
    offset_y: 16,
    z_index: 999,

    // Button
    icon: "mdi:arrow-left",
    label: "Retour",
    show_label: false,
    compact: false,

    // UX
    confirm: false,
    confirm_text: "Revenir en arrière ?",
    fallback_path: "",
    tooltip: "Retour",
  };

  function fireEvent(node, type, detail = {}, options = {}) {
    const event = new CustomEvent(type, {
      bubbles: options.bubbles ?? true,
      composed: options.composed ?? true,
      cancelable: options.cancelable ?? false,
      detail,
    });
    node.dispatchEvent(event);
    return event;
  }

  function safeNum(v, fallback) {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  // Reprend EXACTEMENT la logique des autres cartes (même noms de presets)
  function stylePresetCss(styleName) {
    const s = (styleName || "transparent").toLowerCase();
    switch (s) {
      case "activhome":
        return `
          ha-card {
            background-color: rgba(0,0,0,0.40);
            border: 1px solid rgba(255,255,255,0.15);
            border-radius: 16px;
            box-shadow: none;
          }`;
      case "glass":
        return `
          ha-card{
            background: rgba(255,255,255,0.10);
            border-radius: 16px;
            box-shadow: none;
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
          }`;
      case "dark_glass":
        return `
          ha-card{
            border-radius: 16px;
            background: rgba(15, 15, 15, 0.55);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            border: 1px solid rgba(255, 255, 255, 0.12);
          }`;
      case "minimal_matte":
        return `
          ha-card{
            border-radius: 0px;

            /* Fallback (si color-mix indispo) */
            background: rgba(15, 15, 15, 0.55);

            /* Fond basé sur l'accent, transparence EXACTE = 0.55 */
            background: color-mix(in srgb, var(--ah-accent-color, rgb(15,15,15)) 55%, transparent);

            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.45);
            padding: 2px 4px !important;
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            border: none;
          }`;
      case "solid":
        return `
          ha-card{
            background: var(--card-background-color, rgba(0,0,0,0.2));
            border-radius: 16px;
            box-shadow: none;
          }`;
      case "neon_pulse":
        return `
          ha-card {
            border-radius: 16px;
            background: rgba(10, 10, 10, 0.45);
            border: 1px solid rgba(255, 0, 180, 0.4);
            box-shadow:
              0 0 12px rgba(255, 0, 180, 0.5),
              0 0 24px rgba(255, 0, 180, 0.3),
              0 8px 20px rgba(0, 0, 0, 0.4);
            animation: ah_neon_pulse 12s linear infinite;
            transition: box-shadow 0.4s ease, border-color 0.4s ease, background 0.4s ease;
            will-change: box-shadow, border-color;
          }
          @keyframes ah_neon_pulse {
            0% { border-color: rgba(255, 0, 180, 0.5); box-shadow: 0 0 12px rgba(255, 0, 180, 0.6), 0 0 24px rgba(255, 0, 180, 0.35), 0 8px 20px rgba(0, 0, 0, 0.4); }
            25% { border-color: rgba(0, 180, 255, 0.5); box-shadow: 0 0 12px rgba(0, 180, 255, 0.6), 0 0 24px rgba(0, 180, 255, 0.35), 0 8px 20px rgba(0, 0, 0, 0.4); }
            50% { border-color: rgba(0, 255, 120, 0.5); box-shadow: 0 0 12px rgba(0, 255, 120, 0.6), 0 0 24px rgba(0, 255, 120, 0.35), 0 8px 20px rgba(0, 0, 0, 0.4); }
            75% { border-color: rgba(255, 140, 0, 0.5); box-shadow: 0 0 12px rgba(255, 140, 0, 0.6), 0 0 24px rgba(255, 140, 0, 0.35), 0 8px 20px rgba(0, 0, 0, 0.4); }
            100% { border-color: rgba(255, 0, 180, 0.5); box-shadow: 0 0 12px rgba(255, 0, 180, 0.6), 0 0 24px rgba(255, 0, 180, 0.35), 0 8px 20px rgba(0,  0, 0, 0.4); }
          }`;
      case "neon_glow":
        return `
          ha-card{
            --ah-accent: var(--ah-accent-color, var(--primary-color, #00ffff));
            border-radius: 16px;
            background: rgba(10, 10, 10, 0.45);
            border: 1px solid color-mix(in oklab, var(--ah-accent) 55%, transparent);
            box-shadow: 0 0 10px color-mix(in oklab, var(--ah-accent) 55%, transparent), 0 0 20px color-mix(in oklab, var(--ah-accent) 35%, transparent), 0 8px 20px rgba(0, 0, 0, 0.4);
            transition: box-shadow 0.3s ease;
          }
          ha-card:hover{
            box-shadow: 0 0 14px color-mix(in oklab, var(--ah-accent) 70%, transparent), 0 0 26px color-mix(in oklab, var(--ah-accent) 45%, transparent), 0 10px 24px rgba(0, 0, 0, 0.45);
          }`;
      case "primary_breathe":
        return `
          ha-card{
            --ah-accent: var(--ah-accent-color, var(--primary-color));
            border-radius: 16px;
            background: linear-gradient(120deg, color-mix(in oklab, var(--ah-accent) 20%, rgba(12,12,12,0.55)), rgba(12,12,12,0.55));
            border: 1px solid color-mix(in oklab, var(--ah-accent) 60%, transparent);
            box-shadow: 0 0 10px color-mix(in oklab, var(--ah-accent) 40%, transparent), 0 8px 20px rgba(0, 0, 0, 0.40);
            transition: box-shadow 0.25s ease, border-color 0.25s ease, background 0.25s ease;
            animation: ah_breathe 5.5s ease-in-out infinite;
            will-change: transform, box-shadow;
            transform: translateZ(0);
          }
          @keyframes ah_breathe {
            0% { transform: translateZ(0) scale(1.00); }
            50% { transform: translateZ(0) scale(1.01); }
            100% { transform: translateZ(0) scale(1.00); }
          }`;
      case "primary_tint":
        return `
          ha-card{
            --ah-accent: var(--ah-accent-color, var(--primary-color));
            border-radius: 16px;
            background: linear-gradient(120deg, color-mix(in oklab, var(--ah-accent) 18%, rgba(12,12,12,0.55)), rgba(12,12,12,0.55));
            border: 1px solid color-mix(in oklab, var(--ah-accent) 65%, transparent);
            box-shadow: 0 0 12px color-mix(in oklab, var(--ah-accent) 45%, transparent), 0 8px 20px rgba(0, 0, 0, 0.40);
            transition: box-shadow 0.25s ease, border-color 0.25s ease, background 0.25s ease;
          }
          ha-card:hover{
            box-shadow: 0 0 16px color-mix(in oklab, var(--ah-accent) 60%, transparent), 0 10px 24px rgba(0, 0, 0, 0.42);
            border-color: color-mix(in oklab, var(--ah-accent) 80%, transparent);
          }`;
      case "transparent":
      default:
        return `
          ha-card{
            background: rgba(0,0,0,0);
            border: none;
            box-shadow: none;
          }`;
    }
  }

  // --- Optional Home Assistant theme support (copié de tes cartes) --------
  function _getThemeVars(hass, themeName) {
    const themes = hass?.themes?.themes;
    if (!themes || !themeName) return null;
    const theme = themes[themeName];
    if (!theme) return null;

    if (theme.modes && (theme.modes.light || theme.modes.dark)) {
      const modeKey = hass.themes?.darkMode ? "dark" : "light";
      return theme.modes[modeKey] || theme.modes.light || theme.modes.dark || null;
    }
    return theme;
  }

  function _clearTheme(el, prevVars) {
    if (!el || !prevVars) return;
    Object.keys(prevVars).forEach((k) => {
      const cssVar = k.startsWith("--") ? k : `--${k}`;
      el.style.removeProperty(cssVar);
    });
  }

  function _applyTheme(el, hass, themeName, prevVars) {
    const vars = _getThemeVars(hass, themeName);
    if (!vars) return null;

    _clearTheme(el, prevVars);
    Object.entries(vars).forEach(([key, val]) => {
      const cssVar = key.startsWith("--") ? key : `--${key}`;
      el.style.setProperty(cssVar, String(val));
    });
    return vars;
  }
  // -----------------------------------------------------------------------

  function detectEditMode(hostEl) {
    if (document?.body?.classList?.contains("edit-mode")) return true;
    const haRoot = document.querySelector("body > home-assistant");
    const inEditDashboardMode = hostEl?.parentElement?.closest("hui-card-edit-mode") != null;
    const inEditCardMode = !!haRoot?.shadowRoot
      ?.querySelector("hui-dialog-edit-card")
      ?.shadowRoot?.querySelector("ha-dialog");
    const inPreviewMode = hostEl?.parentElement?.closest(".card > .preview") != null;
    return !!(inEditDashboardMode || inEditCardMode || inPreviewMode);
  }

  class ActivhomeBackButtonCard extends HTMLElement {
    set hass(hass) {
      this._hass = hass;
      this._render();
    }

    setConfig(config) {
      this._config = { ...DEFAULTS, ...(config || {}) };
      this._render();
    }

    getCardSize() { return 1; }

    connectedCallback() {
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      this._render();
    }

    _doBack() {
      const cfg = this._config || DEFAULTS;

      if (cfg.confirm) {
        const ok = window.confirm(cfg.confirm_text || DEFAULTS.confirm_text);
        if (!ok) return;
      }

      try {
        if (window.history && window.history.length > 1) {
          window.history.back();
          return;
        }
      } catch (e) {}

      const path = String(cfg.fallback_path || "").trim();
      if (!path) return;

      // navigate propre HA
      fireEvent(this, "hass-navigate", { path });
    }

    _render() {
      if (!this.shadowRoot || !this._config) return;
      const hass = this._hass;
      const cfg = this._config;

      const editMode = detectEditMode(this);
      const floating = !!cfg.floating && !editMode;

      const themeName = String(cfg.theme || "").trim();
      const presetCss = stylePresetCss(cfg.style);

      const corner = String(cfg.corner || "haut_gauche");
      const ox = clamp(safeNum(cfg.offset_x, 16), 0, 200);
      const oy = clamp(safeNum(cfg.offset_y, 16), 0, 200);
      const z = clamp(safeNum(cfg.z_index, 999), 10, 999999);

      let fixedPosCss = "";
      if (floating) {
        if (corner === "haut_droit") fixedPosCss = `top:${oy}px; right:${ox}px;`;
        else if (corner === "bas_gauche") fixedPosCss = `bottom:${oy}px; left:${ox}px;`;
        else if (corner === "bas_droit") fixedPosCss = `bottom:${oy}px; right:${ox}px;`;
        else fixedPosCss = `top:${oy}px; left:${ox}px;`;
      }

      const compact = !!cfg.compact;

      this.shadowRoot.innerHTML = `
        <style>
          :host{ display:block; }

          .wrap.fixed{
            position: fixed;
            ${fixedPosCss}
            z-index: ${z};
            pointer-events: none;
          }
          .wrap.fixed > ha-card{ pointer-events: auto; }
          .wrap.edit{ position: relative; pointer-events: auto; }

          ha-card{
            padding: 0 !important;
            border: none;
            box-shadow: none;
            color: var(--primary-text-color);
          }
          ${presetCss}

          .root{
            display:flex;
            align-items:center;
            justify-content:center;
          }

          button.btn{
            display:inline-flex;
            align-items:center;
            justify-content:center;
            gap: 10px;

            border: none;
            background: transparent;
            color: var(--primary-text-color);
            cursor: pointer;

            padding: ${compact ? "10px" : "12px"};
            border-radius: 14px;

            -webkit-tap-highlight-color: transparent;
            touch-action: manipulation;
          }

          button.btn:hover{ background: rgba(255,255,255,0.10); }
          button.btn:active{ background: rgba(255,255,255,0.16); }

          ha-icon{
            --mdc-icon-size: ${compact ? "22px" : "26px"};
          }

          .label{
            font-size: 16px;
            line-height: 16px;
            font-weight: 400;
            white-space: nowrap;
            opacity: 0.95;
          }
        </style>

        <div class="wrap ${floating ? "fixed" : "edit"}">
          <ha-card>
            <div class="root">
              <button class="btn" type="button" title="${String(cfg.tooltip || DEFAULTS.tooltip)}">
                <ha-icon icon="${String(cfg.icon || DEFAULTS.icon)}"></ha-icon>
                ${cfg.show_label ? `<div class="label">${String(cfg.label || DEFAULTS.label)}</div>` : ``}
              </button>
            </div>
          </ha-card>
        </div>
      `;

      const btn = this.shadowRoot.querySelector("button.btn");
      if (btn) btn.addEventListener("click", () => this._doBack());

      const cardEl = this.shadowRoot.querySelector("ha-card");
      if (cardEl) {
        if (themeName) {
          this._appliedThemeVars = _applyTheme(cardEl, hass, themeName, this._appliedThemeVars);
        } else if (this._appliedThemeVars) {
          _clearTheme(cardEl, this._appliedThemeVars);
          this._appliedThemeVars = null;
        }

        const acc = String(cfg.accent_color || "").trim();
        if (acc) cardEl.style.setProperty("--ah-accent-color", acc);
        else cardEl.style.removeProperty("--ah-accent-color");
      }
    }

    static getConfigElement() {
      return document.createElement("activhome-back-button-card-editor");
    }

    static getStubConfig() {
      return {
        type: "custom:activhome-back-button-card",
        style: "minimal_matte",
        floating: true,
        corner: "haut_gauche",
        offset_x: 16,
        offset_y: 16,
        z_index: 999,
        icon: "mdi:arrow-left",
        label: "Retour",
        show_label: false,
        compact: false,
        confirm: false,
        confirm_text: "Revenir en arrière ?",
        fallback_path: "",
        theme: "",
        accent_color: "",
      };
    }
  }

  class ActivhomeBackButtonCardEditor extends HTMLElement {
    constructor() {
      super();
      // v0.1.1 : zone de dessin créée tout de suite, quel que soit l'ordre d'appel de HA
      this.attachShadow({ mode: "open" });
    }

    set hass(hass) {
      this._hass = hass;
      if (this._globalFieldsEl) this._buildFields();
    }

    setConfig(config) {
      this._config = { ...DEFAULTS, ...(config || {}) };
      this._ensureRendered();
      this._buildFields();
    }

    connectedCallback() {
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      this._ensureRendered();
      this._buildFields();
    }

    _emit() {
      fireEvent(this, "config-changed", { config: this._normalizeConfig() });
    }

    _normalizeConfig() {
      const c = this._config || {};
      const out = {};
      out.type = "custom:activhome-back-button-card";

      const ordered = [
        "style",
        "theme",
        "accent_color",
        "floating",
        "corner",
        "offset_x",
        "offset_y",
        "z_index",
        "icon",
        "show_label",
        "label",
        "compact",
        "confirm",
        "confirm_text",
        "fallback_path",
        "tooltip",
      ];

      ordered.forEach((k) => {
        if (c[k] === undefined) return;
        // clean empties
        if ((k === "theme" || k === "accent_color" || k === "fallback_path" || k === "tooltip") && String(c[k] || "").trim() === "") return;
        out[k] = c[k];
      });

      return out;
    }

    _ensureRendered() {
      if (this._rendered) return;
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      this._rendered = true;

      this.shadowRoot.innerHTML = `
        <style>
          .wrap{ display:grid; gap: 12px; }
          .box{
            padding: 10px;
            border-radius: 12px;
            border: 1px solid rgba(255,255,255,0.10);
            background: rgba(0,0,0,0.02);
          }
          .fields{ display:grid; gap: 10px; }
          .field{ display:grid; gap: 4px; min-width:0; }
          .field-label{ font-size: 13px; opacity: .95; }
          .field-help{ font-size: 12px; opacity: .75; line-height: 1.35; }
          ha-selector, ha-textfield{ width:100%; min-width:0; }
          .title{ font-weight: 600; margin-bottom: 6px; }
          .hint{ opacity:.85; font-size: 12px; line-height:1.35; }
        </style>

        <div class="wrap">
          <div class="box">
            <div class="title">Bouton Retour</div>
            <div id="globalFields" class="fields"></div>
            <div class="hint" style="margin-top:10px;">
              <div><b>Retour</b> : revient à l’écran précédent (sous-vues incluses).</div>
              <div><b>Flottant</b> : reste visible même si tu scrolles.</div>
              <div><b>Chemin de secours</b> : utilisé si l’historique ne permet pas de revenir.</div>
            </div>
          </div>
        </div>
      `;

      this._globalFieldsEl = this.shadowRoot.getElementById("globalFields");
    }

    _getThemeOptions() {
      const themeNames = Object.keys(this._hass?.themes?.themes || {}).sort((a, b) => a.localeCompare(b));
      return [{ label: "Aucun", value: "__none__" }].concat(themeNames.map((t) => ({ label: t, value: t })));
    }

    _buildFields() {
      if (!this._globalFieldsEl || !this._config) return;
      const cfg = this._config;
      this._globalFieldsEl.innerHTML = "";

      const defs = [
        {
          key: "style",
          label: "Style visuel",
          selector: {
            select: {
              options: [
                { label: "Transparent", value: "transparent" },
                { label: "Activhome", value: "activhome" },
                { label: "Glass", value: "glass" },
                { label: "Dark glass", value: "dark_glass" },
                { label: "Minimal Matte", value: "minimal_matte" },
                { label: "Solid", value: "solid" },
                { label: "Neon Pulse", value: "neon_pulse" },
                { label: "Neon Glow", value: "neon_glow" },
                { label: "Primary + Breathe", value: "primary_breathe" },
                { label: "Primary Tint", value: "primary_tint" },
              ],
              mode: "dropdown",
            },
          },
          help: "Habillage visuel identique aux autres cartes Activhome.",
          get: () => cfg.style ?? DEFAULTS.style,
          set: (v) => ({ style: v || DEFAULTS.style }),
        },
        {
          key: "theme",
          label: "Thème (optionnel)",
          selector: { select: { options: this._getThemeOptions(), mode: "dropdown" } },
          help: "Applique un thème Home Assistant au composant (variables CSS du thème).",
          get: () => (cfg.theme ? cfg.theme : "__none__"),
          set: (v) => (v === "__none__" || v === "" ? ({ theme: "" }) : ({ theme: v })),
        },
        {
          key: "accent_color",
          label: "Couleur d’accent (optionnel)",
          selector: { text: {} },
          help: "Couleur utilisée par certains styles (ex: Minimal Matte). Ex: #FF9800.",
          get: () => cfg.accent_color ?? "",
          set: (v) => ({ accent_color: (v || "").trim() }),
        },
        {
          key: "icon",
          label: "Icône",
          selector: { icon: {} },
          help: "Icône du bouton.",
          get: () => cfg.icon ?? DEFAULTS.icon,
          set: (v) => ({ icon: v || DEFAULTS.icon }),
        },
        {
          key: "show_label",
          label: "Afficher le texte",
          selector: { boolean: {} },
          help: "Affiche 'Retour' (ou ton texte) à côté de l’icône.",
          get: () => !!cfg.show_label,
          set: (v) => ({ show_label: !!v }),
        },
        {
          key: "label",
          label: "Texte",
          selector: { text: {} },
          help: "Texte affiché si 'Afficher le texte' est activé.",
          get: () => cfg.label ?? DEFAULTS.label,
          set: (v) => ({ label: (v || DEFAULTS.label) }),
        },
        {
          key: "compact",
          label: "Mode compact",
          selector: { boolean: {} },
          help: "Icône légèrement plus petite, padding réduit.",
          get: () => !!cfg.compact,
          set: (v) => ({ compact: !!v }),
        },
        {
          key: "floating",
          label: "Rendre le bouton flottant",
          selector: { boolean: {} },
          help: "Le bouton reste visible même si tu scrolles (utile iPad mural).",
          get: () => !!cfg.floating,
          set: (v) => ({ floating: !!v }),
        },
        {
          key: "corner",
          label: "Position (coin)",
          selector: { select: { mode: "dropdown", options: [
            { label: "Haut gauche", value: "haut_gauche" },
            { label: "Haut droit", value: "haut_droit" },
            { label: "Bas gauche", value: "bas_gauche" },
            { label: "Bas droit", value: "bas_droit" },
          ] } },
          help: "Coin d’ancrage du flottant.",
          get: () => cfg.corner ?? DEFAULTS.corner,
          set: (v) => ({ corner: v || DEFAULTS.corner }),
        },
        {
          key: "offset_x",
          label: "Décalage horizontal (px)",
          selector: { number: { min: 0, max: 200, mode: "box" } },
          help: "Distance au bord gauche/droit.",
          get: () => safeNum(cfg.offset_x, DEFAULTS.offset_x),
          set: (v) => ({ offset_x: clamp(safeNum(v, DEFAULTS.offset_x), 0, 200) }),
        },
        {
          key: "offset_y",
          label: "Décalage vertical (px)",
          selector: { number: { min: 0, max: 200, mode: "box" } },
          help: "Distance au bord haut/bas.",
          get: () => safeNum(cfg.offset_y, DEFAULTS.offset_y),
          set: (v) => ({ offset_y: clamp(safeNum(v, DEFAULTS.offset_y), 0, 200) }),
        },
        {
          key: "z_index",
          label: "Priorité d’affichage (z-index)",
          selector: { number: { min: 10, max: 999999, mode: "box" } },
          help: "Plus c’est haut, plus ça passe au-dessus.",
          get: () => safeNum(cfg.z_index, DEFAULTS.z_index),
          set: (v) => ({ z_index: clamp(safeNum(v, DEFAULTS.z_index), 10, 999999) }),
        },
        {
          key: "confirm",
          label: "Demander confirmation",
          selector: { boolean: {} },
          help: "Affiche une confirmation avant de revenir en arrière.",
          get: () => !!cfg.confirm,
          set: (v) => ({ confirm: !!v }),
        },
        {
          key: "confirm_text",
          label: "Texte de confirmation",
          selector: { text: {} },
          help: "Texte de la boîte de confirmation.",
          get: () => cfg.confirm_text ?? DEFAULTS.confirm_text,
          set: (v) => ({ confirm_text: (v || DEFAULTS.confirm_text) }),
        },
        {
          key: "fallback_path",
          label: "Chemin de secours (optionnel)",
          selector: { text: {} },
          help: "Utilisé si l’historique ne permet pas de revenir.",
          get: () => cfg.fallback_path ?? "",
          set: (v) => ({ fallback_path: (v || "").trim() }),
        },
        {
          key: "tooltip",
          label: "Info-bulle (optionnel)",
          selector: { text: {} },
          help: "Texte au survol (PC) / accessibilité.",
          get: () => cfg.tooltip ?? DEFAULTS.tooltip,
          set: (v) => ({ tooltip: (v || "").trim() }),
        },
      ];

      const updateConfig = (patch) => {
        this._config = { ...this._config, ...patch };
        this._emit();
      };

      defs.forEach((d) => {
        const field = document.createElement("div");
        field.className = "field";

        const label = document.createElement("div");
        label.className = "field-label";
        label.textContent = d.label;
        field.appendChild(label);

        const sel = document.createElement("ha-selector");
        sel.hass = this._hass;
        sel.selector = d.selector;
        sel.value = d.get();
        sel.addEventListener("value-changed", (ev) => {
          updateConfig(d.set(ev.detail?.value));
        });
        field.appendChild(sel);

        if (d.help) {
          const help = document.createElement("div");
          help.className = "field-help";
          help.textContent = d.help;
          field.appendChild(help);
        }

        this._globalFieldsEl.appendChild(field);
      });
    }
  }

  if (!customElements.get("activhome-back-button-card")) {
    customElements.define("activhome-back-button-card", ActivhomeBackButtonCard);
  }
  if (!customElements.get("activhome-back-button-card-editor")) {
    customElements.define("activhome-back-button-card-editor", ActivhomeBackButtonCardEditor);
  }

  window.customCards = window.customCards || [];
  if (!window.customCards.find((c) => c.type === "activhome-back-button-card")) {
    window.customCards.push({
      type: "activhome-back-button-card",
      name: "Activhome — Bouton Retour",
      description: "Bouton Retour (sous-vues) + option flottante + presets Activhome.",
    });
  }
})();
