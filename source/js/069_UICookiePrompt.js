Class(function UICookiePrompt() {
  Inherit(this, Element);
  const _this = this,
    $this = _this.element;
  (!(async function () {})(),
    (_this.animateIn = () => {
      $this.tween({ opacity: 1 }, 300, "easeInOutCubic");
    }),
    (_this.animateOut = () => {
      $this.tween({ opacity: 0 }, 300, "easeOutCubic", () => {
        $this.hide();
      });
    }));
}, "static"),
