Class(function UnsupportedRedirect() {
  Inherit(this, Component);
  var _this = this,
    _tests = [];
  ((this.BOTS = [
    "google",
    "apis-google",
    "mediapartners-google",
    "adsbot-google",
    "googlebot",
    "feedfetcher-google",
    "google-read-aloud",
    "storebot-google",
    "bingbot",
    "facebot",
    "facebookexternalhit",
    "slurp",
    "duckduckbot",
    "baiduspider",
    "yandexbot",
    "sogou",
    "exabot",
  ]),
    (this.chrome = 55),
    (this.firefox = 51),
    (this.safari = 8),
    (this.ie = 13),
    (this.requiresWebGL = !0),
    (this.url = "./fallback"),
    (this.test = function () {
      _this.unsupported() &&
        (function redirect() {
          window.location = _this.url;
        })();
    }),
    (this.unsupported = function () {
      return (
        !_this.BOTS.find((bot) => Device.detect(bot)) &&
        (!!_tests.find((test) => test()) ||
          !(!_this.requiresWebGL || (Device.graphics.webgl && !GPU.BLOCKLIST)) ||
          ("chrome" === Device.system.browser && Device.system.browserVersion < _this.chrome) ||
          ("firefox" === Device.system.browser && Device.system.browserVersion < _this.firefox) ||
          ("safari" === Device.system.browser && Device.system.browserVersion < _this.safari) ||
          ("ie" === Device.system.browser && Device.system.browserVersion < _this.ie) ||
          !!Utils.query("unsupported"))
      );
    }),
    (this.custom = function (...tests) {
      _tests.push(...tests);
    }));
}, "static"),
