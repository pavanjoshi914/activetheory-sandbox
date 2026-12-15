Class(function ChatUIResponse(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, GLUIElement),
    Inherit(_this, XComponent),
    (_this.fragName = "ChatUIResponse"),
    (_this.contexts = "GLUIElement"),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      _this.initClass(FragUIHelper, {
        _type: "UI",
        refName: "wrapper",
        children: [
          {
            font: "NBArchitektStd-Regular",
            align: "center",
            fontSize: 10.5,
            lineHeight: 1.5,
            fontColor: "#ffffff",
            width: 350,
            _type: "glText",
            _innerText: "Response",
            refName: "response",
            children: [],
          },
        ],
      }),
      (_this.assistant = _this.initClass(InteractAI.Assistant)),
      _this.assistant.isFragment && _promises.push(_this.wait(_this.assistant, "__ready")),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()));
    let options = { lineHeight: 2 },
      base = "What are you looking for?\nIm trained on 112 projects",
      response = base;
    ((_this.response.type = 1),
      _this.bind("ChatUIResponse/submit", async (text) => {
        switch (text) {
          case null:
            response = base;
            break;
          case "contact":
            ((response = base), _this.set("ViewController/contact", !0));
            break;
          default:
            ((_this.response.erasing = !0),
              _this.response.tween({ alpha: 0 }, 3e3, "easeOutCubic"),
              (response = await _this.assistant.once(text)),
              response.length > 400 && (response = response.substring(0, 400) + "..."));
        }
        (_this.set("ChatUIInput/reset", response), _this.set("ChatUIResponse/update", response));
      }),
      _this.bind("ChatUIResponse/update", async (text) => {
        ((_this.response.erasing = !0),
          await _this.response.tween({ alpha: 0 }, 400, "easeInSine").promise(),
          (response = text || base),
          (_this.response.erasing = !1),
          _this.response.tween({ alpha: 1 }, 1500, "easeOutCubic"));
      }),
      _this.startRender((_) => {
        let trim = response.substring(0, 400 * _this.response.alpha);
        ((trim = (function replaceRandomLetters(str, numReplacements) {
          if (str.length < 2) return str;
          let result = str.split("");
          const replacementChars = "0123456789";
          for (let i = 0; i < numReplacements; i++) {
            const randomPos = Math.floor(Math.random() * str.length),
              randomChar = replacementChars.charAt(
                Math.floor(Math.random() * replacementChars.length),
              );
            result[randomPos].includes([" ", "/", "?", ",", ".", "\n"]) ||
              (result[randomPos] = randomChar);
          }
          return result.join("");
        })(trim, response.length * Math.smoothStep(0.8, 0, _this.response.alpha))),
          trim.length < response.length && (trim += "_"),
          _this.response.setText(trim, options));
      }, 20),
      _this.startRender((_) => {
        let y = _this.get("ChatUIInput/y");
        ((_this.response.height = _this.response.dimensions.height),
          (_this.response.x = 0),
          (_this.response.y = -_this.response.height + y));
      }));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
