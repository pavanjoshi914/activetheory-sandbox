Class(function NavUIItem(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, GLUIElement),
    Inherit(_this, XComponent),
    (_this.fragName = "NavUIItem"),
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
            width: 60,
            height: 30,
            bg: "#ff0000",
            _type: "glObject",
            refName: "hit",
            children: [],
          },
          {
            font: "NBArchitektStd-Regular",
            fontSize: 12,
            fontColor: "#ffffff",
            _type: "glText",
            _innerText: "_",
            refName: "text",
            children: [],
          },
        ],
      }),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      (_this.hit.alpha = 0),
      (_this.hit.y = -10),
      (_this.hit.x = -10),
      await _this.wait((_) => _this.parent.ui.group.seo),
      GLA11y.objectNode(_this.hit, _this.parent.ui.group),
      _this.hit.interact(
        function hover(e) {
          switch (e.action) {
            case "over":
              _this.text.tween({ alpha: 0.7 }, 200, "easeOutSine");
              break;
            case "out":
              _this.text.tween({ alpha: 1 }, 400, "easeOutSine");
          }
        },
        click,
        "#",
        _this.params.text,
      ));
    let link = _this.params.text.toLowerCase();
    "contact" == link &&
      (_this.events.sub(Keyboard.DOWN, async (e) => {
        e && e.key && e.key.toLowerCase().includes(["x", "escape"]) && active && click();
      }),
      _this.bind("ViewController/contact", (a) => {
        active = a;
      }));
    let active = !1;
    function click() {
      "contact" == link
        ? active
          ? _this.set("ViewController/contact", !1)
          : _this.set("ViewController/contact", !0)
        : (_this.set("ViewController/contact", !1),
          _this.fire("ViewController/goToWork"),
          _this.set("Work/project", null));
    }
    _this.startRender((_) => {
      let delta = _this.get("ViewController/scrollDeltaV");
      _this.text.setText(
        (function replaceRandomLetters(str, numReplacements) {
          let result = str.split("");
          for (let i = 0; i < numReplacements; i++) {
            const randomPos = Math.floor(Math.random() * str.length),
              randomChar = "1234567890".charAt(Math.floor(10 * Math.random()));
            result[randomPos].includes([" ", "/", "?", ",", "."]) ||
              (result[randomPos] = randomChar);
          }
          return result.join("");
        })(
          active ? "CLOSE-X" : _this.params.text,
          Math.floor(0.2 * delta) + 0.1 * Math.smoothStep(1, 0.7, _this.text.alpha),
        ),
      );
    }, 12);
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
