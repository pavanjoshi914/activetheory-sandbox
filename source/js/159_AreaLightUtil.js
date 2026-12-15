Class(function AreaLightUtil() {
  Inherit(this, Component);
  var _init,
    _loaded = Promise.create(),
    _textures = [];
  this.append = async function (shader) {
    Lighting.fallbackAreaToPoint ||
      (_init ||
        (async function load() {
          _init = !0;
          let data = await fetch(Assets.getPath("assets/images/_lighting/arealights.json")),
            json = await data.json();
          ((_textures[0] = new DataTexture(
            new Float32Array(json.LTC1),
            64,
            64,
            Texture.RGBAFormat,
            Texture.FLOAT,
          )),
            (_textures[1] = new DataTexture(
              new Float32Array(json.LTC2),
              64,
              64,
              Texture.RGBAFormat,
              Texture.FLOAT,
            )),
            _loaded.resolve());
        })(),
      (shader.uniforms.tLTC1 = { type: "t", value: null, ignoreUIL: !0 }),
      (shader.uniforms.tLTC2 = { type: "t", value: null, ignoreUIL: !0 }),
      await _loaded,
      shader.set("tLTC1", _textures[0]),
      shader.set("tLTC2", _textures[1]));
  };
}, "static"),
