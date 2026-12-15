Class(function ScrollRenderManager(object, transitionShader, params) {
  Inherit(this, Component);
  const _this = this;
  var _mesh,
    _controller,
    _views,
    _index1 = 0,
    _index2 = 0,
    _renderCount = 0;
  function onScrollControllerViewChange(e) {
    _this.events.fire(_this.VIEW_CHANGE, e);
  }
  function onScrollControllerBottom(e) {
    _this.events.fire(_this.BOTTOM, e);
  }
  function onScrollControllerTop(e) {
    _this.events.fire(_this.TOP, e);
  }
  ((this.VIEW_CHANGE = "ScrollControllerRenderManager_view_change"),
    (this.BOTTOM = "ScrollControllerRenderManager_bottom"),
    (this.TOP = "ScrollControllerRenderManager_top"),
    (this.initialize = function (object, transitionShader, params = {}) {
      (_this.initClass(Shader, "ScreenQuad", { tMap: { value: null } }),
        (_this.transitionShader = transitionShader),
        ((_mesh = new Mesh(World.QUAD, _this.transitionShader)).frustumCulled = !1),
        object.add(_mesh),
        (_controller = _this.initClass(ScrollController, params.container, params)),
        _this.events.sub(_controller, ScrollController.VIEW_CHANGE, onScrollControllerViewChange),
        _this.events.sub(_controller, ScrollController.BOTTOM, onScrollControllerBottom),
        _this.events.sub(_controller, ScrollController.TOP, onScrollControllerTop),
        (_this.controller = _controller),
        (_this.pingPong = !1 !== params.pingPong));
    }),
    (this.render = function () {
      _views &&
        (_index1 !== _controller.index1 || _index2 !== _controller.index2
          ? (_views[_index1].rt && (_views[_index1].visible = !1),
            _views[_index2].rt && (_views[_index2].visible = !1),
            (_index1 = _controller.index1),
            (_index2 = _controller.index2),
            _views[_index1].rt && (_views[_index1].visible = !0),
            _views[_index2].rt && _controller.progress > 0 && (_views[_index2].visible = !0))
          : (_views[_index1].visible && _views[_index2].visible) ||
            (_views[_index1].rt && (_views[_index1].visible = !0),
            _views[_index2].rt && _controller.progress > 0 && (_views[_index2].visible = !0)),
        _this.transitionShader.set("tMap1", _views[_index1].rt ? _views[_index1] : null),
        _this.transitionShader.set("tMap2", _views[_index2].rt ? _views[_index2] : null),
        _this.transitionShader.set("uTransition", _controller.progress),
        null != _controller.progress &&
          (_views[_index1].setScissor(
            0,
            0,
            1,
            1.3 * Math.range(_controller.progress, 0, 1, 1, 0),
          ),
          _views[_index2].setScissor(
            0,
            0,
            1,
            1.3 * Math.range(_controller.progress, 0, 1, 0, 1),
            !0,
          )),
        _this.pingPong
          ? ((0 === (_renderCount = Math.abs(_renderCount - 1)) || _controller.progress < 0.01) &&
              _views[_index1].rt &&
              _views[_index1].draw(),
            1 === _renderCount &&
              _views[_index2].rt &&
              _controller.progress > 0 &&
              _views[_index2].draw())
          : (_views[_index1].rt && _views[_index1].draw(),
            _index1 !== _index2 &&
              _controller.progress > 0 &&
              _views[_index2].rt &&
              _views[_index2].draw()));
    }),
    (this.show = function (page) {
      (_controller.show(page),
        (_views = page.views).forEach((v) => {
          ((v.manualRender = !0),
            v.scrollContainer && v.scrollContainer.hide(),
            (v.visible = !1));
        }));
    }),
    (this.hide = function (page) {
      _controller.hide(page);
    }),
    object && this.initialize(object, transitionShader, params));
}),
