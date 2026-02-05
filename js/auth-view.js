(function () {
  "use strict";

  window.Polymai = window.Polymai || {};

  function setBtnLoading(btn, isLoading, labelWhenIdle) {
    if (!btn) return;
    btn.disabled = !!isLoading;
    btn.textContent = isLoading ? "Arbetar…" : labelWhenIdle;
  }

  function setAuthMode(mode) {
    var tabIn = document.getElementById("auth-tab-signin");
    var tabUp = document.getElementById("auth-tab-signup");
    var panelIn = document.getElementById("auth-panel-signin");
    var panelUp = document.getElementById("auth-panel-signup");
    if (!tabIn || !tabUp || !panelIn || !panelUp) return;

    var isIn = mode === "signin";
    tabIn.setAttribute("aria-selected", isIn ? "true" : "false");
    tabUp.setAttribute("aria-selected", isIn ? "false" : "true");

    if (isIn) {
      panelIn.removeAttribute("hidden");
      panelUp.setAttribute("hidden", "hidden");
      var first = document.getElementById("auth-email");
      if (first) first.focus();
    } else {
      panelUp.removeAttribute("hidden");
      panelIn.setAttribute("hidden", "hidden");
      var firstUp = document.getElementById("signup-email");
      if (firstUp) firstUp.focus();
    }
  }

  function initAuthSwitcher() {
    var tabIn = document.getElementById("auth-tab-signin");
    var tabUp = document.getElementById("auth-tab-signup");
    if (!tabIn || !tabUp) return;

    function onKeyDown(e) {
      var key = e.key;
      if (key === "ArrowLeft" || key === "ArrowRight" || key === "Home" || key === "End") {
        e.preventDefault();
        var target = null;
        if (key === "Home") target = tabIn;
        if (key === "End") target = tabUp;
        if (key === "ArrowLeft") target = tabIn;
        if (key === "ArrowRight") target = tabUp;
        if (target) target.focus();
      }
    }

    tabIn.addEventListener("click", function () {
      if (window.Polymai.uiStatus) window.Polymai.uiStatus.clearAuth();
      setAuthMode("signin");
    });
    tabUp.addEventListener("click", function () {
      if (window.Polymai.uiStatus) window.Polymai.uiStatus.clearAuth();
      setAuthMode("signup");
    });

    tabIn.addEventListener("keydown", onKeyDown);
    tabUp.addEventListener("keydown", onKeyDown);

    setAuthMode("signin");
  }

  function initSignIn() {
    var form = document.getElementById("sign-in-form");
    var email = document.getElementById("auth-email");
    var password = document.getElementById("auth-password");
    var btn = document.getElementById("btn-sign-in");
    if (!form || !email || !password || !btn) return;

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (window.Polymai.uiStatus) window.Polymai.uiStatus.clearAuth();

      var em = (email.value || "").trim();
      var pw = (password.value || "").trim();
      if (!em || !pw) return;

      try {
        setBtnLoading(btn, true, "Logga in");
        var c = window.Polymai.supabase.getClient();
        var res = await c.auth.signInWithPassword({ email: em, password: pw });
        if (res.error) throw res.error;
        if (window.Polymai.uiStatus) window.Polymai.uiStatus.okAuth("Inloggad.");
      } catch (err) {
        if (window.Polymai.uiStatus) window.Polymai.uiStatus.errorAuth("Kunde inte logga in: " + (err && err.message ? err.message : "Okänt fel"));
      } finally {
        setBtnLoading(btn, false, "Logga in");
      }
    });
  }

  function initSignUp() {
    var form = document.getElementById("sign-up-form");
    var email = document.getElementById("signup-email");
    var password = document.getElementById("signup-password");
    var password2 = document.getElementById("signup-password-2");
    var btn = document.getElementById("btn-sign-up");

    if (!form || !email || !password || !password2 || !btn) return;

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (window.Polymai.uiStatus) window.Polymai.uiStatus.clearAuth();

      var em = (email.value || "").trim();
      var pw = (password.value || "").trim();
      var pw2 = (password2.value || "").trim();
      if (!em || !pw || !pw2) return;

      if (pw !== pw2) {
        if (window.Polymai.uiStatus) window.Polymai.uiStatus.errorAuth("Lösenorden matchar inte.");
        return;
      }

      try {
        setBtnLoading(btn, true, "Skapa konto");
        var c = window.Polymai.supabase.getClient();
        var res = await c.auth.signUp({ email: em, password: pw });
        if (res.error) throw res.error;

        if (res.data && res.data.session) {
          if (window.Polymai.uiStatus) window.Polymai.uiStatus.okAuth("Kontot skapades och du är inloggad.");
        } else {
          if (window.Polymai.uiStatus) window.Polymai.uiStatus.okAuth("Kontot skapades. Kontrollera din e-post om bekräftelse krävs.");
        }
      } catch (err) {
        if (window.Polymai.uiStatus) window.Polymai.uiStatus.errorAuth("Kunde inte skapa konto: " + (err && err.message ? err.message : "Okänt fel"));
      } finally {
        setBtnLoading(btn, false, "Skapa konto");
      }
    });
  }

  function initSignOut() {
    var btn = document.getElementById("btn-logout");
    if (!btn) return;

    btn.addEventListener("click", async function () {
      try {
        if (window.Polymai.uiStatus) window.Polymai.uiStatus.clearApp();
        btn.disabled = true;
        var c = window.Polymai.supabase.getClient();
        var res = await c.auth.signOut();
        if (res.error) throw res.error;
      } catch (err) {
        if (window.Polymai.uiStatus) window.Polymai.uiStatus.errorApp("Kunde inte logga ut: " + (err && err.message ? err.message : "Okänt fel"));
      } finally {
        btn.disabled = false;
      }
    });
  }

  window.Polymai.authView = {
    init: function () {
      initAuthSwitcher();
      initSignIn();
      initSignUp();
      initSignOut();
    }
  };
})();