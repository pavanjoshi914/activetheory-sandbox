Class(
  function GLText({
    font: font,
    italic: italic = !1,
    bold: bold = !1,
    text: text,
    width: width = 1 / 0,
    align: align = "left",
    size: size = 1,
    direction: direction = "ltr",
    letterSpacing: letterSpacing = 0,
    lineHeight: lineHeight = 1,
    wordSpacing: wordSpacing = 0,
    wordBreak: wordBreak = !1,
    langBreak: langBreak = !1,
    paragraphSpacing: paragraphSpacing = 1,
    indent: indent = 0,
    color: color = new Color("#000000"),
    alpha: alpha = 1,
    shader: shader = "DefaultText",
    customCompile: customCompile = !1,
  }) {
    const _this = this;
    var _override,
      _promise = Promise.create();
    const config = GLText.FONT_CONFIG[font];
    function overrideParams() {
      if (GLText.overrideParams) {
        _override = {
          letterSpacing: letterSpacing,
          size: size,
          wordSpacing: wordSpacing,
          lineHeight: lineHeight,
        };
        let obj = GLText.overrideParams({
          letterSpacing: letterSpacing,
          size: size,
          wordSpacing: wordSpacing,
          lineHeight: lineHeight,
        });
        ((letterSpacing = obj.letterSpacing),
          (size = obj.size),
          (wordSpacing = obj.wordSpacing),
          (lineHeight = obj.lineHeight));
      }
    }
    function resetOverride() {
      _override &&
        ((letterSpacing = _override.letterSpacing),
        (size = _override.size),
        (wordSpacing = _override.wordSpacing),
        (lineHeight = _override.lineHeight));
    }
    (!(function init() {
      (overrideParams(),
        (_this.charLength = text.length),
        (_this.text = new GLTextGeometry({
          font: font,
          italic: italic,
          bold: bold,
          text: text,
          width: width,
          align: align,
          direction: direction,
          wordSpacing: wordSpacing,
          letterSpacing: letterSpacing,
          paragraphSpacing: paragraphSpacing,
          size: size,
          lineHeight: lineHeight,
          wordBreak: wordBreak,
          langBreak: langBreak,
          config: config,
          indent: indent,
        })),
        (_this.string = text),
        resetOverride(),
        _this.text.loaded.then(
          ({
            buffers: buffers,
            texture: texture,
            textureBold: textureBold,
            textureItalic: textureItalic,
            height: height,
            numLines: numLines,
          }) => {
            ((_this.texture = texture),
              bold && (_this.textureBold = textureBold),
              italic && (_this.textureItalic = textureItalic),
              (_this.shader = new Shader(shader, {
                tMap: { value: _this.texture, ignoreUIL: !0 },
                tMapBold: {
                  value: _this.textureBold || Utils3D.getEmptyTexture(),
                  ignoreUIL: !0,
                },
                tMapItalic: {
                  value: _this.textureItalic || Utils3D.getEmptyTexture(),
                  ignoreUIL: !0,
                },
                uColor: { value: color, ignoreUIL: !0 },
                uAlpha: { value: alpha, ignoreUIL: !0 },
                transparent: !0,
                customCompile: Utils.uuid(),
              })),
              _this.onCreateShader && _this.onCreateShader(_this.shader),
              (function createGeometry(buffers) {
                ((_this.geometry = new Geometry()),
                  _this.geometry.addAttribute(
                    "position",
                    new GeometryAttribute(buffers.position, 3),
                  ),
                  _this.geometry.addAttribute("uv", new GeometryAttribute(buffers.uv, 2)),
                  _this.geometry.addAttribute("local", new GeometryAttribute(buffers.local, 2)),
                  _this.geometry.addAttribute(
                    "animation",
                    new GeometryAttribute(buffers.animation, 3),
                  ),
                  _this.geometry.addAttribute("weight", new GeometryAttribute(buffers.weight, 1)),
                  _this.geometry.setIndex(new GeometryAttribute(buffers.index, 1)),
                  (_this.geometry.boundingBox = buffers.boundingBox),
                  (_this.geometry.boundingSphere = buffers.boundingSphere),
                  (_this.geometry.letterCount = buffers.letterCount + 1),
                  (_this.geometry.wordCount = buffers.wordCount + 1),
                  (_this.geometry.lineCount = buffers.lineCount + 1));
              })(buffers),
              (_this.mesh = new Mesh(_this.geometry, _this.shader)),
              (_this.height = height),
              _promise.resolve());
          },
        ));
    })(),
      void 0 === font && console.log(font, text),
      (this.destroy = function () {
        _this.mesh && _this.mesh.destroy && _this.mesh.destroy();
      }),
      (this.ready = this.loaded =
        function () {
          return _promise;
        }),
      (this.centerY = function () {
        ((_this.mesh.position.y = 0.5 * _this.height), (_this.needsCenterY = !0));
      }),
      (this.bottomY = function () {
        ((_this.mesh.position.y = _this.height), (_this.needsBottomY = !0));
      }),
      (this.resize = function (options) {
        return this.setText(text, options);
      }),
      (this.tweenColor = function (c, time = 300, ease = "easeOutCubic") {
        c && color.tween(c, time, ease);
      }),
      (this.setColor = function (c) {
        c && color.set(c);
      }),
      (this.setText = function (txt, options) {
        if (
          (text != txt ||
            !(function match(options) {
              return (
                !options ||
                (options.font == font &&
                  options.italic == italic &&
                  options.bold == bold &&
                  options.width == width &&
                  options.align == align &&
                  options.direction == direction &&
                  !(options.wordSpacing > 0 && options.wordSpacing != wordSpacing) &&
                  options.letterSpacing == letterSpacing &&
                  options.paragraphSpacing == paragraphSpacing &&
                  options.size == size &&
                  options.indent == indent &&
                  options.lineHeight == lineHeight &&
                  !(
                    (!0 === options.wordBreak && !options.wordBreak) ||
                    (0 == options.wordBreak && options.wordBreak)
                  ))
              );
            })(options)) &&
          (text = txt)
        )
          return (
            (function setVars(options) {
              ((font = options.font || font),
                (bold = options.bold || bold),
                (italic = options.italic || italic),
                (width = options.width || width),
                (align = options.align || align),
                (wordSpacing = options.wordSpacing || wordSpacing),
                (letterSpacing = options.letterSpacing || letterSpacing),
                (paragraphSpacing = options.paragraphSpacing || paragraphSpacing),
                (size = options.size || size),
                (lineHeight = options.lineHeight || lineHeight),
                (wordBreak = options.wordBreak || wordBreak),
                (langBreak = options.langBreak || langBreak),
                (direction = options.direction || direction),
                (indent = options.indent || indent));
            })(options || {}),
            overrideParams(),
            (_this.string = text),
            (_this.charLength = text.length),
            (_this.text = new GLTextGeometry({
              font: font,
              italic: italic,
              bold: bold,
              text: text,
              width: width,
              align: align,
              direction: direction,
              wordSpacing: wordSpacing,
              letterSpacing: letterSpacing,
              paragraphSpacing: paragraphSpacing,
              size: size,
              lineHeight: lineHeight,
              wordBreak: wordBreak,
              langBreak: langBreak,
              config: config,
              indent: indent,
            })),
            resetOverride(),
            (_promise = Promise.create()),
            _this.text.loaded.then(({ buffers: buffers, height: height }) => {
              (!(function updateGeometry(buffers) {
                (_this.geometry.attributes.position.setArray(buffers.position),
                  _this.geometry.attributes.uv.setArray(buffers.uv),
                  _this.geometry.attributes.animation.setArray(buffers.animation),
                  _this.geometry.attributes.weight.setArray(buffers.weight),
                  (_this.geometry.index = buffers.index),
                  (_this.geometry.indexNeedsUpdate = !0),
                  (_this.geometry.boundingBox = buffers.boundingBox),
                  (_this.geometry.boundingSphere = buffers.boundingSphere),
                  (_this.geometry.letterCount = buffers.letterCount + 1),
                  (_this.geometry.wordCount = buffers.wordCount + 1),
                  (_this.geometry.lineCount = buffers.lineCount + 1));
              })(buffers),
                (_this.height = height),
                _this.needsCenterY && _this.centerY(),
                _this.needsBottomY && _this.bottomY(),
                _promise.resolve());
            }),
            _promise
          );
      }),
      (this.getData = function () {
        return {
          font: font,
          italic: italic,
          bold: bold,
          text: text,
          width: width,
          align: align,
          direction: direction,
          wordSpacing: wordSpacing,
          letterSpacing: letterSpacing,
          paragraphSpacing: paragraphSpacing,
          size: size,
          lineHeight: lineHeight,
          wordBreak: wordBreak,
          langBreak: langBreak,
          color: color,
          indent: indent,
        };
      }));
  },
  (_) => {
    GLText.FONT_CONFIG = {};
  },
),
