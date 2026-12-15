Class(function DerivedState() {
  Inherit(this, Component);
  const _this = this;
  var _cb,
    _map = {};
  function update() {
    let truthy = !0;
    for (let key in _map) _map[key] || (truthy = !1);
    _cb(truthy);
  }
  ((this.bind = function (callback) {
    _cb = callback;
  }),
    (this.truthy = function (state, key, validator) {
      ("string" == typeof state && ((validator = key), (key = state), (state = null)),
        key.includes("/") || state || (key = _this.parent.fragName + "/" + key),
        (state = state || AppState),
        _this.bindState(state, key, (bool) => {
          ((_map[key] = null != validator ? validator && !!bool : !!bool), update());
        }));
    }),
    (this.eq = function (state, key, statement) {
      ("string" == typeof state && ((statement = key), (key = state), (state = null)),
        key.includes("/") || state || (key = _this.parent.fragName + "/" + key),
        (state = state || AppState),
        _this.bindState(state, key, (val) => {
          ((_map[key] = statement == val), update());
        }));
    }),
    (this.neq = function (state, key, statement) {
      ("string" == typeof state && ((statement = key), (key = state), (state = null)),
        key.includes("/") || state || (key = _this.parent.fragName + "/" + key),
        (state = state || AppState),
        _this.bindState(state, key, (val) => {
          ((_map[key] = statement != val), update());
        }));
    }));
}),
