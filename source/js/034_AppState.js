  Class(function AppState(_default) {
    ((this.map = new Map()), (this.bindings = new Map()), _default && this.setAll(_default));
    const prototype = AppState.prototype;
    void 0 === prototype.set &&
      ((prototype.set = function (key, value, force) {
        if (this.readonly) return console.warn("This AppState is locked and can not make changes");
        (this.map.set(key, value), this.onUpdate && this.onUpdate(key, value));
        let array = this.bindings.get(key);
        if (array) {
          let len = array.length;
          for (let i = 0; i < len; i++) {
            let b = array[i];
            b && b.update
              ? b.update(key, value, force)
              : (array.splice(i, 1), (i -= 1), (len = array.length));
          }
        }
      }),
      (prototype.get = function (key) {
        return this.map.get(key);
      }),
      (prototype.getMap = function () {
        return this.map;
      }),
      (prototype.toJSON = function () {
        return Object.fromEntries(this.map);
      }),
      (prototype.bind = function (keys, ...rest) {
        const _this = this;
        if (!rest.length) return { state: _this, key: keys };
        Array.isArray(keys) || (keys = [keys]);
        const obj = 1 === rest.length ? rest[0] : rest;
        let binding = new StateBinding(keys, obj, this);
        return (
          keys.forEach((key) => {
            _this.bindings.has(key)
              ? _this.bindings.get(key).push(binding)
              : _this.bindings.set(key, [binding]);
            let value = _this.map.get(key);
            void 0 !== value && binding.update(key, value);
          }),
          binding
        );
      }),
      (prototype.createLocal = function (obj, fixProps) {
        if (fixProps)
          for (let key in obj) {
            let val = obj[key];
            ("true" === val && (obj[key] = !0),
              "false" === val && (obj[key] = !1),
              isNaN(val) || (obj[key] = Number(val)));
          }
        let appState = new AppState(obj);
        return new Proxy(appState, {
          set: (target, property = "", value) => (
            property.includes(["origin", "onUpdate"])
              ? (appState[property] = value)
              : appState.set(property, value),
            !0
          ),
          get: (target, property) => (target[property] ? target[property] : appState.get(property)),
        });
      }),
      (prototype.setAll = function (obj) {
        const _this = this;
        for (let key in obj) _this.set(key, obj[key]);
      }),
      (prototype.lock = function () {
        this.readonly = !0;
      }),
      (prototype.unlock = function () {
        this.readonly = !1;
      }),
      (prototype.clearKeysMatching = function (str) {
        let keys = this.map.keys();
        for (let key of keys) key.startsWith(str) && this.map.delete(key);
      }),
      (prototype.isAppState = !0));
  }, "static");
  class StateBinding {
    constructor(_keys, _obj, _ref) {
      if (
        ((this._keys = _keys),
        (this._obj = _obj),
        (this._string = ""),
        (this._oldValue = ""),
        (this._type = ""),
        (this._bindingLookup = ""),
        this._onDestroy,
        (this._ref = _ref),
        void 0 === iGLUI && (iGLUI = !!window.GLUI),
        _obj instanceof HTMLElement)
      )
        ("INPUT" == _obj.nodeName ? (this._string = _obj.value) : (this._string = _obj.innerText),
          (this._type = "HTMLElement"));
      else if (_obj instanceof DOMAttribute)
        ((this._string = _obj.value),
          (this._name = _obj.name),
          (this._belongsTo = _obj.belongsTo),
          (this._bindingLookup = _obj.bindingLookup),
          (this._type = "DOMAttribute"));
      else if ("function" == typeof Sprite && _obj instanceof Sprite)
        ((this._string = _obj.id), (this._type = "Sprite"));
      else if (_obj instanceof HydraObject)
        ("input" == _obj._type ? (this._string = _obj.val()) : (this._string = _obj.text()),
          (this._type = "HydraObject"));
      else if (iGLUI && _obj instanceof GLUIText)
        ((this._string = _obj.getTextString()), (this._type = "GLUIText"));
      else if (
        (_obj.createLocal && (this._type = "appState"),
        _obj.onStateChange && (this._type = "class"),
        "function" == typeof _obj && (this._type = "function"),
        Array.isArray(_obj) && _obj.every((el) => "function" == typeof el))
      ) {
        this._type = "piped";
        const lastFunctionInChain = this._obj.pop();
        ((this._operators = this._obj), (this._obj = lastFunctionInChain), (this._count = 0));
      }
    }
    parse(key, value) {
      if (!this._string || !this._string.includes("@[")) return value;
      const _this = this;
      let string = this._string;
      return (
        this._keys.forEach((key) => {
          string = string.replace(`@[${key}]`, _this._ref.get(key));
        }),
        string
      );
    }
    async operateOnValue(value) {
      return await this._operators.reduce(async (prev, fn) => {
        const prevResolved = await prev;
        return (await fn)(prevResolved, this._count++, this);
      }, value);
    }
    update(key, value, force) {
      let newValue = this.parse(key, value);
      if (!(newValue !== this._oldValue || (value && value.push) || force)) return;
      let oldValue = this._oldValue;
      this._oldValue = newValue;
      try {
        switch (this._type) {
          case "HTMLElement":
            "input" == this._obj._type
              ? (this._obj.value = newValue)
              : (this._obj.innerText = newValue);
            break;
          case "DOMAttribute":
            this._obj.belongsTo.setAttribute(
              this._obj.name,
              this._obj.value.replace(this._obj.bindingLookup, newValue),
            );
            break;
          case "Sprite":
            this._obj.id = newValue;
            break;
          case "HydraObject":
            "input" == this._obj._type ? this._obj.val(newValue) : this._obj.text(newValue);
            break;
          case "GLUIText":
            this._obj.setText(newValue);
            break;
          case "function":
            this._obj(value, oldValue);
            break;
          case "piped":
            this.operateOnValue(value).then(
              (val) => this._obj(val),
              (reject) => null,
            );
            break;
          case "class":
            this._obj.onStateChange(value);
            break;
          case "appState":
            this._obj.set(key, value);
        }
      } catch (err) {
        throw (
          console.error(
            "AppState binding failed to execute. You should probably be using _this.bindState instead",
          ),
          console.error(err),
          err
        );
      }
      return !0;
    }
    _bindOnDestroy(cb) {
      (this._onDestroy || (this._onDestroy = []), this._onDestroy.push(cb));
    }
    destroy() {
      (this._onDestroy && this._onDestroy.forEach((cb) => cb()),
        this._keys.forEach((key) => {
          let array = this._ref.bindings.get(key);
          if (array)
            for (let i = 0; i < array.length; i++) {
              array[i] === this && (array.splice(i, 1), (i -= 1));
            }
        }),
        Utils.nullObject(this));
    }
  }
  window.StateBinding = StateBinding;
}
(Class(function AppStateOperators(_default) {
  (Inherit(this, Component),
    (this.map = (fn) => (value) => fn(value)),
    (this.tap = (fn) => (value) => (fn(value), value)),
    (this.filter = (fn) => (value, emittedCount) =>
      fn(value, emittedCount) ? value : Promise.reject()),
    (this.skip = (skipCount) => this.filter((_, emittedCount) => skipCount <= emittedCount)),
    (this.untilDestroyed = (ctx) => {
      let checked = !1;
      return (value, _, binding) => (
        checked ||
          ((checked = !0),
          ctx._bindOnDestroy((_) => {
            (Hydra.LOCAL && console.log("binding destroyed "), binding.destroy?.());
          })),
        value
      );
    }));
}, "static"),
