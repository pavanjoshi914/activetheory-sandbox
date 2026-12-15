Class(function UILStorage() {
  Inherit(this, Component);
  const _this = this;
  var _storage,
    _platform,
    _fs,
    _keys,
    _storeIds = [],
    _data = {},
    _dataSession = {},
    _id = window.UIL_ID || "default",
    _remote = window.UIL_REMOTE || !1;
  ((window.UIL_ID = _id = _id.replaceAll(/[^a-zA-Z0-9 _-]/g, "")),
    (this.SAVE = "uil_save"),
    (this.state = AppState.createLocal()));
  const OFFLINE_FIREBASE = Utils.query("offlineFB");
  function clearOfflineData() {
    (Storage.set("uil_update_partial", !1), Dev.writeFile("assets/data/uil-partial.json", {}));
  }
  async function init() {
    (_fs && _fs.destroy(),
      (_fs = _this.initClass(uilFile() ? UILFile : UILRemote, OFFLINE_FIREBASE)));
    let data = await _fs.load();
    if (null === data) {
      let remoteFs = _this.initClass(UILRemote),
        remoteData = await remoteFs.load();
      confirm(
        "Looks like the local uil.json has merge conflicts, do you want to sync from Firebase and resolve it?",
      )
        ? ((_data[_id] = remoteData), await write(), window.location.reload())
        : (data = {});
    }
    for (let key in data) _this.state.set(key, data[key]);
    if (
      ((_data[_id] = data),
      (_this.loaded = !0),
      !OFFLINE_FIREBASE && Storage.get("uil_update_partial") && !uilFile())
    ) {
      if (
        !confirm(
          "Looks like you have UIL data captured offline, do you want to sync it to Firebase?",
        )
      )
        return clearOfflineData();
      let data = await get("assets/data/uil-partial.json");
      for (let key in data) _this.set(key, data[key]);
      (write(!0, !0), clearOfflineData());
    }
  }
  async function write(direct, silent) {
    let prevent = !1,
      e = { prevent: (_) => (prevent = !0) };
    (_this.events.fire(_this.SAVE, e),
      (!direct && (e.wait && (await e.wait()), prevent)) ||
        (_fs.save(_dataSession, _data[_id]),
        (_dataSession = {}),
        silent ||
          (__body.css({ display: "none" }),
          _this.delayedCall(() => {
            __body.css({ display: "block" });
          }, 100))));
  }
  function uilFile() {
    return (
      !Utils.query("editMode") &&
      (!Hydra.LOCAL ||
        (!(window.Config && Config.PLATFORM_CONFIG && Utils.query("uil")) &&
          (!!Device.mobile ||
            !!OFFLINE_FIREBASE ||
            !(!window._BUILT_ || Hydra.LOCAL) ||
            !!window.AURA ||
            !!window._UIL_FILE_ ||
            (!window._FIREBASE_UIL_ && !window.UIL_ID) ||
            (!Device.detect("hydra") && !Utils.query("uil")))))
    );
  }
  (Hydra.ready(async (_) => {
    (window.Platform && Platform.isDreamPlatform && Config.PLATFORM_CONFIG
      ? (async function initLocalCached() {
          ((_fs = _this.initClass(UILFile)),
            (_data[_id] = await _fs.load()),
            (_this.loaded = !0));
        })()
      : (Hydra.LOCAL && window.Platform && window.Platform.isPlatform) || init(),
      (Utils.query("editMode") ||
        (Hydra.LOCAL &&
          window.Platform &&
          window.Platform.isDreamPlatform &&
          Utils.query("uil")) ||
        (Hydra.LOCAL &&
          !Device.mobile &&
          !window._BUILT_ &&
          (Utils.query("uil") || Device.detect("hydra")))) &&
        __window.bind("keydown", (e) => {
          (e.ctrlKey || e.metaKey) && 83 == e.keyCode && (e.preventDefault(), write());
        }));
  }),
    (this.reload = function (id, path, persist) {
      ((_this.loaded = !1),
        _platform || (_platform = _id),
        persist && _storeIds.push(id),
        (_id = id),
        (window.UIL_ID = id),
        (window.UIL_STATIC_PATH = path),
        init());
    }),
    (this.set = function (key, value) {
      if (void 0 === value)
        return console.warn(`Trying to set UILStorage with an undefined value for ${key}`);
      (_this.state.set(key, value),
        null === value
          ? (delete _data[_id][key], (_dataSession[key] = value))
          : ((_data[_id][key] = value), (_dataSession[key] = value)));
    }),
    (this.setWrite = function (key, value) {
      (this.set(key, value), write(!0));
    }),
    (this.clearMatch = function (string) {
      for (let key in _data[_id]) key.includes(string) && delete _data[_id][key];
      write(!0);
    }),
    (this.write = function (silent) {
      write(!0, silent);
    }),
    (this.get = function (key) {
      let val = _data[_id] && _data[_id][key];
      if (
        (void 0 === val && _platform && (val = _data[_platform][key]),
        void 0 === val && _storeIds)
      )
        for (let i = 0; i < _storeIds.length; i++)
          try {
            val = _data[_storeIds[i]][key];
          } catch (e) {
            val = void 0;
          }
      return val;
    }),
    (this.ready = function () {
      return _this.wait(_this, "loaded");
    }),
    (this.getKeys = function () {
      return (_keys || (_keys = Object.keys(_data[_id])), _keys);
    }),
    (this.hasData = function () {
      return !!_data[_id];
    }),
    (_this.uploadFileToRemoteBucket = async function ({ file: file, progress: progress }) {
      if (!_remote) return;
      _storage || (await Services.ready(), (_storage = Services.app().storage()));
      let filename = file.name.replace(/ /g, "_");
      const ref = _storage.ref(`_tmp/${filename}`),
        path =
          `https://storage.googleapis.com/${ref.bucket}/uploads/${_id}/${filename}`.toLowerCase(),
        metadata = { customMetadata: { id: _id, path: path, contentType: file.type } },
        result = ref.put(file, metadata);
      let exists;
      for (
        progress &&
        result.on(
          "state_changed",
          (snapshot) => {
            let _progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 95;
            progress.css({ width: _progress + "%" });
          },
          (error) => {
            (err && console.log(error), progress.css({ width: 0 }));
          },
          () => {
            progress.css({ width: 0 });
          },
        );
        !exists;
      )
        try {
          (await fetch(path).then((r) => r.ok)) && (exists = !0);
        } catch (err) {
          exists = !1;
        }
      return metadata;
    }),
    (this.parse = function (key, hint) {
      let data = _data[_id][key];
      if (void 0 === data) return null;
      if (Array.isArray(data)) {
        if (hint instanceof Vector2) return { value: new Vector2().fromArray(data) };
        if (hint instanceof Vector3) return { value: new Vector3().fromArray(data) };
        if (hint instanceof Vector4) return { value: new Vector4().fromArray(data) };
      } else if ("string" == typeof data) {
        if ("#" === data.charAt(0)) return { value: new Color(data) };
        if (!isNaN(data)) return { value: Number(data) };
      }
      return { value: data };
    }));
}, "static"),
