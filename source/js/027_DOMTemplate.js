  Class(
    function DOMTemplate() {
      Inherit(this, Element);
      const _this = this;
      if (((this.data = []), Hydra.LOCAL && window.UILSocket)) {
        let name = Utils.getConstructorName(_this);
        _this.events.sub(UILSocket.JS_FILE, (e) => {
          e.file.includes(name) && (DOMTemplate.updateGlobalStyles(), _this.update());
        });
      }
      function update() {
        let cssContent;
        (_this.dynamicStyle && (cssContent = _this.dynamicStyle(css).inflate(_this.element.div)),
          _this.render?.(html).inflate?.(_this.element.div, cssContent),
          _this.postRender?.());
      }
      ((this.update = function () {
        (DOMTemplate.clearScheduled(update), DOMTemplate.schedule(update));
      }),
        (this.render = function (html) {
          throw new Error("render() needs to be overwritten.");
        }),
        (this.setSourceData = function (data) {
          ((_this.data = data), this.update(), _this.events.sub(data, Events.UPDATE, this.update));
        }),
        _this.update());
    },
    (_) => {
      DOMTemplate.parser = new DOMParser();
      const queue = [],
        worker = new Render.Worker((_) => {
          let callback = queue.shift();
          callback ? callback() : worker.pause();
        }, 2);
      var _css;
      (worker.pause(),
        (DOMTemplate.schedule = function (callback) {
          (queue.push(callback), worker.resume());
        }),
        (DOMTemplate.clearScheduled = function (callback) {
          for (let i = 0; i < queue.length; i++) {
            if (queue[i] == callback) return queue.splice(i, 1);
          }
        }),
        (DOMTemplate.updateGlobalStyles = function () {
          Utils.debounce(async (_) => {
            let css = await get(Assets.getPath("assets/css/style-scss.css"));
            (_css || (_css = $(document.head).create("DOMTemplate-hotload", "style")),
              (_css.div.innerHTML = css));
          }, 20);
        }));
    },
  );
})(),
