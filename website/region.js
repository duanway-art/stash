// The browser's region is a hint. Keep the App Store destination independent of site language.
window.nonoorRegion = (() => {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (zone === "Asia/Shanghai" || zone === "Asia/Urumqi") return "cn";
    const locale = new Intl.Locale(navigator.language);
    const region = locale.region || locale.maximize().region;
    if (region && /^[A-Z]{2}$/.test(region)) return region.toLowerCase();
  } catch (_) {}
  return "us";
})();
window.nonoorStore = id => "https://apps.apple.com/" + window.nonoorRegion + "/app/id" + id;
