  Class(function Main() {
    !(async function () {
      if ((await Device.system.detectXR(), Utils.query("performance")))
        return Performance.displayResults();
      !(function init() {
        window._PROJECT_NAME_ &&
          ((Dev.pathName = `/${window._PROJECT_NAME_}/HTML/`), (Dev.filesPath = Dev.pathName));
        if (((UnsupportedRedirect.requiresWebGL = !0), UnsupportedRedirect.unsupported()))
          return void window.location.replace(window._UNSUPPORTED_PAGE_);
        if ((GLUI.init(), window.location.search.includes("p=")))
          return AssetLoader.loadAssets(Assets.list().filter(["uil", "shaders"])).then(
            Playground.instance,
          );
        Container.instance();
      })();
    })();
  }));
window._MINIFIED_ = true;
window._BUILT_ = true;
