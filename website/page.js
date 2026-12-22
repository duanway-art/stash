// Locale landing URLs are stable on direct entry and refresh, even with an older saved preference.
(() => {
  const root = document.documentElement;
  const alternates = new Map(Array.from(document.querySelectorAll('link[hreflang]'), el => [el.hreflang, el.href]));
  const locale = () => ({'zh-CN':'zh-Hans','zh-TW':'zh-Hant','en':alternates.has('en-US')?'en-US':'en'})[root.lang] || root.lang;
  function sync() {
    const target = alternates.get(locale());
    if (!target) return;
    const url = new URL(location.href);
    url.pathname = new URL(target).pathname;
    url.searchParams.delete("lang");
    history.replaceState(null, "", url);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = target;
    const meta = document.querySelector('meta[property="og:url"]');
    if (meta) meta.content = target;
  }
  window.addEventListener("DOMContentLoaded", () => {
    if (new URLSearchParams(location.search).has("lang")) sync();
    new MutationObserver(sync).observe(root, {attributes:true, attributeFilter:["lang"]});
  });
})();
