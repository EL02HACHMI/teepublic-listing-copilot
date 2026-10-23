const $ = (selector) => document.querySelector(selector);
const fields = { title: $("#title"), description: $("#description"), idea: $("#design-idea"), mainTag: $("#main-tag"), tags: $("#tags") };
const status = $("#status");
let imageData = "";
let imageRatio = null;
let activeDraftId = crypto.randomUUID();
const riskyTerms = ["disney", "pokemon", "pokémon", "marvel", "star wars", "harry potter", "nike", "adidas", "sanrio", "minecraft", "nintendo", "barbie"];

function rawTags(value = fields.tags.value) {
  return value.split(/[\n,]/).map((tag) => tag.trim()).filter(Boolean);
}

function uniqueTags(value = fields.tags.value) {
  const seen = new Set();
  return rawTags(value).filter((tag) => {
    const key = tag.toLocaleLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function completeTagList() {
  return [fields.mainTag.value.trim(), ...rawTags()].filter(Boolean);
}

function normalizeText(value) {
  return value.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function updateCounts() {
  $("#title-count").textContent = `${fields.title.value.length} / 100`;
  $("#description-count").textContent = `${fields.description.value.length} / 500`;
  const total = completeTagList().length;
  $("#tag-count").textContent = `${total} / 15 au total`;
  const mainTag = fields.mainTag.value.trim() || uniqueTags()[0];
  $("#search-tags").href = mainTag ? `https://www.teepublic.com/search?q=${encodeURIComponent(mainTag)}` : "https://www.teepublic.com/search";
  auditTags();
}

function auditTags() {
  const box = $("#tag-audit");
  box.replaceChildren();
  const raw = completeTagList();
  const unique = [...new Map(raw.map((tag) => [normalizeText(tag), tag])).values()];
  const lower = raw.map((tag) => normalizeText(tag));
  const duplicateCount = lower.length - new Set(lower).size;
  const messages = [];
  if (duplicateCount) messages.push({ kind: "warning", text: `${duplicateCount} tag en double. Supprimez les répétitions.` });
  if (raw.length > 0 && raw.length < 6) messages.push({ kind: "warning", text: "TeePublic recommande généralement 6 à 15 tags pertinents au total. N’ajoutez pas de tags si vous n’en avez plus de pertinents." });
  if (raw.length > 15) messages.push({ kind: "warning", text: `${raw.length} tags saisis. La recommandation TeePublic est de 6 à 15 au total.` });
  if (unique.some((tag) => tag.split(/\s+/).length > 5)) messages.push({ kind: "warning", text: "Un tag est très long. Vérifiez qu’il correspond à une recherche utile." });
  const wordSets = unique.map((tag) => normalizeText(tag).split(" ").filter(Boolean));
  const redundantPair = wordSets.some((words, index) => wordSets.some((other, otherIndex) => index !== otherIndex && words.length <= other.length && words.every((word) => other.includes(word))));
  if (redundantPair) messages.push({ kind: "warning", text: "Certains tags reprennent tous les mots d’un autre tag. Vérifiez qu’ils apportent chacun une recherche différente." });
  const concept = normalizeText(`${fields.idea.value} ${fields.title.value} ${fields.description.value}`);
  const unrelated = unique.filter((tag) => {
    const words = normalizeText(tag).split(" ").filter((word) => word.length > 2);
    return words.length && concept && !words.some((word) => concept.includes(word));
  });
  if (concept && unrelated.length >= 4) messages.push({ kind: "warning", text: `Plusieurs tags semblent éloignés du sujet saisi : ${unrelated.slice(0, 3).join(", ")}.` });
  if (!messages.length && unique.length) messages.push({ kind: "good", text: "Pas de répétition détectée. Vérifiez la pertinence de chaque tag." });
  for (const item of messages) {
    const line = document.createElement("div");
    line.className = `audit-item ${item.kind === "good" ? "" : item.kind}`;
    line.textContent = item.text;
    box.append(line);
  }
}

function analyzeProducts(width, height) {
  imageRatio = width / height;
  const ratioLabel = imageRatio > 1.25 ? "Format paysage" : imageRatio < 0.8 ? "Format portrait" : "Format carré";
  $("#ratio-label").textContent = ratioLabel;
  const picks = imageRatio > 1.25
    ? ["T-shirt", "Sweat-shirt", "Tapisserie"]
    : imageRatio < 0.8
      ? ["Poster", "T-shirt", "Sweat à capuche"]
      : ["Sticker", "Coque de téléphone", "T-shirt"];
  const all = ["T-shirt", "Sticker", "Poster", "Coque de téléphone", "Mug", "Sweat-shirt", "Sweat à capuche", "Tapisserie"];
  const list = $("#product-list");
  list.replaceChildren();
  for (const name of all) {
    const chip = document.createElement("span");
    chip.className = `product-chip ${picks.includes(name) ? "" : "muted"}`;
    chip.textContent = `${picks.includes(name) ? "✓ " : ""}${name}`;
    list.append(chip);
  }
}

function inspectRisk() {
  const haystack = normalizeText(`${fields.idea.value} ${fields.title.value} ${fields.description.value} ${fields.mainTag.value} ${fields.tags.value}`);
  const found = riskyTerms.filter((term) => haystack.includes(normalizeText(term)));
  $("#risk-box").hidden = found.length === 0;
  if (found.length) $("#risk-message").textContent = `Terme(s) de marque ou de franchise à vérifier : ${found.join(", ")}.`;
}

function listingFromForm() {
  return { id: activeDraftId, title: fields.title.value.trim(), description: fields.description.value.trim(), idea: fields.idea.value.trim(), mainTag: fields.mainTag.value.trim(), tags: rawTags(), image: imageData, ratio: imageRatio, updatedAt: new Date().toISOString() };
}

function populate(listing) {
  activeDraftId = listing.id || crypto.randomUUID();
  fields.title.value = listing.title || "";
  fields.description.value = listing.description || "";
  fields.idea.value = listing.idea || "";
  const storedTags = listing.tags || [];
  fields.mainTag.value = listing.mainTag || storedTags[0] || "";
  fields.tags.value = (listing.mainTag ? storedTags : storedTags.slice(1)).join(", ");
  imageData = listing.image || "";
  if (imageData) {
    $("#image-preview").src = imageData;
    $("#image-preview").hidden = false;
    $("#upload-empty").hidden = true;
    $("#remove-image").hidden = false;
    const img = new Image();
    img.onload = () => analyzeProducts(img.naturalWidth, img.naturalHeight);
    img.src = imageData;
  } else {
    resetImage();
  }
  updateCounts();
  inspectRisk();
}

function showStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function resetImage() {
  imageData = "";
  imageRatio = null;
  $("#image-preview").removeAttribute("src");
  $("#image-preview").hidden = true;
  $("#upload-empty").hidden = false;
  $("#remove-image").hidden = true;
  $("#ratio-label").textContent = "Ajoutez une image";
  $("#product-list").replaceChildren();
  for (const name of ["T-shirt", "Sticker", "Poster", "Coque de téléphone", "Mug", "Sweat-shirt", "Sweat à capuche", "Tapisserie"]) {
    const chip = document.createElement("span");
    chip.className = "product-chip muted";
    chip.textContent = name;
    $("#product-list").append(chip);
  }
}

function saveDraft() {
  const listing = listingFromForm();
  if (!listing.title && !listing.description && !listing.mainTag && !listing.tags.length && !listing.image) {
    showStatus("Ajoutez des informations avant d’enregistrer.", true);
    return;
  }
  chrome.storage.local.get({ drafts: [] }, ({ drafts }) => {
    const rest = drafts.filter((item) => item.id !== listing.id && item.title !== listing.title);
    const updated = [listing, ...rest].slice(0, 12);
    const compactCurrent = { ...listing, image: "" };
    chrome.storage.local.set({ drafts: updated, currentDraft: compactCurrent }, () => {
      if (chrome.runtime.lastError) showStatus("Stockage Chrome plein. Exportez puis supprimez des brouillons.", true);
      else showStatus("Brouillon enregistré localement.");
    });
  });
}

function renderHistory() {
  chrome.storage.local.get({ drafts: [] }, ({ drafts }) => {
    const list = $("#history-list");
    list.replaceChildren();
    if (!drafts.length) {
      const empty = document.createElement("div");
      empty.className = "empty-history";
      empty.textContent = "Aucun brouillon enregistré. Enregistrez une annonce pour la retrouver ici.";
      list.append(empty);
      return;
    }
    for (const item of drafts) {
      const card = document.createElement("article");
      card.className = "history-card";
      if (item.image) {
        const image = document.createElement("img");
        image.className = "history-thumb";
        image.src = item.image;
        image.alt = "";
        card.append(image);
      }
      const copy = document.createElement("div");
      copy.className = "history-copy";
      const title = document.createElement("strong");
      title.textContent = item.title || "Annonce sans titre";
      const meta = document.createElement("span");
      const totalTags = (item.tags || []).length + (item.mainTag ? 1 : 0);
      meta.textContent = `${totalTags} tags · ${new Date(item.updatedAt).toLocaleDateString("fr-FR")}`;
      copy.append(title, meta);
      const load = document.createElement("button");
      load.type = "button";
      load.textContent = "Ouvrir";
      load.addEventListener("click", () => {
        populate(item);
        showView("editor");
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Supprimer";
      remove.setAttribute("aria-label", `Supprimer ${item.title || "cette annonce"}`);
      remove.addEventListener("click", () => {
        chrome.storage.local.get({ drafts: [], currentDraft: null }, ({ drafts, currentDraft }) => {
          const remaining = drafts.filter((draft) => draft.id !== item.id);
          const updates = { drafts: remaining };
          if (currentDraft?.id === item.id) updates.currentDraft = null;
          chrome.storage.local.set(updates, renderHistory);
        });
      });
      card.append(copy, load, remove);
      list.append(card);
    }
  });
}

function showView(view) {
  $("#editor-view").hidden = view !== "editor";
  $("#history-view").hidden = view !== "history";
  $("#history-toggle").hidden = view === "history";
  if (view === "history") renderHistory();
}

function exportCsv() {
  chrome.storage.local.get({ drafts: [] }, ({ drafts }) => {
    if (!drafts.length) {
      showStatus("Aucun brouillon à exporter.", true);
      return;
    }
    const quote = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const rows = [["Titre", "Description", "Sujet", "Tag principal", "Tags complémentaires", "Date de mise à jour"], ...drafts.map((item) => [item.title, item.description, item.idea, item.mainTag || item.tags?.[0] || "", (item.mainTag ? item.tags || [] : item.tags?.slice(1) || []).join(" | "), item.updatedAt])];
    const csv = `\uFEFF${rows.map((row) => row.map(quote).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "teepublic-listings.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    showStatus("Historique exporté en CSV.");
  });
}

function suggestTags() {
  const terms = normalizeText(fields.idea.value).split(" ").filter((word) => word.length > 2);
  if (!terms.length) {
    showStatus("Décrivez d’abord le sujet du design.", true);
    return;
  }
  const phrases = [fields.idea.value.trim(), ...terms, ...terms.slice(0, 5).map((term) => `${term} art`), ...terms.slice(0, 4).map((term) => `${term} design`)];
  const suggestions = [...new Map(phrases.map((tag) => [normalizeText(tag), tag.trim()])).values()].filter(Boolean);
  let mainTag = fields.mainTag.value.trim();
  if (!mainTag) mainTag = suggestions.shift() || "";
  const mainKey = normalizeText(mainTag);
  const support = [...new Map([...rawTags(), ...suggestions].map((tag) => [normalizeText(tag), tag.trim()])).values()]
    .filter((tag) => tag && normalizeText(tag) !== mainKey)
    .slice(0, Math.max(0, 15 - (mainTag ? 1 : 0)));
  fields.mainTag.value = mainTag;
  fields.tags.value = support.join(", ");
  updateCounts();
  inspectRisk();
  showStatus("Idées ajoutées depuis votre description. Vérifiez chaque tag.");
}

function loadImageFile(file) {
  if (!file) return;
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    showStatus("Choisissez un fichier image PNG, JPEG ou WebP.", true);
    return;
  }
  if (file.size > 12 * 1024 * 1024) {
    showStatus("L’image dépasse la limite de 12 Mo.", true);
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => showStatus("Impossible de lire cette image.", true);
  reader.onload = () => {
    const source = new Image();
    source.onerror = () => showStatus("Format d’image non pris en charge.", true);
    source.onload = () => {
      const scale = Math.min(1, 900 / Math.max(source.naturalWidth, source.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(source.naturalWidth * scale);
      canvas.height = Math.round(source.naturalHeight * scale);
      canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
      imageData = canvas.toDataURL("image/webp", 0.78);
      $("#image-preview").src = imageData;
      $("#image-preview").hidden = false;
      $("#upload-empty").hidden = true;
      $("#remove-image").hidden = false;
      analyzeProducts(source.naturalWidth, source.naturalHeight);
      showStatus("Image chargée. Le ratio sert uniquement à orienter le choix des produits.");
    };
    source.src = reader.result;
  };
  reader.readAsDataURL(file);
}

$("#drop-zone").addEventListener("click", (event) => {
  if (event.target === $("#image-file") || event.target.closest("#remove-image")) return;
  $("#image-file").click();
});
$("#drop-zone").addEventListener("keydown", (event) => {
  if (event.target === $("#drop-zone") && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    $("#image-file").click();
  }
});
$("#drop-zone").addEventListener("dragover", (event) => {
  event.preventDefault();
  $("#drop-zone").classList.add("dragging");
});
$("#drop-zone").addEventListener("dragleave", (event) => {
  if (!event.relatedTarget || !$("#drop-zone").contains(event.relatedTarget)) $("#drop-zone").classList.remove("dragging");
});
$("#drop-zone").addEventListener("drop", (event) => {
  event.preventDefault();
  $("#drop-zone").classList.remove("dragging");
  loadImageFile(event.dataTransfer.files?.[0]);
});
$("#image-file").addEventListener("change", (event) => {
  loadImageFile(event.target.files?.[0]);
  event.target.value = "";
});
$("#remove-image").addEventListener("click", (event) => { event.stopPropagation(); resetImage(); });
$("#suggest-tags").addEventListener("click", suggestTags);
$("#save-draft").addEventListener("click", saveDraft);
$("#export-csv").addEventListener("click", exportCsv);
$("#history-toggle").addEventListener("click", () => showView("history"));
$("#new-listing").addEventListener("click", () => {
  populate({});
  chrome.storage.local.set({ currentDraft: null });
  showView("editor");
});
for (const field of Object.values(fields)) field.addEventListener("input", () => { updateCounts(); inspectRisk(); });
$("#apply-listing").addEventListener("click", async () => {
  const listing = listingFromForm();
  if (!listing.title && !listing.description && !listing.mainTag && !listing.tags.length) {
    showStatus("Ajoutez au moins un titre, une description ou un tag.", true);
    return;
  }
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab?.id || !/^https?:\/\/(www\.)?teepublic\.com\//.test(tab.url || "")) {
    showStatus("Ouvrez la page de création d’annonce TeePublic avant d’appliquer les champs.", true);
    return;
  }
  try {
    const result = await chrome.tabs.sendMessage(tab.id, { type: "APPLY_LISTING", listing });
    if (!result?.ok) {
      showStatus(result?.message || "Aucun champ reconnu sur cette page TeePublic.", true);
      return;
    }
    chrome.storage.local.set({ currentDraft: { ...listing, image: "" } });
    const missing = result.missing?.length ? ` Non trouvés : ${result.missing.join(", ")}.` : "";
    showStatus(`Champs appliqués : ${result.applied.join(", ")}.${missing} Vérifiez avant de publier.`);
  } catch {
    showStatus("La page n’a pas répondu. Rechargez TeePublic puis réessayez.", true);
  }
});

chrome.storage.local.get({ currentDraft: null, drafts: [] }, ({ currentDraft, drafts }) => {
  if (currentDraft) populate(drafts.find((item) => item.id === currentDraft.id) || currentDraft);
  else resetImage();
  updateCounts();
  inspectRisk();
});
