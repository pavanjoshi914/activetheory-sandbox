Class(
  function ScrollController(_object, _params) {
    Inherit(this, Component);
    const _this = this;
    var _virtualScroll, _views;
    ((this.position = 0),
      (this.last = 0),
      (this.delta = 0),
      (this.direction = 0),
      (this.index1 = 0),
      (this.index2 = 0),
      (this.progress = 0));
    var _index = 0,
      _bottomScrolled = !1,
      _timer = null,
      _virtualValue = 0,
      _totalHeight = 0;
    function debounceResize() {
      Utils.debounce(resize, 250);
    }
    function removeHandlers() {
      (_this.events.unsub(Events.RESIZE, debounceResize),
        _this.stopRender(loop),
        _this.events.unsub(Keyboard.DOWN, keydown));
    }
    function keydown(e) {
      if (_views)
        switch (e.code) {
          case "Tab":
            !(function handleTabNav() {
              if (_params.virtualScroll && !_this.smoothScroll) return;
              defer(() => {});
            })();
            break;
          case "ArrowUp":
            moveScroll(-0.25 * Stage.height);
            break;
          case "ArrowDown":
            moveScroll(0.25 * Stage.height);
        }
    }
    function moveScroll(s) {
      (_params.keyboard || _params.virtualScroll) &&
        (_params.virtualScroll
          ? (_virtualValue += Math._round(s))
          : (_this.object.div.scrollTop += Math._round(s)));
    }
    async function resize() {
      if (_views && !_this._invisible) {
        if (((_totalHeight = 0), _virtualScroll))
          _views.forEach((view) => {
            view.start = _totalHeight;
            let height = view.height;
            ((view.end = view.start + view.height), (_totalHeight += height));
          });
        else {
          (await defer(),
            _views.forEach(async (view) => {
              let layout = view.__scrollElement;
              (layout.ready && (await layout.ready()),
                layout.css({ top: _totalHeight }),
                (view.start = _totalHeight),
                (layout.start = _totalHeight));
              let height = layout.div.getBoundingClientRect().height;
              ((view.height = height),
                (layout.height = height),
                (_totalHeight += height),
                (view.end = view.start + view.height),
                layout.parallax && layout.willChange("transform"));
            }));
          __body;
        }
        update();
      }
    }
    function loop() {
      _this.flag("active") &&
        (_virtualScroll
          ? ((_virtualValue += 0.7 * _virtualScroll.delta.y),
            _params.infinite || (_virtualValue = Math.clamp(_virtualValue, 0, _totalHeight)),
            (_this.position = Math.lerp(_virtualValue, _this.position, ScrollController.LERP)))
          : _this.smoothScroll
            ? (_this.position = Math.floor(
                Math.lerp(_this.object.div.scrollTop, _this.position, ScrollController.LERP),
              ))
            : (_this.position = _this.object.div.scrollTop),
        (_this.delta = _this.position - _this.last),
        (_this.last = _this.position),
        (_this.direction = Math.sign(_this.delta)),
        (_this.overallScroll = Math.range(
          (_this.position + Stage.height) / _totalHeight,
          0.03,
          1,
          0,
          1,
          !0,
        )),
        update());
    }
    (!(function initParams() {
      (_params || (_params = {}),
        (_this.object = _object),
        _this.object.overflowScroll({ y: !0 }),
        (_this.smoothScroll = !1 !== _params.smoothScroll));
    })(),
      (function style() {
        _params.virtualScroll ||
          (_this.smoothScroll
            ? _this.object.css({
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                overflowY: "scroll",
              })
            : _this.object.css({ width: "100%" }));
      })(),
      _params.virtualScroll && (_virtualScroll = Scroll.createUnlimited()));
    let _sec = new Array(3);
    function update() {
      if (!_views) return;
      if (_params.infinite)
        return (function updateInfinite() {
          let offset = _views[1].start;
          if (!offset) return;
          let height = _totalHeight,
            prevActiveView = _views[_this.index1];
          (prevActiveView && (prevActiveView.active = !1),
            (_sec[0] = Math.floor(Math.mod(_this.position, height) / offset)),
            (_sec[2] = Math.floor(Math.mod(_this.position + Stage.height, height) / offset)),
            (_this.index1 = _sec[0]),
            (_this.index2 = _sec[2]));
          let extraPadding = Stage.height / offset;
          if (
            (1 === extraPadding && (extraPadding = 0),
            (_this.progress = Math.range(
              Math.fract(_this.position / offset),
              extraPadding,
              1,
              0,
              1,
              !0,
            )),
            (_views[_this.index1].active = !0),
            parallax(_views[_this.index1]),
            parallax(_views[_this.index2]),
            _index !== _this.index1)
          ) {
            _index = _this.index1;
            let event = {};
            ((event.index = _index),
              (event.direction = _this.direction),
              (event.view = _views[_index]),
              _this.events.fire(ScrollController.VIEW_CHANGE, event));
          }
        })();
      _this.smoothScroll;
      let prevActiveView = _views[_this.index1];
      prevActiveView && (prevActiveView.active = !1);
      let height = 0;
      for (let i = 0, l = _views.length; i < l; i++) {
        let view = _views[i];
        if (
          ((height += view.height),
          (view.scrollNormal = -1),
          (view.scrollProgress = 0),
          view.scrollContainer && (view.scrollContainer.visible = !1),
          _this.position < height)
        ) {
          ((_this.index1 = i),
            (_this.index2 = i + 1),
            _this.index2 > l - 1 && (_this.index2 = l - 1));
          break;
        }
      }
      let current = Math.max(_this.position + Stage.height - _views[_this.index2].start, 0);
      if (
        ((_this.progress = current / Stage.height),
        (_views[_this.index1].active = !0),
        parallax(_views[_this.index1]),
        parallax(_views[_this.index2]),
        _index !== _this.index1)
      ) {
        _index = _this.index1;
        let event = {};
        ((event.index = _index),
          (event.direction = _this.direction),
          (event.view = _views[_index]),
          _this.events.fire(ScrollController.VIEW_CHANGE, event));
      }
      Math.abs(_totalHeight - Stage.height - _this.position) < 0.2 * Stage.height
        ? _bottomScrolled ||
          ((_bottomScrolled = !0),
          (_timer = _this.delayedCall(() => {
            let event = {};
            ((event.index = _this.index2),
              (event.direction = 1),
              (event.view = _views[_this.index2]),
              _this.events.fire(ScrollController.BOTTOM, event));
          }, 850)))
        : (_timer && (clearTimeout(_timer), (_timer = null)),
          _bottomScrolled && (_bottomScrolled = !1));
    }
    function parallax(view) {
      let current = 0,
        progress = 0;
      if (_params.infinite) {
        let pos = _this.position + Stage.height - view.start;
        ((current = Math.fract(pos / _totalHeight) * _totalHeight),
          (progress = Math.clamp(current / (view.height + Stage.height), 0, 1)));
      } else
        ((current = _this.position + Stage.height - view.start),
          (progress = Math.clamp(current / (view.height + Stage.height), 0, 1)));
      (isNaN(progress) && (progress = 0),
        (view.scrollProgress = progress),
        (view.scrollNormal = Math.range(progress, 0, 1, 1, -1)),
        (view.scrollDirection = _this.direction),
        (view.scrollTransition = _this.progress));
      let layout = view.ui || view,
        currentScroll = _this.scroll;
      if (layout.scrollContainer && progress > 0) {
        let target = view.start - currentScroll;
        if (null != layout.scrollContainer.stickyY)
          if (null != layout.scrollContainer.releaseY) {
            let percent = (layout.scrollContainer.releaseY * Stage.height) / view.height;
            if (view.scrollProgress > percent) {
              let pixels = (view.scrollProgress - percent) * view.height;
              target = layout.scrollContainer.stickyY * Stage.height - pixels;
            } else target = Math.max(layout.scrollContainer.stickyY * Stage.height, target);
          } else target = Math.max(layout.scrollContainer.stickyY * Stage.height, target);
        ((layout.scrollContainer.y = Math.lerp(
          target,
          layout.scrollContainer.y,
          ScrollController.LERP,
        )),
          layout.scrollContainer.fxScrollSetup
            ? layout.scrollContainer.show()
            : ((layout.scrollContainer.fxScrollSetup = !0), (layout.scrollContainer.y = target)),
          layout.scrollContainer.transform && layout.scrollContainer.transform());
      }
    }
    (this.get("totalHeight", () => _totalHeight),
      this.get("scroll", (_) =>
        _params.virtualScroll ? _virtualValue : _this.object.div.scrollTop,
      ),
      this.set("scroll", (s) => {
        _params.virtualScroll
          ? (_virtualValue = Math._round(s))
          : (_this.object.div.scrollTop = Math._round(s));
      }),
      (this.show = function (page) {
        (_this.smoothScroll && _params.virtualScroll,
          page,
          (_views = page.views),
          (_this.scroll = 0),
          (_this.position = 0),
          (_virtualValue = 0),
          resize(),
          (function addHandlers() {
            (_this.events.sub(Events.RESIZE, debounceResize),
              _this.startRender(loop),
              _this.events.sub(Keyboard.DOWN, keydown));
          })(),
          _this.flag("active", !0));
      }),
      (this.hide = function (page) {
        (removeHandlers(), _this.flag("active", !1));
      }),
      (this.lock = function () {
        _params.virtualScroll || _this.object.css({ overflow: "hidden" });
      }),
      (this.unlock = function () {
        _params.virtualScroll || _this.object.css({ overflowY: "scroll" });
      }),
      (this.onDestroy = function () {
        removeHandlers();
      }));
  },
  (_) => {
    ((ScrollController.VIEW_CHANGE = "smooth_view_change"),
      (ScrollController.BOTTOM = "smooth_bottom"),
      (ScrollController.TOP = "smooth_top"),
      (ScrollController.LERP = Device.mobile && !Utils.query("roomqr") ? 0.5 : 0.1));
  },
),
