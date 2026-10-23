(() => {
  const fieldHints = {
    title: ["title", "design title", "titre"],
    mainTag: ["main tag", "primary tag", "tag principal"],
    description: ["description", "design description", "about", "à propos"],
    tags: ["supporting tags", "secondary tags", "tags", "tag list", "tag de soutien", "tags complémentaires"]
  };
  const exclusions = ["user", "email", "account", "password", "username", "artist", "shop", "search"];

  function fieldText(element) {
    const parts = [];
    if (element.id) {
      const label = document.querySelector(`label[for="${CSS.escape(element.id)}"]`);
      if (label) parts.push(label.textContent);
    }
    const wrapper = element.closest("label");
    if (wrapper) parts.push(wrapper.textContent);
    for (const attribute of ["aria-label", "placeholder", "name", "id", "data-testid"]) {
      const value = element.getAttribute(attribute);
      if (value) parts.push(value);
    }
    return parts.join(" ").toLowerCase().replace(/[_\[\].-]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function findField(kind) {
    const candidates = [...document.querySelectorAll("input:not([type=hidden]):not([type=submit]), textarea, [contenteditable='true']")]
      .filter((element) => element.getClientRects().length > 0 && !element.disabled && !element.readOnly);
    return candidates.find((element) => {
      const text = fieldText(element);
      if (exclusions.some((word) => text.includes(word))) return false;
      if (kind === "tags" && /main\s+tag|primary\s+tag|tag\s+principal/.test(text)) return false;
      if (kind === "mainTag" && /support|secondary|compl[eé]ment/.test(text)) return false;
      return fieldHints[kind].some((hint) => text.includes(hint));
    });
  }

  function setNativeValue(element, value) {
    if (element.isContentEditable) {
      element.textContent = value;
    } else {
      const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
      if (setter) setter.call(element, value);
      else element.value = value;
    }
    element.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: value }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
    element.dispatchEvent(new Event("blur", { bubbles: true }));
  }

  function applyListing(listing) {
    const values = {
      title: listing.title,
      mainTag: listing.mainTag || listing.tags?.[0] || "",
      description: listing.description,
      tags: (listing.mainTag ? listing.tags || [] : listing.tags?.slice(1) || []).join(", ")
    };
    const applied = [];
    const missing = [];
    for (const [kind, value] of Object.entries(values)) {
      if (!value) continue;
      const field = findField(kind);
      if (!field) {
        missing.push(kind);
        continue;
      }
      setNativeValue(field, value);
      applied.push(kind);
    }
    return { applied, missing };
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type !== "APPLY_LISTING") return;
    const result = applyListing(message.listing || {});
    if (!result.applied.length) {
      sendResponse({ ok: false, message: "Aucun champ correspondant trouvé. Vérifiez que vous êtes sur le formulaire de création TeePublic." });
      return;
    }
    sendResponse({ ok: true, ...result });
  });
})();
