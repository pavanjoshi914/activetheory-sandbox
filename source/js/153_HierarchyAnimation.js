Class(function HierarchyAnimation(_data, createObjects, _isLayout) {
  Inherit(this, Object3D);
  const _this = this;
  var _objects,
    _lastElapsed = -1;
  ((this.elapsed = 0),
    (this.weight = 1),
    (this.scale = 1),
    (this.duration = 0),
    (this.loop = !1));
  const prevPos = new Vector3(),
    prevRot = new Quaternion(),
    prevScl = new Vector3(),
    nextPos = new Vector3(),
    nextRot = new Quaternion(),
    nextScl = new Vector3(),
    DEFAULT_QUAT = new Quaternion(0, 0, 0, 1),
    DEFAULT_POS = new Vector3(0, 0, 0),
    DEFAULT_SCALE = new Vector3(1, 1, 1);
  function loop() {
    _this.update();
  }
  (!(async function () {
    if ("function" != typeof createObjects)
      throw "HierarchyAnimation :: Second parameter requires callback function to create objects";
    if (
      ("string" == typeof _data &&
        (_data = await get(Assets.getPath(`assets/geometry/${_data}.json`))),
      (_objects = await createObjects(_data.hierarchy)),
      !Array.isArray(_objects))
    )
      throw "HierarchyAnimation :: Object creation function requires an array to be returned";
    (!(function nestObjects() {
      try {
        if (_data.hierarchy.length != _objects.length)
          throw "HierarchyAnimation :: Number of objects in hierarchy does not match number of objects created.";
        _data.hierarchy.forEach((d, i) => {
          if (d.parent > -1) {
            "null" != _data.hierarchy[Number(d.parent)].name &&
              _objects[d.parent].add(_objects[i]);
          } else "null" != d.name && _this.add(_objects[i]);
        });
      } catch (e) {
        throw (
          console.error(
            "HierarchyAnimation :: Could not successfully nest objects -- check your names!",
          ),
          e
        );
      }
    })(),
      (_this.duration = _data.frames.length),
      (_this.fps = _data.fps));
  })(),
    (this.update = function (totalWeight = 1, isSet) {
      if (!_objects) return;
      const weight = isSet ? 1 : _this.weight / totalWeight,
        elapsed = Math.clamp(_this.elapsed, 0, 0.99) * _this.duration;
      if (Math.abs(elapsed - _lastElapsed) < 0.001) return;
      _lastElapsed = elapsed;
      const floorFrame = Math.floor(elapsed),
        blend = elapsed - floorFrame,
        prevKey = _data.frames[floorFrame],
        nextKey = _data.frames[_this.loop ? (floorFrame + 1) % _this.duration : floorFrame + 1];
      prevKey &&
        nextKey &&
        _objects.forEach((object, i) => {
          (prevPos.fromArray(prevKey.position, 3 * i).multiplyScalar(_this.scale),
            prevRot.fromArray(prevKey.quaternion, 4 * i),
            prevScl.fromArray(prevKey.scale, 3 * i),
            nextPos.fromArray(nextKey.position, 3 * i).multiplyScalar(_this.scale),
            nextRot.fromArray(nextKey.quaternion, 4 * i),
            nextScl.fromArray(nextKey.scale, 3 * i),
            prevPos.lerp(nextPos, blend, !1),
            prevRot.slerp(nextRot, blend, !1),
            prevScl.lerp(nextScl, blend, !1),
            _isLayout
              ? (prevPos.equals(DEFAULT_POS) || object.position.lerp(prevPos, weight, !1),
                prevRot.equals(DEFAULT_QUAT) || object.quaternion.slerp(prevRot, weight, !1),
                prevScl.equals(DEFAULT_SCALE) || object.scale.lerp(prevScl, weight, !1))
              : (object.position.lerp(prevPos, weight, !1),
                object.quaternion.slerp(prevRot, weight, !1),
                object.scale.lerp(prevScl, weight, !1)));
        });
    }),
    (this.start = function () {
      _this.startRender(loop);
    }),
    (this.stop = function () {
      _this.stopRender(loop);
    }),
    (this.ready = function () {
      return _this.wait(_this, "duration");
    }),
    this.set("data", (data) => {
      ((_data = data),
        (_this.duration = _data.frames.length),
        (_this.fps = _data.fps),
        (_this.elapsed = 0));
    }));
}),
