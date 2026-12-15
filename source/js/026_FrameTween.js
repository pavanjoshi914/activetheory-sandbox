  Class(function FrameTween(_object, _props, _time, _ease, _delay, _callback, _manual) {
    var _endValues,
      _transformEnd,
      _transformStart,
      _startValues,
      _isTransform,
      _isCSS,
      _transformProps,
      _cssTween,
      _transformTween,
      _update,
      _this = this;
    function copy(obj) {
      let newObj = {};
      for (let key in obj) "number" == typeof obj[key] && (newObj[key] = obj[key]);
      return newObj;
    }
    function clear() {
      (_object._cssTweens && _object._cssTweens.remove(_this),
        (_this.playing = !1),
        (_object._cssTween = null),
        (_object = _props = null));
    }
    function update() {
      if (
        !(function killed() {
          return _this.kill || !_object || !_object.div || !_object.css;
        })()
      ) {
        if ((_isCSS && _object.css(_props), _isTransform))
          if (_object.multiTween) {
            for (var key in _transformProps)
              "number" == typeof _transformProps[key] && (_object[key] = _transformProps[key]);
            _object.transform();
          } else _object.transform(_transformProps);
        _update && _update();
      }
    }
    function tweenComplete() {
      _this.playing &&
        (clear(),
        _callback && _callback(),
        _this.completePromise && _this.completePromise.resolve());
    }
    ((this.playing = !0),
      (_this.object = _object),
      (_this.props = _props),
      (_this.time = _time),
      (_this.ease = _ease),
      (_this.delay = _delay),
      defer(function () {
        if (_this.overrideValues) {
          let values = _this.overrideValues(_this, _object, _props, _time, _ease, _delay);
          values &&
            ((_this.props = _props = values.props || _props),
            (_this.time = _time = values.time || _time),
            (_this.ease = _ease = values.ease || _ease),
            (_this.delay = _delay = values.delay || _delay));
        }
        if (("object" == typeof _ease && (_ease = "easeOutCubic"), _object && _props)) {
          if (((_this.object = _object), "number" != typeof _time))
            throw "FrameTween Requires object, props, time, ease";
          (!(function initValues() {
            _props.math && delete _props.math;
            Device.tween.transition &&
              _object.div &&
              _object.div._transition &&
              ((_object.div.style[HydraCSS.styles.vendorTransition] = ""),
              (_object.div._transition = !1));
            ((_this.time = _time),
              (_this.delay = _delay),
              (_endValues = {}),
              (_transformEnd = {}),
              (_transformStart = {}),
              (_startValues = {}),
              _object.multiTween ||
                (void 0 === _props.x && (_props.x = _object.x),
                void 0 === _props.y && (_props.y = _object.y),
                void 0 === _props.z && (_props.z = _object.z)));
            for (var key in _props)
              if (key.includes(["damping", "spring"]))
                ((_endValues[key] = _props[key]), (_transformEnd[key] = _props[key]));
              else if (TweenManager._isTransform(key))
                ((_isTransform = !0),
                  (_transformStart[key] = _object[key] || ("scale" == key ? 1 : 0)),
                  (_transformEnd[key] = _props[key]));
              else {
                _isCSS = !0;
                var v = _props[key];
                "string" == typeof v
                  ? (_object.div.style[key] = v)
                  : "number" == typeof v &&
                    ((_startValues[key] = _object.css ? Number(_object.css(key)) : 0),
                    (_endValues[key] = v));
              }
          })(),
            (function startTween() {
              !_object._cssTween || _manual || _object.multiTween || (_object._cssTween.kill = !0);
              ((_this.time = _time),
                (_this.delay = _delay),
                _object.multiTween &&
                  (_object._cssTweens || (_object._cssTweens = []),
                  _object._cssTweens.push(_this)));
              ((_object._cssTween = _this),
                (_this.playing = !0),
                (_props = copy(_startValues)),
                (_transformProps = copy(_transformStart)),
                _isCSS &&
                  (_cssTween = tween(_props, _endValues, _time, _ease, _delay, null, _manual)
                    .onUpdate(update)
                    .onComplete(tweenComplete)));
              _isTransform &&
                (_transformTween = tween(
                  _transformProps,
                  _transformEnd,
                  _time,
                  _ease,
                  _delay,
                  null,
                  _manual,
                )
                  .onComplete(_isCSS ? null : tweenComplete)
                  .onUpdate(_isCSS ? null : update));
            })());
        }
      }),
      (this.stop = function () {
        this.playing &&
          (_cssTween && _cssTween.stop && _cssTween.stop(),
          _transformTween && _transformTween.stop && _transformTween.stop(),
          clear());
      }),
      (this.interpolate = function (elapsed) {
        (_cssTween && _cssTween.interpolate(elapsed),
          _transformTween && _transformTween.interpolate(elapsed),
          update());
      }),
      (this.getValues = function () {
        return {
          start: _startValues,
          transformStart: _transformStart,
          end: _endValues,
          transformEnd: _transformEnd,
        };
      }),
      (this.setEase = function (ease) {
        (_cssTween && _cssTween.setEase(ease), _transformTween && _transformTween.setEase(ease));
      }),
      (this.onUpdate = function () {
        return this;
      }),
      (this.onComplete = function (callback) {
        return ((_callback = callback), this);
      }),
      (this.promise = function () {
        return (
          _this.completePromise || (_this.completePromise = Promise.create()),
          _this.completePromise
        );
      }));
  }));
