function RNG(seed) {
  ((this.m = 2147483648),
    (this.a = 1103515245),
    (this.c = 12345),
    (this.state = seed || Math.floor(Math.random() * (this.m - 1))));
}
("undefined" == typeof console &&
  ((window.console = {}),
  (console.log =
    console.error =
    console.info =
    console.debug =
    console.warn =
    console.trace =
      function () {})),
  (window.performance = window.performance && window.performance.now ? window.performance : Date),
  (Date.now =
    Date.now ||
    function () {
      return +new Date();
    }),
  window.requestAnimationFrame ||
    (window.requestAnimationFrame =
      window.webkitRequestAnimationFrame ||
      window.mozRequestAnimationFrame ||
      window.oRequestAnimationFrame ||
      window.msRequestAnimationFrame ||
      (function () {
        const start = Date.now();
        return function (callback) {
          window.setTimeout(() => callback(Date.now() - start), 1e3 / 60);
        };
      })()),
  (window.defer = window.requestAnimationFrame),
  (window.clearTimeout = (function () {
    const _clearTimeout = window.clearTimeout;
    return function (ref) {
      return (window.Timer && Timer.__clearTimeout(ref)) || _clearTimeout(ref);
    };
  })()),
  (window.requestIdleCallback = (function () {
    const _requestIdleCallback = window.requestIdleCallback;
    return function (callback, max) {
      return _requestIdleCallback
        ? _requestIdleCallback(callback, max ? { timeout: max } : null)
        : defer(() => {
            callback({ didTimeout: !1 });
          }, 0);
    };
  })()),
  (window.onIdle = window.requestIdleCallback),
  "undefined" == typeof Float32Array && (Float32Array = Array),
  (Math.sign = function (x) {
    return 0 === (x = +x) || isNaN(x) ? Number(x) : x > 0 ? 1 : -1;
  }),
  (Math._round = Math.round),
  (Math.round = function (value, precision = 0) {
    let p = Math.pow(10, precision);
    return Math._round(value * p) / p;
  }),
  (Math._random = Math.random),
  (Math.rand = Math.random =
    function (min = 0, max = 1, precision = 0) {
      return 0 === arguments.length
        ? Math._random()
        : min === max
          ? min
          : 0 == precision
            ? Math.floor(Math._random() * (max + 1 - min) + min)
            : Math.round(min + Math._random() * (max - min), precision);
    }),
  (RNG.prototype.nextFloat = function () {
    return ((this.state = (this.a * this.state + this.c) % this.m), this.state / (this.m - 1));
  }),
  (Math._randomSeed = new RNG(1337)),
  (Math.randomSeed = function (min = 0, max = 1, precision = 0) {
    return 0 === arguments.length
      ? Math._randomSeed.nextFloat()
      : min === max
        ? min
        : 0 == precision
          ? Math.floor(Math._randomSeed.nextFloat() * (max + 1 - min) + min)
          : Math.round(min + Math._randomSeed.nextFloat() * (max - min), precision);
  }),
  (Math.degrees = function (radians) {
    return radians * (180 / Math.PI);
  }),
  (Math.radians = function (degrees) {
    return degrees * (Math.PI / 180);
  }),
  (Math.clamp = function (value, min = 0, max = 1) {
    return Math.min(Math.max(value, Math.min(min, max)), Math.max(min, max));
  }),
  (Math.map = Math.range =
    function (value, oldMin = -1, oldMax = 1, newMin = 0, newMax = 1, isClamp) {
      const newValue = ((value - oldMin) * (newMax - newMin)) / (oldMax - oldMin) + newMin;
      return isClamp
        ? Math.clamp(newValue, Math.min(newMin, newMax), Math.max(newMin, newMax))
        : newValue;
    }),
  (Math.mix = function (a, b, alpha) {
    return a * (1 - alpha) + b * alpha;
  }),
  (Math.step = function (edge, value) {
    return value < edge ? 0 : 1;
  }),
  (Math.smoothStep = function (min, max, value) {
    const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
    return x * x * (3 - 2 * x);
  }),
  (Math.fract = function (value) {
    return value - Math.floor(value);
  }),
  (Math.lerp = function (target, value, alpha, calcHz = !0) {
    return (
      value +
      (target - value) *
        (alpha = calcHz ? Math.framerateNormalizeLerpAlpha(alpha) : Math.clamp(alpha))
    );
  }));
{
  const mainThread = !!window.document;
  Math.framerateNormalizeLerpAlpha = function (t) {
    return (
      (t = Math.clamp(t)),
      mainThread ? 1 - Math.exp(Math.log(1 - t) * Render.FRAME_HZ_MULTIPLIER) : t
    );
  };
}
((Math.mod = function (value, n) {
  return ((value % n) + n) % n;
}),
  Object.defineProperty(Array.prototype, "shuffle", {
    writable: !0,
    value: function () {
      let randomIndex,
        currentIndex = this.length;
      for (; 0 != currentIndex;)
        ((randomIndex = Math.floor(Math.random() * currentIndex)),
          currentIndex--,
          ([this[currentIndex], this[randomIndex]] = [this[randomIndex], this[currentIndex]]));
      return this;
    },
  }),
  (Array.storeRandom = function (arr) {
    arr.randomStore = [];
  }),
  Object.defineProperty(Array.prototype, "random", {
    writable: !0,
    value: function (range) {
      let value = Math.random(0, this.length - 1);
      if ((arguments.length && !this.randomStore && Array.storeRandom(this), !this.randomStore))
        return this[value];
      if ((range > this.length - 1 && (range = this.length), range > 1)) {
        for (; ~this.randomStore.indexOf(value);) (value += 1) > this.length - 1 && (value = 0);
        (this.randomStore.push(value),
          this.randomStore.length >= range && this.randomStore.shift());
      }
      return this[value];
    },
  }),
  Object.defineProperty(Array.prototype, "remove", {
    writable: !0,
    value: function (element) {
      if (!this.indexOf) return;
      const index = this.indexOf(element);
      return ~index ? this.splice(index, 1) : void 0;
    },
  }),
  Object.defineProperty(Array.prototype, "last", {
    writable: !0,
    value: function () {
      return this[this.length - 1];
    },
  }),
  (window.Promise = window.Promise || {}),
  Array.prototype.flat ||
    Object.defineProperty(Array.prototype, "flat", {
      configurable: !0,
      value: function flat() {
        var depth = isNaN(arguments[0]) ? 1 : Number(arguments[0]);
        return depth
          ? Array.prototype.reduce.call(
              this,
              function (acc, cur) {
                return (
                  Array.isArray(cur)
                    ? acc.push.apply(acc, flat.call(cur, depth - 1))
                    : acc.push(cur),
                  acc
                );
              },
              [],
            )
          : Array.prototype.slice.call(this);
      },
      writable: !0,
    }),
  (Promise.create = function () {
    const promise = new Promise((resolve, reject) => {
      ((this.temp_resolve = resolve), (this.temp_reject = reject));
    });
    return (
      (promise.resolve = this.temp_resolve),
      (promise.reject = this.temp_reject),
      delete this.temp_resolve,
      delete this.temp_reject,
      promise
    );
  }),
  (Promise.catchAll = function (array) {
    return Promise.all(
      array.map((promise) =>
        promise && "function" == typeof promise.catch
          ? promise.catch((error) => {
              Promise.reject(error);
            })
          : promise,
      ),
    );
  }),
  (Promise.timeout = function (promise, timeout) {
    Array.isArray(promise) && (promise = Promise.all(promise));
    var timeoutPromise = Promise.create(),
      ref = Timer.create(timeoutPromise.resolve, timeout);
    return Promise.race([promise, timeoutPromise]).finally(function () {
      Timer.__clearTimeout(ref);
    });
  }),
  (function () {
    function notRegExp(it) {
      if (
        (function isRegExp(it) {
          if (!("object" == typeof it ? null !== it : "function" == typeof it)) return !1;
          var match = it["undefined" != typeof Symbol ? Symbol.match : "match"];
          return void 0 !== match
            ? !!match
            : "RegExp" === Object.prototype.toString.call(it).slice(8, -1);
        })(it)
      )
        throw new Error(
          "First argument to String.prototype.includes must not be a regular expression",
        );
      return it;
    }
    Object.defineProperty(String.prototype, "includes", {
      writable: !0,
      value: function (str) {
        if (!Array.isArray(str)) return !!~this.indexOf(notRegExp(str));
        for (let i = str.length - 1; i >= 0; i--) if (~this.indexOf(notRegExp(str[i]))) return !0;
        return !1;
      },
    });
  })(),
  Object.defineProperty(String.prototype, "equals", {
    writable: !0,
    value: function (str) {
      let compare = String(this);
      if (!Array.isArray(str)) return str === compare;
      for (let i = str.length - 1; i >= 0; i--) if (str[i] === compare) return !0;
      return !1;
    },
  }),
  Object.defineProperty(String.prototype, "strpos", {
    writable: !0,
    value: function (str) {
      return (console.warn("strpos deprecated: use .includes()"), this.includes(str));
    },
  }),
  Object.defineProperty(String.prototype, "clip", {
    writable: !0,
    value: function (num, end = "") {
      return this.length > num
        ? this.slice(0, Math.max(0, num - end.length)).trim() + end
        : this.slice();
    },
  }),
  Object.defineProperty(String.prototype, "capitalize", {
    writable: !0,
    value: function () {
      return this.charAt(0).toUpperCase() + this.slice(1);
    },
  }),
  Object.defineProperty(String.prototype, "replaceAll", {
    writable: !0,
    value: function (find, replace) {
      return this.split(find).join(replace);
    },
  }),
  Object.defineProperty(String.prototype, "replaceAt", {
    writable: !0,
    value: function (index, replacement) {
      return this.substr(0, index) + replacement + this.substr(index + replacement.length);
    },
  }),
  (!window.fetch || (!window.AURA && location.protocol.includes("file"))) &&
    (window.fetch = function (url, options) {
      options = options || {};
      const promise = Promise.create(),
        request = new XMLHttpRequest();
      (request.open(options.method || "get", url),
        url.includes(".ktx") && (request.responseType = "arraybuffer"));
      for (let i in options.headers) request.setRequestHeader(i, options.headers[i]);
      function response() {
        let header,
          keys = [],
          all = [],
          headers = {};
        return (
          request.getAllResponseHeaders().replace(/^(.*?):\s*([\s\S]*?)$/gm, (m, key, value) => {
            (keys.push((key = key.toLowerCase())),
              all.push([key, value]),
              (header = headers[key]),
              (headers[key] = header ? `${header},${value}` : value));
          }),
          {
            ok: 1 == ((request.status / 200) | 0),
            status: request.status,
            statusText: request.statusText,
            url: request.responseURL,
            clone: response,
            text: () => Promise.resolve(request.responseText),
            json: () => Promise.resolve(request.responseText).then(JSON.parse),
            xml: () => Promise.resolve(request.responseXML),
            blob: () => Promise.resolve(new Blob([request.response])),
            arrayBuffer: () => Promise.resolve(request.response),
            headers: {
              keys: () => keys,
              entries: () => all,
              get: (n) => headers[n.toLowerCase()],
              has: (n) => n.toLowerCase() in headers,
            },
          }
        );
      }
      return (
        (request.onload = () => {
          promise.resolve(response());
        }),
        (request.onerror = promise.reject),
        request.send(options.body),
        promise
      );
    }),
  (window.get = function (url, options = { credentials: "same-origin" }) {
    let promise = Promise.create();
    return (
      (options.method = "GET"),
      fetch(url, options)
        .then(function handleResponse(e) {
          if (!e.ok) return promise.reject(e);
          e.text().then((text) => {
            if (text.charAt(0).includes(["[", "{"]))
              try {
                promise.resolve(JSON.parse(text));
              } catch (err) {
                promise.resolve(text);
              }
            else promise.resolve(text);
          });
        })
        .catch(promise.reject),
      promise
    );
  }),
  (window.post = function (url, body = {}, options = {}) {
    let promise = Promise.create();
    return (
      (options.method = "POST"),
      body &&
        (options.body =
          "object" == typeof body || Array.isArray(body) ? JSON.stringify(body) : body),
      options.headers || (options.headers = { "content-type": "application/json" }),
      fetch(url, options)
        .then(function handleResponse(e) {
          if (!e.ok) return promise.reject(e);
          e.text().then((text) => {
            if (text.charAt(0).includes("[") || text.charAt(0).includes("{"))
              try {
                promise.resolve(JSON.parse(text));
              } catch (err) {
                promise.resolve(text);
              }
            else promise.resolve(text);
          });
        })
        .catch(promise.reject),
      promise
    );
  }),
  (window.put = function (url, body, options = {}) {
    let promise = Promise.create();
    return (
      (options.method = "PUT"),
      body &&
        (options.body =
          "object" == typeof body || Array.isArray(body) ? JSON.stringify(body) : body),
      fetch(url, options)
        .then(function handleResponse(e) {
          if (!e.ok) return promise.reject(e);
          e.text().then((text) => {
            if (text.charAt(0).includes(["[", "{"]))
              try {
                promise.resolve(JSON.parse(text));
              } catch (err) {
                promise.resolve(text);
              }
            else promise.resolve(text);
          });
        })
        .catch(promise.reject),
      promise
    );
  }),
  "undefined" == typeof WeakRef &&
    (function () {
      var targetProp = "undefined" != typeof Symbol ? Symbol("WeakRefTarget") : "@@WeakRefTarget";
      function WeakRef(target) {
        this[targetProp] = target;
      }
      ((WeakRef.prototype.deref = function () {
        return this[targetProp];
      }),
        (window.WeakRef = WeakRef));
    })(),
  (window.Class = function (_class, _type, _static) {
    const _this = this || window,
      _name = _class.name || _class.toString().match(/function ?([^\(]+)/)[1];
    ("function" == typeof _type && ((_static = _type), (_type = null)),
      (_type = (_type || "").toLowerCase())
        ? "static" == _type
          ? (_this[_name] = new _class())
          : "singleton" == _type &&
            ((_this[_name] = _class),
            (function () {
              let _instance;
              _this[_name].instance = function () {
                return (_instance || (_instance = new _class(...arguments)), _instance);
              };
            })(),
            _static && _static())
        : ((_this[_name] = _class), _static && _static()),
      this && this !== window && (this[_name]._namespace = this.__namespace));
  }),
  (window.Inherit = function (child, parent) {
    const args = [].slice.call(arguments, 2);
    parent.apply(child, args);
    const save = {};
    for (let method in child) save[method] = child[method];
    const addSuperMethods = () => {
      for (let method in save)
        if (child[method] && child[method] !== save[method]) {
          if ("destroy" == method && !child.__element)
            throw (
              "Do not override destroy directly, use onDestroy :: " + child.constructor.toString()
            );
          let name = method;
          do {
            name = `_${name}`;
          } while (child[name]);
          child[name] = save[method];
        }
    };
    child.__afterInitClass ? child.__afterInitClass.push(addSuperMethods) : defer(addSuperMethods);
  }),
  (window.Namespace = function (obj) {
    "string" == typeof obj
      ? window[obj] || (window[obj] = { Class: Class, __namespace: obj })
      : ((obj.Class = Class),
        (obj.__namespace =
          obj.constructor.name || obj.constructor.toString().match(/function ([^\(]+)/)[1]));
  }),
  (window.Global = {}),
  (window.THREAD = !1),