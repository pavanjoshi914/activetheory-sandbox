Class(function TweenManager() {
  Namespace(this);
  var _this = this,
    _tweens = [];
  function updateTweens(time, dt) {
    for (let i = _tweens.length - 1; i >= 0; i--) {
      let tween = _tweens[i];
      tween.update ? tween.update(dt) : _this._removeMathTween(tween);
    }
  }
  function findEase(name) {
    for (var eases = _this.CubicEases, i = eases.length - 1; i > -1; i--)
      if (eases[i].name == name) return eases[i];
    return !1;
  }
  ((this.CubicEases = []),
    Render.start(updateTweens),
    (this._addMathTween = function (tween) {
      _tweens.push(tween);
    }),
    (this._removeMathTween = function (tween) {
      _tweens.remove(tween);
    }),
    (this._getEase = function (name, values) {
      var ease = findEase(name);
      return !!ease && (values ? (ease.path ? ease.path.solve : ease.values) : ease.curve);
    }),
    (this._inspectEase = function (name) {
      return findEase(name);
    }),
    (this.tween = function (object, props, time, ease, delay, complete, isManual, scaledTime) {
      "number" != typeof delay && ((update = complete), (complete = delay), (delay = 0));
      const tween = new MathTween(
        object,
        props,
        time,
        ease,
        delay,
        complete,
        isManual,
        scaledTime,
      );
      let usePromise = null;
      return (
        complete &&
          complete instanceof Promise &&
          ((usePromise = complete), (complete = complete.resolve)),
        usePromise || tween
      );
    }),
    (this.clearTween = function (object) {
      if (
        (object._mathTween && object._mathTween.stop && object._mathTween.stop(),
        object._mathTweens)
      ) {
        for (var tweens = object._mathTweens, i = 0; i < tweens.length; i++) {
          var tw = tweens[i];
          tw && tw.stop && tw.stop();
        }
        object._mathTweens = null;
      }
    }),
    (this.addCustomEase = function (ease) {
      var add = !0;
      if ("object" != typeof ease || !ease.name || !ease.curve)
        throw "TweenManager :: addCustomEase requires {name, curve}";
      for (var i = _this.CubicEases.length - 1; i > -1; i--)
        ease.name == _this.CubicEases[i].name && (add = !1);
      if (add) {
        if ("m" == ease.curve.charAt(0).toLowerCase()) {
          if (!window.EasingPath) throw "Using custom eases requires easingpath module";
          ease.path = new EasingPath(ease.curve);
        } else
          ease.values = (function stringToValues(str) {
            for (
              var values = str.split("(")[1].slice(0, -1).split(","), i = 0;
              i < values.length;
              i++
            )
              values[i] = parseFloat(values[i]);
            return values;
          })(ease.curve);
        _this.CubicEases.push(ease);
      }
      return ease;
    }),
    (Math.interpolate = function (start, end, alpha, ease) {
      const fn = _this.Interpolation.convertEase(ease);
      return Math.mix(
        start,
        end,
        "function" == typeof fn ? fn(alpha) : _this.Interpolation.solve(fn, alpha),
      );
    }),
    (window.tween = this.tween),
    (window.clearTween = this.clearTween));
}, "Static"),
TweenManager.Class(function Interpolation() {
  const _this = this;
  function calculateBezier(aT, aA1, aA2) {
    return ((A(aA1, aA2) * aT + B(aA1, aA2)) * aT + C(aA1)) * aT;
  }
  function A(aA1, aA2) {
    return 1 - 3 * aA2 + 3 * aA1;
  }
  function B(aA1, aA2) {
    return 3 * aA2 - 6 * aA1;
  }
  function C(aA1) {
    return 3 * aA1;
  }
  ((this.convertEase = function (ease) {
    var fn = (function () {
      switch (ease) {
        case "easeInQuad":
          return TweenManager.Interpolation.Quad.In;
        case "easeInCubic":
          return TweenManager.Interpolation.Cubic.In;
        case "easeInQuart":
          return TweenManager.Interpolation.Quart.In;
        case "easeInQuint":
          return TweenManager.Interpolation.Quint.In;
        case "easeInSine":
          return TweenManager.Interpolation.Sine.In;
        case "easeInExpo":
          return TweenManager.Interpolation.Expo.In;
        case "easeInCirc":
          return TweenManager.Interpolation.Circ.In;
        case "easeInElastic":
          return TweenManager.Interpolation.Elastic.In;
        case "easeInBack":
          return TweenManager.Interpolation.Back.In;
        case "easeInBounce":
          return TweenManager.Interpolation.Bounce.In;
        case "easeOutQuad":
          return TweenManager.Interpolation.Quad.Out;
        case "easeOutCubic":
          return TweenManager.Interpolation.Cubic.Out;
        case "easeOutQuart":
          return TweenManager.Interpolation.Quart.Out;
        case "easeOutQuint":
          return TweenManager.Interpolation.Quint.Out;
        case "easeOutSine":
          return TweenManager.Interpolation.Sine.Out;
        case "easeOutExpo":
          return TweenManager.Interpolation.Expo.Out;
        case "easeOutCirc":
          return TweenManager.Interpolation.Circ.Out;
        case "easeOutElastic":
          return TweenManager.Interpolation.Elastic.Out;
        case "easeOutBack":
          return TweenManager.Interpolation.Back.Out;
        case "easeOutBounce":
          return TweenManager.Interpolation.Bounce.Out;
        case "easeInOutQuad":
          return TweenManager.Interpolation.Quad.InOut;
        case "easeInOutCubic":
          return TweenManager.Interpolation.Cubic.InOut;
        case "easeInOutQuart":
          return TweenManager.Interpolation.Quart.InOut;
        case "easeInOutQuint":
          return TweenManager.Interpolation.Quint.InOut;
        case "easeInOutSine":
          return TweenManager.Interpolation.Sine.InOut;
        case "easeInOutExpo":
          return TweenManager.Interpolation.Expo.InOut;
        case "easeInOutCirc":
          return TweenManager.Interpolation.Circ.InOut;
        case "easeInOutElastic":
          return TweenManager.Interpolation.Elastic.InOut;
        case "easeInOutBack":
          return TweenManager.Interpolation.Back.InOut;
        case "easeInOutBounce":
          return TweenManager.Interpolation.Bounce.InOut;
        case "linear":
          return TweenManager.Interpolation.Linear.None;
      }
    })();
    if (!fn) {
      var curve = TweenManager._getEase(ease, !0);
      fn = curve || TweenManager.Interpolation.Cubic.Out;
    }
    return fn;
  }),
    (this.solve = function (values, elapsed) {
      return values[0] == values[1] && values[2] == values[3]
        ? elapsed
        : calculateBezier(
            (function getTForX(aX, mX1, mX2) {
              for (var aT, aA1, aA2, aGuessT = aX, i = 0; i < 4; i++) {
                var currentSlope =
                  ((aT = aGuessT),
                  3 * A((aA1 = mX1), (aA2 = mX2)) * aT * aT + 2 * B(aA1, aA2) * aT + C(aA1));
                if (0 == currentSlope) return aGuessT;
                aGuessT -= (calculateBezier(aGuessT, mX1, mX2) - aX) / currentSlope;
              }
              return aGuessT;
            })(elapsed, values[0], values[2]),
            values[1],
            values[3],
          );
    }),
    (this.Linear = {
      None: function (k) {
        return k;
      },
    }),
    (this.Quad = {
      In: function (k) {
        return k * k;
      },
      Out: function (k) {
        return k * (2 - k);
      },
      InOut: function (k) {
        return (k *= 2) < 1 ? 0.5 * k * k : -0.5 * (--k * (k - 2) - 1);
      },
    }),
    (this.Cubic = {
      In: function (k) {
        return k * k * k;
      },
      Out: function (k) {
        return --k * k * k + 1;
      },
      InOut: function (k) {
        return (k *= 2) < 1 ? 0.5 * k * k * k : 0.5 * ((k -= 2) * k * k + 2);
      },
    }),
    (this.Quart = {
      In: function (k) {
        return k * k * k * k;
      },
      Out: function (k) {
        return 1 - --k * k * k * k;
      },
      InOut: function (k) {
        return (k *= 2) < 1 ? 0.5 * k * k * k * k : -0.5 * ((k -= 2) * k * k * k - 2);
      },
    }),
    (this.Quint = {
      In: function (k) {
        return k * k * k * k * k;
      },
      Out: function (k) {
        return --k * k * k * k * k + 1;
      },
      InOut: function (k) {
        return (k *= 2) < 1 ? 0.5 * k * k * k * k * k : 0.5 * ((k -= 2) * k * k * k * k + 2);
      },
    }),
    (this.Sine = {
      In: function (k) {
        return 1 - Math.cos((k * Math.PI) / 2);
      },
      Out: function (k) {
        return Math.sin((k * Math.PI) / 2);
      },
      InOut: function (k) {
        return 0.5 * (1 - Math.cos(Math.PI * k));
      },
    }),
    (this.Expo = {
      In: function (k) {
        return 0 === k ? 0 : Math.pow(1024, k - 1);
      },
      Out: function (k) {
        return 1 === k ? 1 : 1 - Math.pow(2, -10 * k);
      },
      InOut: function (k) {
        return 0 === k
          ? 0
          : 1 === k
            ? 1
            : (k *= 2) < 1
              ? 0.5 * Math.pow(1024, k - 1)
              : 0.5 * (2 - Math.pow(2, -10 * (k - 1)));
      },
    }),
    (this.Circ = {
      In: function (k) {
        return 1 - Math.sqrt(1 - k * k);
      },
      Out: function (k) {
        return Math.sqrt(1 - --k * k);
      },
      InOut: function (k) {
        return (k *= 2) < 1
          ? -0.5 * (Math.sqrt(1 - k * k) - 1)
          : 0.5 * (Math.sqrt(1 - (k -= 2) * k) + 1);
      },
    }),
    (this.Elastic = {
      In: function (k, a = 1, p = 0.4) {
        var s;
        return 0 === k
          ? 0
          : 1 === k
            ? 1
            : (!a || a < 1
                ? ((a = 1), (s = p / 4))
                : (s = (p * Math.asin(1 / a)) / (2 * Math.PI)),
              -a * Math.pow(2, 10 * (k -= 1)) * Math.sin(((k - s) * (2 * Math.PI)) / p));
      },
      Out: function (k, a = 1, p = 0.4) {
        var s;
        return 0 === k
          ? 0
          : 1 === k
            ? 1
            : (!a || a < 1
                ? ((a = 1), (s = p / 4))
                : (s = (p * Math.asin(1 / a)) / (2 * Math.PI)),
              a * Math.pow(2, -10 * k) * Math.sin(((k - s) * (2 * Math.PI)) / p) + 1);
      },
      InOut: function (k, a = 1, p = 0.4) {
        var s;
        return 0 === k
          ? 0
          : 1 === k
            ? 1
            : (!a || a < 1
                ? ((a = 1), (s = p / 4))
                : (s = (p * Math.asin(1 / a)) / (2 * Math.PI)),
              (k *= 2) < 1
                ? a * Math.pow(2, 10 * (k -= 1)) * Math.sin(((k - s) * (2 * Math.PI)) / p) * -0.5
                : a *
                    Math.pow(2, -10 * (k -= 1)) *
                    Math.sin(((k - s) * (2 * Math.PI)) / p) *
                    0.5 +
                  1);
      },
    }),
    (this.Back = {
      In: function (k) {
        var s = 1.70158;
        return k * k * ((s + 1) * k - s);
      },
      Out: function (k) {
        var s = 1.70158;
        return --k * k * ((s + 1) * k + s) + 1;
      },
      InOut: function (k) {
        var s = 2.5949095;
        return (k *= 2) < 1
          ? k * k * ((s + 1) * k - s) * 0.5
          : 0.5 * ((k -= 2) * k * ((s + 1) * k + s) + 2);
      },
    }),
    (this.Bounce = {
      In: function (k) {
        return 1 - _this.Bounce.Out(1 - k);
      },
      Out: function (k) {
        return k < 1 / 2.75
          ? 7.5625 * k * k
          : k < 2 / 2.75
            ? 7.5625 * (k -= 1.5 / 2.75) * k + 0.75
            : k < 2.5 / 2.75
              ? 7.5625 * (k -= 2.25 / 2.75) * k + 0.9375
              : 7.5625 * (k -= 2.625 / 2.75) * k + 0.984375;
      },
      InOut: function (k) {
        return k < 0.5 ? 0.5 * _this.Bounce.In(2 * k) : 0.5 * _this.Bounce.Out(2 * k - 1) + 0.5;
      },
    }));
}, "Static"),
