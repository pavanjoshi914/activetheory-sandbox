Class(function SplineGen() {
  Inherit(this, Component);
  const _this = this;
  var _file,
    _subdivide = 100;
  async function exec() {
    if (_this.flag("building")) return;
    _this.flag("building", !0);
    let json = await get(_file),
      array = [],
      generator = _this.initClass(Generator, json),
      data = await generator.exec();
    array = [...array, ...data];
    let output = _file.split(".js").join("-SPLINES.js");
    (Dev.writeFile(output + "?compress", array),
      alert("Conversion complete!"),
      _this.flag("building", !1));
  }
  function Generator(_data) {
    Inherit(this, Component);
    var _animation;
    const COUNT = _subdivide;
    var _groups = [];
    function connect(hierarchy) {
      let array = [];
      for (let i = 0; i < hierarchy.length; i++) {
        let group = new Group();
        (array.push(group), i > 0 && _groups.push(group));
      }
      return array;
    }
    ((_animation = this.initClass(HierarchyAnimation, _data, connect)),
      (this.exec = async function () {
        await _animation.ready();
        let results = [];
        return (
          _groups.forEach((group, index) => {
            let array = [];
            for (let i = 0; i < COUNT; i++) {
              ((_animation.elapsed = (i + 1) / COUNT), _animation.update());
              let pos = group.position.toArray();
              array.push(
                Number(pos[0].toFixed(2)),
                Number(pos[1].toFixed(2)),
                Number(pos[2].toFixed(2)),
              );
            }
            (results.push(array), console.log((index + 1) / _groups.length));
          }),
          results
        );
      }));
  }
  !(function () {
    let folder = new UILFolder("splinegen", { label: "Spline Gen", closed: !0 });
    UIL.global.add(folder);
    let number = new UILControlNumber("subdivide", { value: 100, step: 1 });
    (folder.add(number),
      number.onChange((v) => {
        ((_subdivide = v), console.log(_subdivide));
      }));
    let file = new UILControlFile("splinegen_file", { label: "File" });
    (file.onFinishChange((e) => {
      _file = e.src;
    }),
      folder.add(file));
    let button = new UILControlButton("button", {
      actions: [{ title: "Run", callback: exec }],
      hideLabel: !0,
    });
    folder.add(button);
  })();
}),
