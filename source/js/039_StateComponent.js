Class(function StateComponent() {
  const _this = this;
  let _mutationsUnsubscribers = [],
    _actionsUnsubscribers = [];
  ((this.unsubscribeMutations = function () {
    _mutationsUnsubscribers.forEach((u) => u());
  }),
    (this.unsubscribeActions = function () {
      _actionsUnsubscribers.forEach((u) => u());
    }),
    (this.unsubscribeAll = function () {
      (_this.unsubscribeMutations(), _this.unsubscribeActions());
    }),
    (this.subscribeMutation = function (store, type, fn) {
      _mutationsUnsubscribers.push(store.subscribe(type, fn));
    }),
    (this.subscribeAction = function (store, type, fn) {
      _actionsUnsubscribers.push(store.subscribeAction(type, fn));
    }),
    (this.commit = function (store, type, payload) {
      store.commit(type, payload);
    }),
    (this.dispatch = async function (store, type, payload) {
      await store.dispatch(type, payload);
    }),
    (this.getState = function (store, key) {
      return store.get(key);
    }),
    (this.watch = function (store, key, fn, callInitial = !0) {
      let hasCalled = !1;
      const callback = (params) => {
        hasCalled || callInitial ? fn(params) : (hasCalled = !0);
      };
      return _this.bindState ? _this.bindState(store, key, callback) : store.watch(key, callback);
    }),
    (this.bind = this.watch),
    "function" == typeof this._bindOnDestroy &&
      this._bindOnDestroy(() => {
        _this.unsubscribeAll();
      }));
}),
