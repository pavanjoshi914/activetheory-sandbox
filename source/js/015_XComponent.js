Class(function XComponent() {
  const _this = this;
  var _state;
  function createState() {
    return (
      _state ||
      (((_state = AppState.createLocal())._bind = _state.bind),
      (_state.bind = function (key, callback) {
        _this.bindState(_state, key, callback);
      }),
      (_state.fire = function (key, value) {
        _state.set(key, value, !0);
      }),
      AppState.set(_this.fragName + "/state", _state),
      _state)
    );
  }
  ((_this.fragName = "overwritten in descendent"),
    (_this.contexts = "overwritten in descendent"),
    (_this.help = function () {
      (console.groupCollapsed(`Fragment ${_this.fragName} Overview`),
        console.log(`Your context(s) are: ${_this.contexts}`),
        console.log("You have access to the following $ methods:"));
      for (let key in _this)
        "_" != key.charAt(0) &&
          (key.includes([
            "flag",
            "initClass",
            "classes",
            "events",
            "parent",
            "findParent",
            "bindState",
          ]) ||
            console.log("$" + key));
      console.groupEnd();
    }),
    (_this.set = function (key, value) {
      (void 0 === value && (value = Utils.uuid()),
        key.includes("/") || (key = _this.fragName + "/" + key),
        AppState.set(key, value));
    }),
    (_this.fn = function (key, callback) {
      if (callback && "function" != typeof callback)
        throw "$fn requires callback to be a function";
      if (!callback) return _this.get(key);
      _this.set(key, callback);
    }),
    (_this.fire = function (key, value) {
      (void 0 === value && (value = Utils.uuid()),
        key.includes("/") || (key = _this.fragName + "/" + key),
        AppState.set(key, value, !0));
    }),
    (_this.bind = _this.listen =
      function (key, callback, ref) {
        if ("function" == typeof ref && "string" == typeof callback) {
          let rref = key;
          ((key = callback), (callback = ref), (ref = rref));
        }
        return ref
          ? (ref.state && ref.state.isAppState && (ref = ref.state),
            ref.isAppState
              ? _this.bindState(ref, key, callback)
              : _this.events.sub(ref, key, callback))
          : key.startsWith("hydra_")
            ? _this.events.sub(key, callback)
            : (key.includes("/") || (key = _this.fragName + "/" + key),
              _this.bindState(AppState, key, callback));
      }),
    (_this.get = function (key, noPromise) {
      key.includes("/") || (key = _this.fragName + "/" + key);
      let value = AppState.get(key);
      if (void 0 !== value || noPromise) return value;
      {
        let timer,
          promise = Promise.create();
        const cb = (_) => {
          ((value = AppState.get(key)),
            void 0 !== value && (clearTimeout(timer), promise.resolve(value), Render.stop(cb)));
        };
        return (
          Render.start(cb, 24),
          Hydra.LOCAL &&
            (timer = _this.delayedCall((_) => {
              console.warn(`$get ${key} has timed out after 5 seconds`);
            }, 5e3)),
          promise
        );
      }
    }),
    _this.state ||
      Object.defineProperty(_this, "state", {
        set: function (v) {
          throw "Don't override state!";
        },
        get: function () {
          return createState();
        },
      }),
    (this.createUIL = function () {
      let input = InputUIL.create.apply(this, arguments),
        appState = AppState.createLocal();
      arguments[arguments.length - 1] == UIL.cms && (input.CMS = !0);
      let promise = Promise.create();
      return (
        (appState.ready = (_) => promise),
        (input.onUpdate = (key) => {
          let val = input.get(key);
          (isNaN(val) || (val = Number(val)),
            appState.set(key, val),
            promise &&
              defer((_) => {
                (promise?.resolve(), (promise = null));
              }));
        }),
        [input, appState]
      );
    }),
    (this.requestData = Data.makeRequest),
    (this.fulfillDataRequest = Data.request),
    this._bindOnDestroy((_) => {
      (_state?.destroy?.(), AppState.clearKeysMatching(_this.fragName + "/"));
    }),
    (this.gl = window.$gl),
    (this.glText = window.$glText),
    (this.createState = createState),
    (this.createFragment = this.initClass),
    (_this.waitLayers = async (_) => {
      (_this.parent.layout?.getAllLayers &&
        (_this.layers = await _this.parent.layout.getAllLayers()),
        _this.parent?.getAllLayers && (_this.layers = await _this.parent.getAllLayers()));
    }));
}),
