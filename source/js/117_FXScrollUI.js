Class(function FXScrollUI() {
  let fxScrollRoot,
    p = this.parent;
  for (; p;) (p.scene instanceof Scene && (fxScrollRoot = p), (p = p.parent));
  ((fxScrollRoot.scrollContainer = this.element), (this.element.visible = !1));
}),
