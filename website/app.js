const STORAGE_KEY = "stash-lang";
const APP_STORE_URL = window.nonoorStore?.("6808518038") || "https://apps.apple.com/us/app/id6808518038";

function detectLang() {
    if (document.documentElement.dataset.locale) return document.documentElement.dataset.locale;
  const params = new URLSearchParams(location.search);
  const fromUrl = params.get("lang");
  if (fromUrl && I18N[fromUrl]) return fromUrl;

  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && I18N[saved]) return saved;

  const tags = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const raw of tags) {
    const tag = String(raw || "").toLowerCase();
    if (tag.startsWith("zh-hant") || tag.startsWith("zh-tw") || tag.startsWith("zh-hk") || tag.startsWith("zh-mo")) {
      return "zh-Hant";
    }
    if (tag.startsWith("zh")) return "zh-Hans";
    if (tag.startsWith("ja")) return "ja";
    if (tag.startsWith("ko")) return "ko";
    if (tag.startsWith("es")) return "es";
    if (tag.startsWith("fr")) return "fr";
    if (tag.startsWith("de")) return "de";
    if (tag.startsWith("pt-pt")) return "en";
    if (tag.startsWith("pt")) return "pt-BR";
    if (tag.startsWith("en")) return "en";
  }
  return "en";
}

const SHOT_LANGS = new Set(["zh-Hans", "zh-Hant", "en", "ja", "ko"]);
function shotFolder(lang) {
  return SHOT_LANGS.has(lang) ? lang : "en";
}

function get(obj, path) {
  return path.split(".").reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
}

function setText(el, value) {
  if (el.hasAttribute("data-i18n-html")) {
    el.innerHTML = value;
  } else {
    el.textContent = value;
  }
}

function renderLangSwitch(lang) {
  const root = document.querySelector(".lang-switch");
  if (!root) return;
  root.innerHTML = LOCALES.map((code) => {
    const label = I18N[lang].lang[code];
    return `<button type="button" data-lang="${code}" aria-pressed="${code === lang}">${label}</button>`;
  }).join("");
  root.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => setLang(btn.dataset.lang, true));
  });
}

function renderCards(selector, items) {
  document.querySelectorAll(selector).forEach((root) => {
    root.innerHTML = items
      .map((item) => `<article class="card"><h3>${item.title}</h3><p>${item.body}</p></article>`)
      .join("");
  });
}

function renderFeatures(pack) {
  const root = document.getElementById("feature-list");
  if (!root) return;
  root.innerHTML = pack.features.items
    .map(
      (item) => `
      <article class="feature">
        <div class="feature-copy">
          <p class="kicker">${item.kicker}</p>
          <h3>${item.title}</h3>
          <p>${item.body}</p>
        </div>
        <figure class="phone">
          <div class="phone-shell">
            <img data-shot="${item.shot}" src="assets/screenshots/${shotFolder(document.documentElement.dataset.lang || "en")}/${item.shot}.jpg" alt="${pack.shots[item.shot]}">
          </div>
        </figure>
      </article>`
    )
    .join("");
}

function applyShots(lang, pack) {
  const folder = shotFolder(lang);
  document.querySelectorAll("img[data-shot]").forEach((img) => {
    const shot = img.dataset.shot;
    img.src = `assets/screenshots/${folder}/${shot}.jpg`;
    img.alt = pack.shots[shot] || "";
  });
}

function applyStoreLinks() {
  document.querySelectorAll("[data-store]").forEach((a) => {
    a.href = APP_STORE_URL;
    a.removeAttribute("aria-disabled");
  });
}

function setLang(lang, persist) {
  const pack = I18N[lang] || I18N.en;
  document.documentElement.lang = pack.htmlLang;
  document.documentElement.dataset.lang = lang;
  document.title = `${pack.brand} · ${pack.hero.kicker}`;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute("content", pack.hero.subtitle.replace(/<br>/g, " "));

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const value = get(pack, el.dataset.i18n);
    if (typeof value === "string") setText(el, value);
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const value = get(pack, el.dataset.i18nHtml);
    if (typeof value === "string") el.innerHTML = value;
  });
  document.querySelectorAll("[data-i18n-list]").forEach((el) => {
    const items = get(pack, el.dataset.i18nList) || [];
    el.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
  });

  renderCards('[data-i18n-cards="points.items"]', pack.points.items);
  renderCards('[data-i18n-cards="why.items"]', pack.why.items);
  renderFeatures(pack);
  applyShots(lang, pack);
  renderLangSwitch(lang);
  applyStoreLinks();

  const legalTitle = {
    privacy: {
      "zh-Hans": "隐私政策",
      "zh-Hant": "隱私權政策",
      en: "Privacy Policy",
      ja: "プライバシーポリシー",
      ko: "개인정보 처리방침",
      es: "Política de privacidad",
      fr: "Politique de confidentialité",
      de: "Datenschutzerklärung",
      "pt-BR": "Política de privacidade",
    },
    terms: {
      "zh-Hans": "用户协议",
      "zh-Hant": "使用者條款",
      en: "Terms of Use",
      ja: "利用規約",
      ko: "이용약관",
      es: "Acuerdo de usuario",
      fr: "Conditions d’utilisation",
      de: "Nutzungsvereinbarung",
      "pt-BR": "Termos de uso",
    },
  };
  const page = document.body.dataset.page;
  if (page && legalTitle[page]) {
    document.title = `${legalTitle[page][lang] || legalTitle[page].en} · ${pack.brand}`;
  }
  document.querySelectorAll("[data-legal]").forEach((el) => {
    el.hidden = el.dataset.legal !== lang;
  });

  if (persist) {
    localStorage.setItem(STORAGE_KEY, lang);
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
  }
}

setLang(detectLang(), false);
