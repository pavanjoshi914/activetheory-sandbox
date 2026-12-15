Class(
  function UI3D(_name = "") {
    Inherit(this, Component);
    const _this = this,
      _rtSize = new Vector2(),
      _captureUnitSize = new Vector2();
    if (
      ((this.create = function (width = 512, height = 512, dpr, data) {
        (_rtSize.set(width, height),
          _captureUnitSize.set(
            width > height ? 1 : width / height,
            width > height ? height / width : 1,
          ),
          "number" != typeof dpr && ((data = dpr), (dpr = void 0)),
          data
            ? ((_this.layout = _this.initClass(
                StageLayout,
                Utils.getConstructorName(_this) + _name,
                { glui: !0, data: data, noGraph: !_this.isPlayground() },
              )),
              (_this.root = _this.layout.element),
              (_this.capture = _this.initClass(
                StageLayoutCapture,
                _this.layout,
                width,
                height,
                UI3D.getRTPool(width, height, dpr),
              )))
            : ((_this.capture = _this.initClass(
                GLUITexture,
                width,
                height,
                UI3D.getRTPool(width, height, dpr),
              )),
              (_this.root = _this.capture.root)),
          (_this.root.capture = _this.capture),
          (_this.$gluiObject = $gl(_captureUnitSize.x, _captureUnitSize.y, _this.capture)),
          (_this.capture.object3d = _this.$gluiObject));
      }),
      (this.setSize = function (size) {
        const fillRatio = new Vector2().copy(size).divide(_rtSize);
        (fillRatio.divideScalar(Math.max(fillRatio.x, fillRatio.y, 1)),
          _captureUnitSize.set(
            size.x > size.y ? 1 : size.x / size.y,
            size.x > size.y ? size.y / size.x : 1,
          ),
          _captureUnitSize.multiplyScalar(Math.max(fillRatio.x, fillRatio.y)),
          _this.capture.setSize(size.x, size.y),
          _this.$gluiObject.size(_captureUnitSize.x, _captureUnitSize.y));
      }),
      (this.useShader = function (shader) {
        _this.$gluiObject.useShader(shader);
      }),
      (this.ready = function () {
        return _this.wait(_this, "isReady");
      }),
      (this.hide = function () {
        ((_this.capture.visible = !1),
          (_this.capture.enabled = !1),
          (_this.capture.scene.visible = !1),
          _this.$gluiObject.hide(),
          (_this.capture.mouseEnabled = !1));
      }),
      (this.show = function () {
        ((_this.capture.visible = !0),
          (_this.capture.enabled = !0),
          (_this.capture.scene.visible = !0),
          _this.$gluiObject.show(),
          (_this.capture.mouseEnabled = !0));
      }),
      (this.linkMesh = function (mesh, test) {
        (_this.hide(),
          _this.startRender((_) => {
            let drawing = mesh._drawing;
            (drawing && test && (drawing = test()),
              drawing
                ? _this.flag("drawing") || (_this.flag("drawing", !0), _this.show())
                : _this.flag("drawing") && (_this.flag("drawing", !1), _this.hide()));
          }, 24));
      }),
      "object" == typeof _name && _name.isAppState)
    ) {
      let props = _name;
      ((_name = props.name),
        null == props.dpr && (props.dpr = 1),
        props.width &&
          props.height &&
          this.create(props.width, props.height, props.dpr, props.data));
    }
  },
  (_) => {
    var _pools = {};
    ((UI3D.getRTPool = function (width, height, dpr = World.DPR) {
      let key = width + " " + height;
      return (
        _pools[key] ||
          ((_pools[key] = RTPool.instance().clone(Texture.UNSIGNED_BYTE, 3, Texture.RGBAFormat)),
          _pools[key].setSize(width * dpr, height * dpr)),
        _pools[key]
      );
    }),
      (UI3D.findStageLayoutCapture = function (p) {
        for (; p;) {
          if (p.capture) return p.capture;
          p = p.parent;
        }
      }));
  },
),
