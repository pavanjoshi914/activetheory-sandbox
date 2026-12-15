Class(function WorkPaneUI(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, GLUIElement),
    Inherit(_this, Initialization),
    Inherit(_this, XComponent),
    (_this.fragName = "WorkPaneUI"),
    (_this.contexts = "GLUIElement,Initialization"),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.bitmap = _this.initClass(
        UI3D,
        AppState.createLocal({ width: 1024, height: 1024 }, !0),
      )),
      _this.bitmap.isFragment && _promises.push(_this.wait(_this.bitmap, "__ready")),
      _this.initClass(FragUIHelper, {
        _type: "UI",
        refName: "unnamed",
        children: [
          {
            font: "NBArchitektStd-Regular",
            fontSize: 18,
            fontColor: "#ffffff",
            x: 512,
            y: 600,
            z: 0,
            _type: "glText",
            _innerText: "client",
            refName: "client",
            children: [],
          },
          {
            font: "NBArchitektStd-Regular",
            fontSize: 100,
            align: "center",
            fontColor: "#ffffff",
            x: 512,
            y: 280,
            z: 0,
            _type: "glText",
            _innerText: "Museum of Weed",
            refName: "title",
            children: [],
          },
          {
            font: "NBArchitektStd-Regular",
            fontSize: 18,
            lineHeight: 1.6,
            fontColor: "#ffffff",
            x: 512,
            y: 600,
            z: 0,
            _type: "glText",
            _innerText: "X",
            refName: "copy",
            children: [],
          },
          {
            width: 400,
            height: 200,
            bg: "assets/images/_scenelayout/black.jpg",
            _type: "glObject",
            refName: "logo",
            children: [],
          },
          {
            width: 924,
            height: 224,
            bg: "#060606",
            _type: "glObject",
            refName: "block",
            children: [],
          },
          {
            width: 924,
            height: 2,
            bg: "#ffffff",
            _type: "glObject",
            refName: "underline",
            children: [],
          },
        ],
      }),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()));
    const logoShader = _this.createFragment(Shader, "LogoShader", {
      tMap: { value: null },
      uAlpha: { value: 1 },
    });
    (_this.logo.useShader(logoShader),
      (_this.onInit = async function () {
        (_this.bitmap.capture.rt.upload(),
          await _this.initSync(_this.element.group),
          await _this.initSync(_this.element),
          _this.set("ready", !0));
      }),
      (_this.copy.alpha = 0),
      (_this.camera = await _this.get("Work/camera")),
      (_this.camdistance = 0),
      _this.bitmap.linkMesh(
        _this.params.mesh,
        (_) => (
          (_this.camdistance = _this.params.mesh
            .getWorldPosition()
            .distanceTo(_this.camera.group.position)),
          _this.camdistance < 6
        ),
      ),
      _this.bitmap.root.add(_this.element));
    _this.gl(1024, 1024, _this.bitmap.capture);
    if (_this.params.title && _this.params.copy && _this.params.clientName) {
      _this.client.setText(_this.params.clientName.replace(/,/g, " /"), {
        size: 24,
        align: "center",
        letterSpacing: 0.1,
        lineHeight: 1.8,
      });
      let size = 0.9 * Math.range(_this.params.title.length, 5, 20, 130, 100, !0);
      (_this.title.setText(_this.params.title, {
        size: size,
        align: "center",
        letterSpacing: 0.01,
        lineHeight: 1.1,
        width: 700,
      }),
        _this.params.projectLogo &&
          (_this.logo.bg(_this.params.projectLogo.url), (_this.client.alpha = 0)),
        await _this.client.text.ready(),
        await _this.title.text.ready(),
        _this.copy && (await _this.copy.text.ready()),
        resize(),
        await _this.wait(500),
        resize(),
        (_this.bitmap.capture.needsRender = 100));
    }
    function resize() {
      ((_this.title.height = _this.title.dimensions.height),
        _this.copy && (_this.copy.height = _this.copy.dimensions.height),
        (_this.client.height = _this.client.dimensions.height),
        (_this.client.width = _this.client.dimensions.width));
      let y =
        470 - 0.5 * _this.title.height - 0.5 * _this.copy.height - 0.5 * _this.client.height;
      isNaN(y) ||
        ((_this.client.y = y),
        (y += _this.client.height + 20),
        (_this.title.y = y + 20),
        (y += _this.title.height + 80),
        _this.copy && (_this.copy.y = y),
        (_this.logo.y = _this.client.y - 105),
        (_this.logo.scale = 0.65),
        (_this.logo.x = 512 - _this.logo.width / 2),
        (_this.block.width = 1e3),
        (_this.block.height = 0.7 * _this.title.height),
        (_this.block.x = 512 - 0.5 * _this.block.width),
        (_this.block.y = _this.title.y + 0.8 * (_this.title.height - _this.block.height)));
    }
    _this.onResize((_) => {
      (resize(), (_this.bitmap.capture.needsRender = 100));
    });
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
