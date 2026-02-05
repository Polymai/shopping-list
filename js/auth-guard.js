(function () {
  "use strict";

  window.Polymai = window.Polymai || {};

  function setAuthState(isIn) {
    document.body.setAttribute("data-auth", isIn ? "in" : "out");
  }

  async function applyInitialState() {
    var session = await window.Polymai.supabase.getSession();
    setAuthState(!!session);
    if (session && window.Polymai.shoppingItems) {
      await window.Polymai.shoppingItems.refresh();
    }
  }

  function onAuthChange() {
    var c = window.Polymai.supabase.getClient();
    c.auth.onAuthStateChange(async function (_event, session) {
      setAuthState(!!session);
      if (session) {
        if (window.Polymai.uiStatus) window.Polymai.uiStatus.okApp("Välkommen!");
        if (window.Polymai.shoppingItems) await window.Polymai.shoppingItems.refresh();
      } else {
        if (window.Polymai.uiStatus) window.Polymai.uiStatus.clearApp();
        if (window.Polymai.shoppingItems) window.Polymai.shoppingItems.clearUI();
      }
    });
  }

  async function boot() {
    if (window.Polymai.mountsReady) await window.Polymai.mountsReady;
    if (window.Polymai.authView) window.Polymai.authView.init();
    if (window.Polymai.shoppingItems) window.Polymai.shoppingItems.init();
    await applyInitialState();
    onAuthChange();
  }

  boot();
})();