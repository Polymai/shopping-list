(function () {
  "use strict";

  window.Polymai = window.Polymai || {};

  var TYPE = "shopping_item";

  function appId() {
    return (window.__DATA__ && window.__DATA__.app && window.__DATA__.app.app_id) ? String(window.__DATA__.app.app_id) : null;
  }

  function requireAppId(actionLabel) {
    var id = appId();
    if (id) return id;
    if (window.Polymai.uiStatus) {
      window.Polymai.uiStatus.errorApp("Saknar app_id. Kunde inte " + (actionLabel || "spara") + ". Kontrollera app-config.");
    }
    return null;
  }

  function el(id) {
    return document.getElementById(id);
  }

  function setAddLoading(isLoading) {
    var btn = el("btn-add-item");
    var input = el("add-item-text");
    var antal = el("add-item-antal");
    var vikt = el("add-item-vikt");
    var marke = el("add-item-marke");
    var bildUrl = el("add-item-bildUrl");
    if (!btn || !input) return;

    btn.disabled = !!isLoading;
    input.disabled = !!isLoading;
    if (antal) antal.disabled = !!isLoading;
    if (vikt) vikt.disabled = !!isLoading;
    if (marke) marke.disabled = !!isLoading;
    if (bildUrl) bildUrl.disabled = !!isLoading;
    btn.textContent = isLoading ? "Sparar…" : "Lägg till";
  }

  function safeText(v) {
    return (v === null || v === undefined) ? "" : String(v);
  }

  function closeDetailsForItem(li) {
    if (!li) return;
    var btn = li.querySelector(".item-toggle");
    if (!btn) return;
    btn.setAttribute("aria-expanded", "false");
  }

  function closeAllDetailsExcept(keepLi) {
    var list = el("shopping-list");
    if (!list) return;
    var items = list.querySelectorAll(".item");
    for (var i = 0; i < items.length; i++) {
      if (keepLi && items[i] === keepLi) continue;
      closeDetailsForItem(items[i]);
    }
  }

  function setAddFieldsOpen(isOpen, focusAfter) {
    var btn = el("btn-add-more");
    var panel = el("add-fields");
    if (!btn || !panel) return;

    btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    panel.hidden = !isOpen;

    if (focusAfter) {
      if (isOpen) {
        var first = panel.querySelector("input, button, a, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (first) first.focus();
      } else {
        btn.focus();
      }
    }
  }

  function ensureAddFieldsDefaultClosed() {
    setAddFieldsOpen(false, false);
  }

  function ensureEscapeHandler() {
    if (ensureEscapeHandler._bound) return;
    ensureEscapeHandler._bound = true;

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;

      var active = document.activeElement;
      var item = active ? active.closest(".item") : null;

      if (item) {
        var btn = item.querySelector(".item-toggle");
        if (btn && btn.getAttribute("aria-expanded") === "true") {
          e.preventDefault();
          closeDetailsForItem(item);
          btn.focus();
          return;
        }
      }

      var list = el("shopping-list");
      if (list) {
        var openBtn = list.querySelector('.item-toggle[aria-expanded="true"]');
        if (openBtn) {
          e.preventDefault();
          var li = openBtn.closest(".item");
          closeDetailsForItem(li);
          openBtn.focus();
          return;
        }
      }

      var addBtn = el("btn-add-more");
      var addOpen = addBtn && addBtn.getAttribute("aria-expanded") === "true";
      if (addOpen) {
        e.preventDefault();
        setAddFieldsOpen(false, true);
        return;
      }
    });
  }

  function ensureOutsideClickHandler() {
    if (ensureOutsideClickHandler._bound) return;
    ensureOutsideClickHandler._bound = true;

    document.addEventListener("click", function (e) {
      var list = el("shopping-list");
      if (!list) return;

      var openBtns = list.querySelectorAll('.item-toggle[aria-expanded="true"]');
      if (!openBtns || openBtns.length === 0) return;

      var t = e.target;
      for (var i = 0; i < openBtns.length; i++) {
        var li = openBtns[i].closest(".item");
        if (li && t && li.contains(t)) {
          return;
        }
      }

      closeAllDetailsExcept(null);
    });
  }

  function normalizeAntal(v) {
    var s = (v === null || v === undefined) ? "" : String(v);
    var trim = s.trim();
    if (!trim) return undefined;
    var n = Number(trim);
    if (Number.isNaN(n)) return undefined;
    return n;
  }

  function normalizeText(v) {
    var s = (v === null || v === undefined) ? "" : String(v);
    var trim = s.trim();
    return trim ? trim : undefined;
  }

  function normalizeUrl(v) {
    var s = (v === null || v === undefined) ? "" : String(v);
    var trim = s.trim();
    return trim ? trim : undefined;
  }

  function setFieldValue(input, value) {
    if (!input) return;
    input.value = (value === null || value === undefined) ? "" : String(value);
  }

  function getAddFormUIState() {
    var moreBtn = el("btn-add-more");
    var antal = el("add-item-antal");
    var vikt = el("add-item-vikt");
    var marke = el("add-item-marke");
    var bildUrl = el("add-item-bildUrl");

    return {
      open: !!(moreBtn && moreBtn.getAttribute("aria-expanded") === "true"),
      antal: antal ? antal.value : "",
      vikt: vikt ? vikt.value : "",
      marke: marke ? marke.value : "",
      bildUrl: bildUrl ? bildUrl.value : ""
    };
  }

  function applyAddFormUIState(state) {
    if (!state) return;
    var moreBtn = el("btn-add-more");
    var panel = el("add-fields");
    if (moreBtn && panel) {
      setAddFieldsOpen(!!state.open, false);
    }

    var antal = el("add-item-antal");
    var vikt = el("add-item-vikt");
    var marke = el("add-item-marke");
    var bildUrl = el("add-item-bildUrl");

    if (antal && state.antal !== undefined) antal.value = String(state.antal || "");
    if (vikt && state.vikt !== undefined) vikt.value = String(state.vikt || "");
    if (marke && state.marke !== undefined) marke.value = String(state.marke || "");
    if (bildUrl && state.bildUrl !== undefined) bildUrl.value = String(state.bildUrl || "");
  }

  function getListUIState() {
    var list = el("shopping-list");
    if (!list) return { expandedId: null, valuesById: {} };

    var expandedBtn = list.querySelector('.item-toggle[aria-expanded="true"]');
    var expandedLi = expandedBtn ? expandedBtn.closest(".item") : null;
    var expandedId = expandedLi ? expandedLi.getAttribute("data-id") : null;

    var valuesById = {};
    var items = list.querySelectorAll(".item");
    for (var i = 0; i < items.length; i++) {
      var id = items[i].getAttribute("data-id");
      if (!id) continue;

      var antal = items[i].querySelector('input[name="antal"]');
      var vikt = items[i].querySelector('input[name="vikt"]');
      var marke = items[i].querySelector('input[name="marke"]');
      var bildUrl = items[i].querySelector('input[name="bildUrl"]');

      valuesById[id] = {
        antal: antal ? antal.value : "",
        vikt: vikt ? vikt.value : "",
        marke: marke ? marke.value : "",
        bildUrl: bildUrl ? bildUrl.value : ""
      };
    }

    return { expandedId: expandedId, valuesById: valuesById };
  }

  function applyListUIState(state) {
    if (!state) return;
    var list = el("shopping-list");
    if (!list) return;

    var expandedId = state.expandedId ? String(state.expandedId) : null;

    if (expandedId) {
      var li = list.querySelector('.item[data-id="' + expandedId + '"]');
      if (li) {
        var btn = li.querySelector(".item-toggle");
        if (btn) btn.setAttribute("aria-expanded", "true");
      }
    }

    var valuesById = state.valuesById || {};
    for (var id in valuesById) {
      if (!Object.prototype.hasOwnProperty.call(valuesById, id)) continue;
      var row = valuesById[id];
      var li2 = list.querySelector('.item[data-id="' + String(id) + '"]');
      if (!li2) continue;

      var antal2 = li2.querySelector('input[name="antal"]');
      var vikt2 = li2.querySelector('input[name="vikt"]');
      var marke2 = li2.querySelector('input[name="marke"]');
      var bildUrl2 = li2.querySelector('input[name="bildUrl"]');

      if (antal2 && row.antal !== undefined) antal2.value = String(row.antal || "");
      if (vikt2 && row.vikt !== undefined) vikt2.value = String(row.vikt || "");
      if (marke2 && row.marke !== undefined) marke2.value = String(row.marke || "");
      if (bildUrl2 && row.bildUrl !== undefined) bildUrl2.value = String(row.bildUrl || "");
    }
  }

  function renderItem(row) {
    var li = document.createElement("li");
    li.className = "item";
    li.setAttribute("data-id", row.id);
    li.setAttribute("data-done", row.payload && row.payload.done ? "true" : "false");

    var check = document.createElement("input");
    check.className = "item-check";
    check.type = "checkbox";
    check.checked = !!(row.payload && row.payload.done);
    check.setAttribute("aria-label", "Markera klar");

    var text = document.createElement("div");
    text.className = "item-text";
    text.textContent = (row.payload && row.payload.text) ? row.payload.text : "";

    var detailsId = "item-details-" + String(row.id);

    var toggle = document.createElement("button");
    toggle.className = "item-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-controls", detailsId);
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Mer info";

    var panel = document.createElement("div");
    panel.className = "item-details";
    panel.id = detailsId;

    var help = document.createElement("p");
    help.className = "item-help";
    help.textContent = "Extra uppgifter (valfritt). Ändringar sparas när du lämnar ett fält.";
    panel.appendChild(help);

    var fields = document.createElement("div");
    fields.className = "item-fields";

    function addField(opts) {
      var wrap = document.createElement("div");
      wrap.className = "item-field" + (opts.wide ? " item-field--wide" : "");

      var label = document.createElement("label");
      label.className = "item-label";
      label.setAttribute("for", opts.id);
      label.textContent = opts.label;

      var input = document.createElement("input");
      input.className = "item-input";
      input.id = opts.id;
      input.name = opts.name;
      input.type = opts.type;
      if (opts.inputmode) input.setAttribute("inputmode", opts.inputmode);
      if (opts.placeholder) input.setAttribute("placeholder", opts.placeholder);
      if (opts.min !== undefined) input.setAttribute("min", String(opts.min));
      if (opts.step !== undefined) input.setAttribute("step", String(opts.step));

      wrap.appendChild(label);
      wrap.appendChild(input);
      fields.appendChild(wrap);

      return input;
    }

    var antalInput = addField({
      id: "item-" + String(row.id) + "-antal",
      name: "antal",
      label: "Antal",
      type: "number",
      inputmode: "numeric",
      min: 0,
      step: 1,
      placeholder: "t.ex. 2"
    });

    var viktInput = addField({
      id: "item-" + String(row.id) + "-vikt",
      name: "vikt",
      label: "Vikt",
      type: "text",
      inputmode: "text",
      placeholder: "t.ex. 500 g"
    });

    var markeInput = addField({
      id: "item-" + String(row.id) + "-marke",
      name: "marke",
      label: "Märke",
      type: "text",
      inputmode: "text",
      placeholder: "t.ex. Arla"
    });

    var bildUrlInput = addField({
      id: "item-" + String(row.id) + "-bildUrl",
      name: "bildUrl",
      label: "Bild-URL",
      type: "url",
      inputmode: "url",
      placeholder: "https://…",
      wide: true
    });

    panel.appendChild(fields);

    var img = document.createElement("img");
    img.className = "item-img";
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.hidden = true;
    panel.appendChild(img);

    var actions = document.createElement("div");
    actions.className = "item-actions";

    var del = document.createElement("button");
    del.className = "btn-delete";
    del.type = "button";
    del.textContent = "Ta bort";
    del.setAttribute("aria-label", "Ta bort");

    actions.appendChild(del);
    panel.appendChild(actions);

    function syncFieldValuesFromPayload(payload) {
      setFieldValue(antalInput, payload && payload.antal !== undefined ? payload.antal : "");
      setFieldValue(viktInput, payload && payload.vikt ? payload.vikt : "");
      setFieldValue(markeInput, payload && payload.marke ? payload.marke : "");
      setFieldValue(bildUrlInput, payload && payload.bildUrl ? payload.bildUrl : "");

      if (payload && payload.bildUrl) {
        img.src = safeText(payload.bildUrl);
        img.hidden = false;
      } else {
        img.removeAttribute("src");
        img.hidden = true;
      }
    }

    syncFieldValuesFromPayload(row.payload || {});

    function syncDoneUI(isDone) {
      li.setAttribute("data-done", isDone ? "true" : "false");
      check.checked = !!isDone;
    }

    function syncImageUI(bildUrl) {
      if (bildUrl) {
        img.src = safeText(bildUrl);
        img.hidden = false;
      } else {
        img.removeAttribute("src");
        img.hidden = true;
      }
    }

    async function saveDetailsFromInputs() {
      var okAppId = requireAppId("spara");
      if (!okAppId) return;

      var next = Object.assign({}, row.payload || {});
      next.text = next.text || "";
      next.done = !!next.done;

      var antalVal = normalizeAntal(antalInput.value);
      if (antalVal === undefined) delete next.antal;
      else next.antal = antalVal;

      var viktVal = normalizeText(viktInput.value);
      if (viktVal === undefined) delete next.vikt;
      else next.vikt = viktVal;

      var markeVal = normalizeText(markeInput.value);
      if (markeVal === undefined) delete next.marke;
      else next.marke = markeVal;

      var bildVal = normalizeUrl(bildUrlInput.value);
      if (bildVal === undefined) delete next.bildUrl;
      else next.bildUrl = bildVal;

      row.payload = next;
      await updatePayload(row.id, next);
      syncImageUI(next.bildUrl);
    }

    function bindSaveOnBlur(input) {
      input.addEventListener("blur", function () {
        saveDetailsFromInputs();
      });
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          input.blur();
        }
      });
    }

    bindSaveOnBlur(antalInput);
    bindSaveOnBlur(viktInput);
    bindSaveOnBlur(markeInput);
    bindSaveOnBlur(bildUrlInput);

    check.addEventListener("change", async function () {
      var okAppId = requireAppId("spara");
      if (!okAppId) {
        check.checked = !!(row.payload && row.payload.done);
        return;
      }

      var next = Object.assign({}, row.payload || {});
      next.done = check.checked;
      row.payload = next;

      syncDoneUI(next.done);
      await updatePayload(row.id, next);
    });

    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      closeAllDetailsExcept(li);
      toggle.setAttribute("aria-expanded", isOpen ? "false" : "true");

      if (!isOpen) {
        var focusTarget = panel.querySelector("input, button, a, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (focusTarget) focusTarget.focus();
      } else {
        toggle.focus();
      }
    });

    del.addEventListener("click", async function () {
      await removeItem(row.id);
    });

    li.appendChild(check);
    li.appendChild(text);
    li.appendChild(toggle);
    li.appendChild(panel);

    return li;
  }

  async function listItems() {
    var id = requireAppId("hämta");
    if (!id) return [];

    var c = window.Polymai.supabase.getClient();
    var user = await window.Polymai.supabase.getUser();
    if (!user) return [];

    var res = await c
      .from("app_data")
      .select("id, app_id, type, payload, created_at, created_by")
      .eq("app_id", id)
      .eq("type", TYPE)
      .eq("created_by", user.id)
      .order("created_at", { ascending: false });

    if (res.error) throw res.error;
    return res.data || [];
  }

  async function addItem(payload) {
    var id = requireAppId("spara");
    if (!id) throw new Error("Missing app_id");

    var c = window.Polymai.supabase.getClient();
    var user = await window.Polymai.supabase.getUser();
    if (!user) throw new Error("Not authenticated");

    var row = {
      app_id: id,
      type: TYPE,
      payload: payload,
      created_by: user.id
    };

    var res = await c.from("app_data").insert(row).select("id, app_id, type, payload, created_at, created_by").single();
    if (res.error) throw res.error;
    return res.data;
  }

  async function updatePayload(id, payload) {
    var okAppId = requireAppId("spara");
    if (!okAppId) return;

    var c = window.Polymai.supabase.getClient();
    var user = await window.Polymai.supabase.getUser();
    if (!user) return;

    try {
      if (window.Polymai.uiStatus) window.Polymai.uiStatus.clearApp();
      var res = await c
        .from("app_data")
        .update({ payload: payload })
        .eq("id", id)
        .eq("app_id", okAppId)
        .eq("type", TYPE)
        .eq("created_by", user.id);

      if (res.error) throw res.error;
    } catch (err) {
      if (window.Polymai.uiStatus) window.Polymai.uiStatus.errorApp("Kunde inte spara: " + (err && err.message ? err.message : "Okänt fel"));
    }
  }

  async function removeItem(id) {
    var okAppId = requireAppId("ta bort");
    if (!okAppId) return;

    var c = window.Polymai.supabase.getClient();
    var user = await window.Polymai.supabase.getUser();
    if (!user) return;

    try {
      if (window.Polymai.uiStatus) window.Polymai.uiStatus.clearApp();
      var res = await c
        .from("app_data")
        .delete()
        .eq("id", id)
        .eq("app_id", okAppId)
        .eq("type", TYPE)
        .eq("created_by", user.id);

      if (res.error) throw res.error;
      if (window.Polymai.uiStatus) window.Polymai.uiStatus.okApp("Borttagen.");
      await refresh();
    } catch (err) {
      if (window.Polymai.uiStatus) window.Polymai.uiStatus.errorApp("Kunde inte ta bort: " + (err && err.message ? err.message : "Okänt fel"));
    }
  }

  function clearUI() {
    var list = el("shopping-list");
    if (list) list.innerHTML = "";
  }

  async function refresh() {
    var list = el("shopping-list");
    if (!list) return;

    var formState = getAddFormUIState();
    var listState = getListUIState();

    var id = requireAppId("hämta");
    if (!id) {
      list.innerHTML = "";
      applyAddFormUIState(formState);
      return;
    }

    try {
      if (window.Polymai.uiStatus) window.Polymai.uiStatus.clearApp();
      var items = await listItems();
      list.innerHTML = "";
      for (var i = 0; i < items.length; i++) {
        list.appendChild(renderItem(items[i]));
      }
      applyListUIState(listState);
      applyAddFormUIState(formState);
      if (items.length === 0 && window.Polymai.uiStatus) window.Polymai.uiStatus.okApp("Listan är tom.");
    } catch (err) {
      applyAddFormUIState(formState);
      if (window.Polymai.uiStatus) window.Polymai.uiStatus.errorApp("Kunde inte hämta: " + (err && err.message ? err.message : "Okänt fel"));
    }
  }

  function buildPayloadFromForm(text, antalStr, vikt, marke, bildUrl) {
    var payload = { text: text, done: false };

    var antalTrim = (antalStr || "").trim();
    if (antalTrim) {
      var n = Number(antalTrim);
      if (!Number.isNaN(n)) payload.antal = n;
    }

    var viktTrim = (vikt || "").trim();
    if (viktTrim) payload.vikt = viktTrim;

    var markeTrim = (marke || "").trim();
    if (markeTrim) payload.marke = markeTrim;

    var bildTrim = (bildUrl || "").trim();
    if (bildTrim) payload.bildUrl = bildTrim;

    return payload;
  }

  function initAddForm() {
    var form = el("add-item-form");
    var input = el("add-item-text");
    var antal = el("add-item-antal");
    var vikt = el("add-item-vikt");
    var marke = el("add-item-marke");
    var bildUrl = el("add-item-bildUrl");
    var moreBtn = el("btn-add-more");
    var fieldsPanel = el("add-fields");
    if (!form || !input) return;

    ensureAddFieldsDefaultClosed();

    if (moreBtn && fieldsPanel) {
      moreBtn.addEventListener("click", function () {
        var isOpen = moreBtn.getAttribute("aria-expanded") === "true";
        setAddFieldsOpen(!isOpen, true);
      });
    }

    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      var okAppId = requireAppId("spara");
      if (!okAppId) return;

      var t = (input.value || "").trim();
      if (!t) return;

      var payload = buildPayloadFromForm(
        t,
        antal ? antal.value : "",
        vikt ? vikt.value : "",
        marke ? marke.value : "",
        bildUrl ? bildUrl.value : ""
      );

      try {
        setAddLoading(true);
        if (window.Polymai.uiStatus) window.Polymai.uiStatus.clearApp();
        await addItem(payload);
        input.value = "";
        if (antal) antal.value = "";
        if (vikt) vikt.value = "";
        if (marke) marke.value = "";
        if (bildUrl) bildUrl.value = "";
        setAddFieldsOpen(false, false);
        if (window.Polymai.uiStatus) window.Polymai.uiStatus.okApp("Sparad.");
        await refresh();
        input.focus();
      } catch (err) {
        if (window.Polymai.uiStatus) window.Polymai.uiStatus.errorApp("Kunde inte spara: " + (err && err.message ? err.message : "Okänt fel"));
      } finally {
        setAddLoading(false);
      }
    });
  }

  window.Polymai.shoppingItems = {
    init: function () {
      ensureEscapeHandler();
      ensureOutsideClickHandler();
      initAddForm();
    },
    refresh: refresh,
    clearUI: clearUI
  };
})();