class DOMAttribute {
  constructor({ name: name, value: value, belongsTo: belongsTo, bindingLookup: bindingLookup }) {
    ((this.name = name),
      (this.value = value),
      (this.belongsTo = belongsTo),
      (this.bindingLookup = bindingLookup));
  }
}
class TemplateRoot {
  constructor(string, values) {
    ((this.string = string), (this.values = values));
  }
  consolidate() {
    let template = this.string;
    const consolidatedValues = {};
    for (const [marker, value] of Object.entries(this.values))
      if (value instanceof TemplateHTML) {
        const [innerTemplate, innerValues] = value.consolidate();
        ((template = template.replace(marker, innerTemplate)),
          Object.assign(consolidatedValues, innerValues));
      } else if (Array.isArray(value)) {
        let childTemplate = "";
        for (let k = 0; k < value.length; k++) {
          const [innerString, innerValue] = value[k].consolidate();
          ((childTemplate += innerString), Object.assign(consolidatedValues, innerValue));
        }
        template = template.replace(marker, childTemplate);
      } else consolidatedValues[marker] = value;
    return [template, consolidatedValues];
  }
  modifyMarkers(template, config, dataMarkers, bindings) {
    let count = 0;
    return template
      .replace(/@([a-z]+)="\{\{(hydra-[0-9]+)\}\}"/g, function (_, event, marker) {
        const dataMarker = "data-attach-event-" + count++;
        return (dataMarkers.push(dataMarker), `${dataMarker}="${event}|${marker}"`);
      })
      .replace(/\{\{hydra-[0-9]+\}\}/g, function (marker) {
        if (config[marker] && config[marker].state)
          return (bindings.push({ lookup: marker.trim() }), marker);
        if (config[marker]["@style"]) {
          const styles = config[marker]["@style"];
          if (!styles || "object" != typeof styles)
            return void console.error("@style must contain an object");
          let styleString = "";
          return (
            Object.keys(styles).forEach((prop) => {
              const kebabProp = prop.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, "$1-$2").toLowerCase();
              styleString += `${kebabProp}: ${styles[prop]};\n`;
            }),
            styleString
          );
        }
        return config[marker];
      });
  }
}
class TemplateHTML extends TemplateRoot {
  constructor(string, values) {
    super(string, values);
  }
  inflate(root, cssElement) {
    let [template, config] = this.consolidate(),
      dataMarkers = [],
      nestedComponents = [],
      bindings = new LinkedList(),
      scrollTop = root.firstChild?.scrollTop;
    const t = this.modifyMarkers(template, config, dataMarkers, bindings);
    for (; root.firstChild;) root.removeChild(root.firstChild);
    (root.flatBindings && root.flatBindings.forEach((b) => b.destroy()), (root.flatBindings = []));
    let fragment = document.createDocumentFragment(),
      newNode = DOMTemplate.parser.parseFromString(t, "text/html"),
      els = newNode.body.firstChild.querySelectorAll("*"),
      length = els.length;
    (fragment.appendChild(newNode.body.firstChild), cssElement && fragment.appendChild(cssElement));
    for (let index = length - 1; index > -1; index--) {
      let el = els[index];
      ~el.tagName.indexOf("-") && nestedComponents.push(el);
      let innerText = el.innerText,
        innerHTML = el.innerHTML,
        attributes = [...el.attributes].map((a) => ({ name: a.name, value: a.value }));
      if (~innerHTML.indexOf("<")) continue;
      let binding = bindings.start();
      for (; binding;) {
        let bindingLookup = binding.lookup;
        if (
          (attributes.forEach((attr) => {
            if (~attr?.value?.indexOf(bindingLookup)) {
              let obj = config[bindingLookup];
              const attrObject = new DOMAttribute({
                name: attr.name,
                value: el.getAttribute(attr.name),
                belongsTo: el,
                bindingLookup: bindingLookup,
              });
              root.flatBindings.push(obj.state.bind(obj.key, attrObject));
            }
          }),
          ~innerText.indexOf(bindingLookup))
        ) {
          let obj = config[bindingLookup];
          (~innerText.indexOf("@[") && (el.innerText = innerText.replace(bindingLookup, obj.key)),
            root.flatBindings.push(obj.state.bind(obj.key, el)));
        }
        binding = bindings.next();
      }
    }
    (root.appendChild(fragment),
      dataMarkers.forEach((dataMarker) => {
        const element = root.querySelector(`[${dataMarker}]`),
          dataEvent = element.getAttribute(dataMarker),
          [event, marker] = dataEvent.split("|");
        (element.removeAttribute(dataMarker),
          element.addEventListener(`${event}`, config[`{{${marker}}}`]));
      }),
      defer(() => {
        nestedComponents.forEach((template) => {
          const className = template.tagName
            .toLowerCase()
            .replace(/(^\w|-\w)/g, (str) => str.replace(/-/, "").toUpperCase());
          $(`#${template.id}`, className, !0).add(new window[className]());
        });
      }),
      scrollTop && (root.firstChild.scrollTop = scrollTop));
  }
}
class TemplateCSS extends TemplateRoot {
  constructor(string, values) {
    super(string, values);
  }
  inflate(root) {
    let [template, config] = this.consolidate(),
      bindings = new LinkedList(),
      element = document.createElement("style");
    return ((element.innerHTML = this.modifyMarkers(template, config, [], bindings)), element);
  }
}
function styleMap(object) {
  return Object.keys(object)
    .map((key) => (object[key] ? key : ""))
    .join(" ");
}
(!(function () {
  let markerID = 0;
  function makeMarker() {
    return `{{hydra-${markerID++}}}`;
  }
  function html(strings, ...values) {
    const config = {};
    let string = "";
    for (let i = 0; i < strings.length - 1; i++) {
      const marker = makeMarker();
      ((string += strings[i]), (string += marker), (config[marker] = values[i]));
    }
    return ((string += strings[strings.length - 1]), new TemplateHTML(string, config));
  }
  function css(strings, ...values) {
    const config = {};
    let string = "";
    for (let i = 0; i < strings.length - 1; i++) {
      const marker = makeMarker();
      ((string += strings[i]), (string += marker), (config[marker] = values[i]));
    }
    return ((string += strings[strings.length - 1]), new TemplateCSS(string, config));
  }
