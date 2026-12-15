Class(function CookieBanner(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, Element),
    Inherit(_this, XComponent),
    (_this.fragName = "CookieBanner"),
    (_this.contexts = "Element"),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      _this.initClass(FragUIHelper, {
        addTo: "Stage",
        _type: "UI",
        refName: "unnamed",
        children: [
          {
            _type: "div",
            refName: "wrapper",
            children: [
              { _type: "p", refName: "text", children: [] },
              {
                _type: "div",
                refName: "buttons",
                children: [
                  {
                    "aria-label": "Accept Cookies",
                    click: "$cookiesAccept",
                    _type: "button",
                    refName: "accept",
                    children: [
                      {
                        _type: "p",
                        _innerText: "Accept Cookies",
                        refName: "textAccept",
                        children: [],
                      },
                    ],
                  },
                  {
                    "aria-label": "Reject Cookies",
                    click: "$cookiesReject",
                    _type: "button",
                    refName: "reject",
                    children: [
                      {
                        _type: "p",
                        _innerText: "Reject Cookies",
                        refName: "textReject",
                        children: [],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      }),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      (function initText() {
        let title = "Privacy Notice.",
          text = document.createTextNode(
            "Our site uses essential cookies and, with your consent, analytics cookies. Details in ",
          ),
          link = document.createElement("a");
        ((link.text = title),
          link.setAttribute("title", title),
          link.setAttribute("ariaLabel", title),
          link.setAttribute("href", "https://activetheory.notion.site/privacy"),
          link.setAttribute("target", "_blank"),
          _this.text.div.appendChild(text),
          _this.text.div.appendChild(link));
      })(),
      (_this.cookiesAccept = (_) => {
        (CookieNotice.accept(), _this.set("showCookies", !1));
      }),
      (_this.cookiesReject = (_) => {
        (CookieNotice.decline(), _this.set("showCookies", !1));
      }),
      _this.listen("Global/loadFinished", async (_) => {
        (_this.bind("showCookies", (show) => {
          show
            ? (_this.element.show(),
              _this.wrapper.css({ opacity: 0 }).tween({ opacity: 1 }, 800, "easeOutSine", 200))
            : _this.wrapper
                .css({ opacity: 1 })
                .tween({ opacity: 0 }, 400, "easeOutSine")
                .onComplete((_) => {
                  _this.element.hide();
                });
        }),
          await CookieNotice.ready(),
          _this.set("showCookies", CookieNotice.displayNotice()));
      }),
      Dev.expose("resetCookies", (_) => CookieNotice.clear()),
      _this.element.hide(),
      _this.element.goob(
        '\n    width: 100%;\n    height: 100%;\n\n    .wrapper {\n        position: fixed;\n        bottom: 40px;\n        right: 32px;\n        z-index: 999999;\n        cursor: default;\n\n        width: 370px;\n        height: 180px;\n        padding: 16px 28px 32px;\n\n        background-color: rgba(0,0,0,0.5);\n        -webkit-backdrop-filter: blur(4px);\n        backdrop-filter: blur(4px);\n        border: 2px solid rgba(255,255,255,0.3);\n        border-radius: 12px;\n\n        @media (max-width: 768px) {\n            bottom: 0;\n            left: 0;\n            right: 0;\n            width: 100%;\n            border-radius: 12px 12px 0 0;\n        }\n\n        display: flex;\n        flex-direction: column;\n        justify-content: center;\n        align-items: center;\n        gap: 16px;\n    }\n\n    .buttons {\n        width: 100%;\n        display: flex;\n        flex-direction: row;\n        justify-content: center;\n        align-items: center;\n        gap: 12px;\n    }\n\n    p, a {\n        font-family: "nbarchitekt", monospace;\n        font-size: 14px;\n        font-weight: 400;\n        line-height: 1.5;\n        margin: 6px 0;\n        white-space: pre-wrap;\n\n        @media (max-width: 768px) {\n            font-size: 14px;\n        }\n    }\n\n    p {\n        color: white;\n    }\n\n    a {\n        color: #c6c6c6;\n        pointer-events: auto;\n        cursor: pointer;\n        font-weight: 700;\n    }\n\n    button {\n        p {\n            font-size: 12px;\n            color: white;\n        }\n        cursor: pointer;\n        padding: 4px 18px;\n        border-radius: 500px;\n        border: 2px solid rgba(255,255,255,0.5);\n        transition: all 0.2s ease-out;\n\n        &:first-of-type {\n            background: #9ca5ff55;\n        }\n\n        &:last-of-type {\n            background: #00000055;\n        }\n\n        @media (hover: hover) {\n            &:hover {\n                box-shadow: 0 1px 6px #ffffff55;\n                p {\n                    font-weight: 700;\n                    text-shadow: #ffffff99 0px 0px 5px;\n                }\n\n                &:first-of-type { background: #9ca5ff22; }\n                &:last-of-type { background: #00000011; }\n            }\n        }\n    }\n    \n',
      ));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
