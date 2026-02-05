(function () {
  "use strict";

  window.Polymai = window.Polymai || {};
  var mounts = [
    { id: "app-shell", fragment: "html/app-shell.html" },
    { id: "app-header", fragment: "html/header.html" },
    { id: "app-main", fragment: "html/shopping.html" },
    { id: "app-auth", fragment: "html/auth.html" }
  ];

  function mountInto(id, html) {
    var el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = html;
  }

  window.Polymai.mountsReady = (async function () {
    for (var i = 0; i < mounts.length; i++) {
      var m = mounts[i];
      var res = await fetch(m.fragment, { cache: "no-store" });
      var html = await res.text();
      mountInto(m.id, html);
    }
    return true;
  })();
})();