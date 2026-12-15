Class(function XRConfig(_params) {
  (void 0 !== _params.mixedReality && (XRDeviceManager.mixedReality = _params.mixedReality),
    void 0 !== _params.multiview && (XRDeviceManager.multiview = _params.multiview),
    void 0 !== _params.hands &&
      (XRDeviceManager.features.push("hand-tracking"), (VRInput.useControllerHands = !0)),
    void 0 !== _params.foveation &&
      (XRDeviceManager.foveationLevel = (function () {
        switch (_params.foveation) {
          case "none":
            return null;
          case "low":
            return XRDeviceManager.FOVEATION_LEVEL_LOW;
          case "medium":
            return XRDeviceManager.FOVEATION_LEVEL_MEDIUM;
          case "high":
            return XRDeviceManager.FOVEATION_LEVEL_HIGH;
        }
      })()),
    void 0 !== _params.scaleFactor && (XRDeviceManager.scaleFactor = _params.scaleFactor),
    void 0 !== _params.framerate && (XRDeviceManager.targetFramerate = _params.framerate),
    void 0 !== _params.antialias && (XRDeviceManager.antialias = _params.antialias));
}),
