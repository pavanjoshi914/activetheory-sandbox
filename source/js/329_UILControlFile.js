Class(function UILControlFile(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, UILControl),
    Inherit(_this, XComponent),
    (_this.fragName = "UILControlFile"),
    (_this.contexts = "UILControl"),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      _this.initClass(FragUIHelper, {
        _type: "UI",
        refName: "unnamed",
        children: [
          {
            className: "form-group",
            _type: "div",
            refName: "unnamed",
            children: [
              {
                id: "$state.id",
                _type: "label",
                _innerText: "$state.label",
                refName: "unnamed",
                children: [],
              },
              {
                className: "content",
                _type: "div",
                refName: "unnamed",
                children: [
                  {
                    title: "$state.fileUrl",
                    _type: "div",
                    refName: "previewImage",
                    children: [],
                  },
                  {
                    type: "text",
                    id: "geometry-text-input",
                    ariaLabelledBy: "$state.id",
                    placeholder: "$state.placeholder",
                    _type: "input",
                    refName: "inputText",
                    children: [],
                  },
                  {
                    type: "file",
                    id: "$state.inputFileId",
                    ariaLabelledBy: "$state.id",
                    _type: "input",
                    refName: "inputFile",
                    children: [],
                  },
                  {
                    _type: "button",
                    _innerText: "Select File",
                    refName: "inputButton",
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      }),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      (_this.params = Object.assign({}, { id: _this.params }, { options: restArgs[0] })),
      _this.state.set("id", _this.params.id),
      _this.state.set("inputFileId", _this.params.id + "-inputFile"),
      _this.state.set("inputTextId", _this.params.id + "-inputText"),
      _this.state.set("placeholder", _this.params.options.relative));
    const ogValues = {
      src: _this.params.options.src || "",
      relative: _this.params.options.relative || "",
      prefix: _this.params.options.prefix || "",
      filename: _this.params.options.filename || "",
    };
    function togglePreviewImage() {
      _this.state.hasFile ? _this.previewImage.show() : _this.previewImage.hide();
    }
    function setPreviewImage() {
      _this.element.div.style.setProperty(
        "--preview-background",
        `url(${_this.state.get("fileUrl")})`,
      );
    }
    async function inputFileChange(event) {
      let file = event.target.files[0];
      (_this.state.set("hasFile", !0),
        (_this.value.filename = file.name),
        (_this.value.relative = (function getRelative() {
          return _this.inputText.div.value.includes(_this.value.prefix)
            ? _this.inputText.div.value.replace(_this.value.prefix, "")
            : _this.inputText.div.value;
        })()),
        (_this.value.src = (function getSrc() {
          return _this.value.filename && _this.value.filename.includes("http")
            ? _this.value.filename
            : `${_this.value.prefix ? _this.value.prefix + "/" : ""}${_this.value.relative ? _this.value.relative + "/" : ""}${_this.value.filename}`;
        })()),
        _this.finish());
    }
    async function inputTextChange(event) {
      event.target.value &&
        (_this.inputText.val().includes(["World", "SceneLayout"]),
        (_this.value = { src: "", relative: _this.inputText.val(), prefix: "", filename: "" }),
        _this.finish());
    }
    ((_this.value = Object.assign({}, ogValues)),
      _this.inputFile.classList().add("sr-only"),
      _this.inputButton.classList().add("small"),
      _this.init(_this.params.id, _this.params.options),
      togglePreviewImage(),
      (function toggleTextInput() {
        _this.inputText.show();
      })(),
      (function initListeners() {
        (_this.inputButton.click(() => _this.inputFile.div.click()),
          _this.inputFile.bind("change", inputFileChange),
          _this.inputText.bind("change", inputTextChange),
          _this.bindState(_this.state, "fileUrl", setPreviewImage),
          _this.bindState(_this.state, "hasFile", togglePreviewImage));
      })(),
      (_this.onInit = () => {
        _this.value &&
          _this.value.src &&
          (_this.state.set("hasFile", !0),
          _this.state.set("fileUrl", _this.value.src),
          (_this.inputText.div.value = _this.value.filename));
      }),
      (_this.force = function (value, isClipboard) {}),
      (_this.onDestroy = function () {}),
      _this.element.goob(
        "\n    & {}\n\n    .path {\n        margin-bottom: var(--spacing-small);\n    }\n\n    .content {\n        display: flex;\n        flex-direction: column;\n        gap: var(--spacing-small);\n    }\n\n    .previewImage {\n        background-image: var(--preview-background);\n        background-size: cover;\n        background-position: center;\n        background-repeat: no-repeat;\n        width: 100%;\n        aspect-ratio: 16 / 9;\n        display: none;\n    }\n",
      ));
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
