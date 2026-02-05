(function () {
  "use strict";

  window.Polymai = window.Polymai || {};

  function setText(id, text) {
    var node = document.getElementById(id);
    if (!node) return;
    node.textContent = text || "";
  }

  window.Polymai.uiStatus = {
    okApp: function (msg) {
      setText("status-msg", msg || "");
      setText("status-err", "");
    },
    errorApp: function (msg) {
      setText("status-err", msg || "Ett fel uppstod.");
      setText("status-msg", "");
    },
    clearApp: function () {
      setText("status-msg", "");
      setText("status-err", "");
    },
    okAuth: function (msg) {
      setText("auth-status-msg", msg || "");
      setText("auth-status-err", "");
    },
    errorAuth: function (msg) {
      setText("auth-status-err", msg || "Ett fel uppstod.");
      setText("auth-status-msg", "");
    },
    clearAuth: function () {
      setText("auth-status-msg", "");
      setText("auth-status-err", "");
    }
  };
})();