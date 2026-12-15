Class(function ChatUIInput(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, GLUIElement),
    Inherit(_this, XComponent),
    (_this.fragName = "ChatUIInput"),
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
            fontSize: 12,
            fontColor: "#ffffff",
            _type: "glText",
            _innerText: "_",
            refName: "text",
            children: [],
          },
          {
            font: "NBArchitektStd-Regular",
            fontSize: 12,
            fontColor: "#ffffff",
            _type: "glText",
            _innerText: "_",
            refName: "suggestion",
            children: [],
          },
          {
            width: 400,
            height: 400,
            bg: "#000000",
            _type: "glObject",
            refName: "bg",
            children: [],
          },
          {
            bg: "#00ffff",
            width: 8,
            height: 12,
            _type: "glObj",
            refName: "cursor",
            children: [],
          },
        ],
      }),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()));
    let bgShader = new Shader("ChatBGShader", {
      uColor: { value: new Color("#111111") },
      uBottom: { value: 1 },
      uScroll: { value: 0 },
      uHeight: { value: 0.12 },
      uDisabled: { value: 0 },
      uActive: { value: 0 },
      uScrollDelta: { value: 0 },
    });
    _this.bg.useShader(bgShader);
    let color1 = new Color("#00ffff"),
      color2 = new Color("#ffffff"),
      text = "";
    (_this.bind("ChatUIInput/reset", async (_) => {
      ((_this.bg.disabled = !1),
        bgShader.tween("uDisabled", 0, 800, "easeInOutSine"),
        (text = ""),
        _this.text.setText(text + "_"),
        _this.text.setColor(color2));
    }),
      _this.bind("ChatUIResponse/submit", async (t) => {
        (_this.text.setText(t),
          _this.text.setColor(color1),
          bgShader.tween("uDisabled", 1, 500, "easeOutSine"),
          (_this.bg.disabled = !0));
      }),
      _this.events.sub(Keyboard.DOWN, async (e) => {
        if (!_this.bg.disabled) {
          if (
            e &&
            e.key &&
            !e.metaKey &&
            !e.shiftKey &&
            !e.ctrlKey &&
            !e.altKey &&
            "Tab" !== e.key
          )
            switch (e.key) {
              case "Enter":
                text.length > 0
                  ? _this.set("ChatUIResponse/submit", text.toLowerCase())
                  : _this.set("ChatUIResponse/submit", "PROMETHEUS".toLowerCase());
                break;
              case "Backspace":
                ((text = text.slice(0, -1)), _this.text.setText(text + "_"));
                break;
              case "Delete":
              case "Escape":
                ((text = ""), _this.text.setText(text + "_"));
                break;
              case "Shift":
              case "Dead":
              case "Alt":
              case "Control":
              case "ArrowRight":
              case "ArrowLeft":
              case "ArrowUp":
              case "ArrowDown":
                break;
              default:
                let letters = "0123456789abcdefghijklmnopqrstuvwxyz ".split("");
                (text.length < 32 && e.key.toLowerCase().includes(letters) && (text += e.key),
                  _this.text.setText(text + "_"));
            }
          ((_this.text.alpha = 1), loop());
        }
      }));
    let scroll = Scroll.createUnlimited(),
      scrolled = 0;
    function loop() {
      ((scrolled += 0.002 * scroll.delta.y),
        (bgShader.uniforms.uScroll.value = Math.lerp(
          scrolled,
          bgShader.uniforms.uScroll.value,
          0.1,
        )));
      let delta = 0.3 * -Math.clamp(scroll.delta.y, -20, 20);
      bgShader.uniforms.uScrollDelta.value = Math.lerp(
        delta,
        bgShader.uniforms.uScrollDelta.value,
        0.1,
      );
      let active = "" !== text ? 1 : 0;
      ((bgShader.uniforms.uActive.value = Math.lerp(
        active,
        bgShader.uniforms.uActive.value,
        0.1,
      )),
        (_this.text.x = 0.22 * _this.bg.width),
        (_this.text.y = _this.bg.height / 2 - 7 + 5 * bgShader.uniforms.uScrollDelta.value),
        (_this.suggestion.x = _this.text.x),
        (_this.suggestion.y = _this.text.y),
        (_this.cursor.x = _this.text.x - 20),
        (_this.cursor.y = _this.text.y),
        (_this.suggestion.alpha = text.length > 0 ? 0 : 0.2),
        _this.set("ChatUIInput/y", 5 * bgShader.uniforms.uScrollDelta.value));
    }
    (_this.startRender(loop),
      _this.startRender((_) => {
        (_this.suggestion.setText("PROMETHEUS"),
          (_this.cursor.visible = !_this.cursor.visible),
          (_this.cursor.alpha = _this.cursor.visible ? 1 : 0),
          _this.bg.disabled || (_this.cursor.alpha = 0),
          (_this.text.alpha = _this.cursor.visible ? 1 : 0),
          ("" !== text || _this.bg.disabled) && (_this.text.alpha = 1));
      }, 3));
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
