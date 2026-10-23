(() => {
  const labelHints = {
    title: ["title", "titre"],
    description: ["description", "about", "à propos"],
    tags: ["tag", "keyword", "mot clé", "mot-clé"]
  };
  const exclusions = ["user", "email", "account", "password", "username", "artist", "shop", "search"];

  function labelText(element) {
    const parts = [];
    if (element.id) {
      const label = document.querySelector(`label[for="${CSS.escape(element.id)}"]`);
      if (label) parts.push(label.textContent);
    }
    const wrappingLabel = element.closest("label");
    if (wrappingLabel) parts.push(wrappingLabel.textContent);
    if (element.getAttribute("aria-label")) parts.push(element.getAttribute("aria-label"));
    if (element.placeholder) parts.push(element.placeholder);
    if (element.name) parts.push(element.name);
    if (element.id) parts.push(element.id);
    return parts.join(" ").toLowerCase();
  }

  function findField(kind) {
    const hints = labelHints[kind];
    const candidates = [...document.querySelectorAll("input:not([type=hidden]):not([type=submit]), textarea")];
    return candidates.find((element) => {
      const text = labelText(element);
      if (exclusions.some((word) => text.includes(word))) return false;
      return hints.some((hint) => text.includes(hint));
    });
  }

  function setNativeValue(element, value) {
    const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
    if (setter) setter.call(element, value);
    else element.value = value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function applyListing(listing) {
    const values = {
      title: listing.title,
      description: listing.description,
      tags: (listing.tags || []).join(", ")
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
      sendResponse({ ok: false, message: "Aucun champ correspondant trouvé." });
      return;
    }
    sendResponse({ ok: true, ...result });
  });
})();
