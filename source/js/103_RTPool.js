Class(function RTPool(_type, _size = 3, _format, _multisample = !1, _samplesAmount = 4) {
  Inherit(this, Component);
  const _this = this;
  var _pool,
    _indexed = {};
  ((this.nullRT = Utils3D.createRT(2, 2)), (this.nullRT.setSize = () => {}));
  var _array = [],
    _resizeDisabled = !1;
  function createRT() {
    let rt = Utils3D.createRT(
      Stage.width * World.DPR,
      Stage.height * World.DPR,
      _type,
      _format,
      _multisample,
      _samplesAmount,
    );
    return ((rt.index = _pool.length()), rt);
  }
  function addListeners() {
    _resizeDisabled || _this.events.sub(Events.RESIZE, resizeHandler);
  }
  function resizeHandler() {
    _array.forEach((rt) => {
      rt.setSize(Stage.width * World.DPR, Stage.height * World.DPR);
    });
  }
  (!(function initPool() {
    _pool = new ObjectPool();
    for (let i = 0; i < _size; i++) {
      let rt = createRT();
      (_pool.put(rt), _array.push(rt));
    }
  })(),
    defer(addListeners),
    this.get("array", (_) => _array),
    (this.getRT = function (index) {
      return index
        ? (_indexed[index] || (_indexed[index] = createRT()), _indexed[index])
        : _pool.get() || createRT();
    }),
    (this.putRT = function (rt) {
      (rt.scissor && delete rt.scissor, rt !== _this.nullRT && _pool.put(rt));
    }),
    (this.setSize = function (width, height) {
      (_this.disableResize(),
        _array.forEach((rt) => {
          rt.setSize(width, height);
        }));
    }),
    (this.onDestroy = function () {
      let p = _pool.get();
      for (; p;) (p.dispose(), (p = _pool.get()));
    }),
    (this.clone = function (
      type = _type,
      size = _size,
      format = _format,
      multisample = _multisample,
      samplesAmount = _samplesAmount,
    ) {
      return new RTPool(type, size, format, multisample, samplesAmount);
    }),
    (this.disableResize = function () {
      ((_resizeDisabled = !0), _this.events.unsub(Events.RESIZE, resizeHandler));
    }));
}, "singleton"),
