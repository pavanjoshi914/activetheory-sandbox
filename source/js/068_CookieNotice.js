Class(function CookieNotice() {
  Inherit(this, Model);
  const _this = this,
    DEBUG = Utils.query("debug"),
    EEA_COUNTRIES = [
      "AT",
      "BE",
      "BG",
      "HR",
      "CY",
      "CZ",
      "DK",
      "EE",
      "FI",
      "FR",
      "DE",
      "GR",
      "HU",
      "IE",
      "IT",
      "LV",
      "LT",
      "LU",
      "MT",
      "NL",
      "PL",
      "PT",
      "RO",
      "SK",
      "SI",
      "ES",
      "SE",
      "IS",
      "LI",
      "NO",
      "GB",
    ];
  let _isInEEA, _allowCookies;
  (!(async function () {
    await Hydra.ready();
    if (Storage.get("cookies_accepted"))
      return (
        DEBUG && console.log("[CookieNotice] cookies were previously accepted"),
        (_allowCookies = !0),
        (_this.dataReady = !0)
      );
    if (Storage.get("cookies_declined"))
      return (
        DEBUG && console.log("[CookieNotice] cookies were previously declined"),
        (_allowCookies = !1),
        (_this.dataReady = !0)
      );
    const geo = await get("https://us-central1-at-services.cloudfunctions.net/geo");
    ((_isInEEA = EEA_COUNTRIES.includes(geo.location?.countryCode)),
      DEBUG &&
        console.log("[CookieNotice] geo lookup, country detected: ", geo.location?.countryCode),
      DEBUG && console.log("[CookieNotice] in user in EEA or UK? ", _isInEEA),
      _isInEEA &&
        (window.gtag &&
          gtag("consent", "update", { analytics_storage: "denied", ads_storage: "denied" }),
        DEBUG && console.log("[CookieNotice] gtag consent set to denied"),
        (_this.dataReady = !0),
        _this.flag("ready", !0)));
  })(),
    (_this.displayNotice = function () {
      return (
        _this.dataReady ||
          console.warn(
            "CookieNotice not ready. wait for `await CookieNotice.ready()` before calling.",
          ),
        !!Utils.query("cookies") || (!1 !== _allowCookies && !0 !== _allowCookies && !!_isInEEA)
      );
    }),
    (_this.accept = function () {
      (window.gtag &&
        gtag("consent", "update", { analytics_storage: "granted", ads_storage: "granted" }),
        DEBUG && console.log("[CookieNotice] gtag consent set to granted"),
        Storage.set("cookies_allow", !0));
    }),
    (_this.decline = function () {
      (window.gtag &&
        gtag("consent", "update", { analytics_storage: "denied", ads_storage: "denied" }),
        DEBUG && console.log("[CookieNotice] gtag consent set to denied"),
        Storage.set("cookies_declined", !0));
    }),
    (_this.clear = function () {
      (DEBUG && console.log("[CookieNotice] cookie settings cleared"),
        Storage.set("cookies_allow", null),
        Storage.set("cookies_declined", null));
    }),
    (_this.ready = function () {
      return _this.wait(_this, "ready");
    }));
}, "Static"),
