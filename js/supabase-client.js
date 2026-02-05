(function () {
  "use strict";

  window.Polymai = window.Polymai || {};
  var cfg = (window.__DATA__ && window.__DATA__.supabase) ? window.__DATA__.supabase : null;

  function ensureSupabaseLoaded() {
    return !!(window.supabase && window.supabase.createClient);
  }

  function init() {
    if (!cfg || !cfg.url || !cfg.anonKey) throw new Error("Missing Supabase config");
    if (!ensureSupabaseLoaded()) throw new Error("Supabase library not loaded");
    var client = window.supabase.createClient(cfg.url, cfg.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
    return client;
  }

  var clientInstance = null;

  window.Polymai.supabase = {
    getClient: function () {
      if (clientInstance) return clientInstance;
      clientInstance = init();
      return clientInstance;
    },
    getSession: async function () {
      var c = window.Polymai.supabase.getClient();
      var res = await c.auth.getSession();
      return res.data ? res.data.session : null;
    },
    getUser: async function () {
      var c = window.Polymai.supabase.getClient();
      var res = await c.auth.getUser();
      return res.data ? res.data.user : null;
    }
  };
})();