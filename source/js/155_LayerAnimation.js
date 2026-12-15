Class(function LayerAnimation(_mesh, _shader, _group, _input) {
  Inherit(this, Component);
  const _this = this;
  var _config,
    _active,
    _hierarchy,
    _map = {};
  (!(async function () {
    ((_mesh.animation = _this),
      (function initConfig() {
        ((_config = InputUIL.create(_input.prefix + "anim", _group)).setLabel("Animation Files"),
          _config.add("path"),
          _config.addTextarea("jsonFiles"));
      })(),
      await (async function initFiles() {
        let path = `assets/geometry/${_config.get("path")}/`,
          files = _config.get("jsonFiles").split("\n"),
          load = files.map((f) => path + f + ".json").map((path) => get(path)),
          data = await Promise.all(load);
        for (let i = 0; i < files.length; i++) _map[files[i]] = data[i];
        _active = files[0];
      })(),
      (async function initHierarchy() {
        ((_hierarchy = _this.initClass(HierarchyAnimation, _map[_active], (data) => {
          let array = [];
          for (let i = 0; i < data.length; i++) {
            data[i].name == _input.get("name") ? array.push(_mesh) : array.push(new Group());
          }
          return array;
        })),
          await _hierarchy.ready(),
          _hierarchy.update(),
          _this.flag("initialized", !0));
      })());
  })(),
    (this.play = async function (name, time, ease, delay) {
      if ((await _this.wait("initialized"), !_map[name]))
        throw "No animation file found for " + name;
      (ease || (ease = "linear"),
        time || (time = (_map[name].frames.length / _map[name].fps) * 1e3),
        (_hierarchy.data = _map[name]),
        (_active = name),
        _hierarchy.start(),
        await tween(_hierarchy, { elapsed: 1 }, time, ease, delay).promise(),
        _hierarchy.stop());
    }));
}),
