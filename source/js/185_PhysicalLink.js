Class(function PhysicalLink(_id) {
  const _this = this;
  var _events = {},
    _globalEvents = {},
    _globalLinks = [];
  ((this.initLink = function (id) {
    ((_id = id), PhysicalSync.createInstanceLink(_this, id));
  }),
    (this.bindLink = function (obj, id) {
      if (obj instanceof GLUIObject) {
        let gluiObject = obj;
        ((obj = new Group()),
          _this.startRender((_) => {
            let stage = _this.stage || Stage;
            _id
              ? ((gluiObject.x = obj.position.x * stage.width),
                (gluiObject.y = obj.position.y * stage.height))
              : ((obj.position.x = gluiObject.x / stage.width),
                (obj.position.y = gluiObject.y / stage.height));
          }));
      }
      _id ? PhysicalSync.createRemoteLink(obj, _id, id) : PhysicalSync.createLocalLink(obj, id);
    }),
    (this.bindEvent = function (name, callback) {
      ((_events[name] = callback), PhysicalSync.createRemoteEvent(name, _id, callback));
    }),
    (this.bindGlobal = function (obj, id) {
      (PhysicalSync.createGlobalLink(obj, id), _globalLinks.push(id));
    }),
    (this.bindGlobalEvent = function (name, callback) {
      (PhysicalSync.createGlobalEvent(name, callback), (_globalEvents[name] = callback));
    }),
    (this.fireEvent = function (name, data = {}) {
      (PhysicalSync.fireLocalEvent(name, data),
        _events[name] && _events[name](data),
        _globalEvents[name] && _globalEvents[name](data));
    }),
    (this.destroyLink = function () {
      (PhysicalSync.deleteInstanceLink(_id),
        _globalLinks.forEach((id) => PhysicalSync.deleteGlobalLink(id)));
      for (let key in _globalEvents) PhysicalSync.deleteGlobalEvent(key);
    }),
    defer((_) => {
      _this &&
        _this._bindOnDestroy &&
        _this._bindOnDestroy((_) => {
          _this.destroyLink();
        });
    }),
    _id && _this.initLink(_id));
}),
