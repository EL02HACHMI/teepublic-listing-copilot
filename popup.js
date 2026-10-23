const $ = (selector) => document.querySelector(selector);
const { normalizeText, parseTags, uniqueByNormalized, allTags, auditTags: inspectTags, recommendProducts, suggestTags: createTagSuggestions, upsertDraft, removeDraft, exportCsv: createCsv } = ListingCore;
const fields = { title: $("#title"), description: $("#description"), idea: $("#design-idea"), mainTag: $("#main-tag"), tags: $("#tags") };
const status = $("#status");
const analyzeButton = $("#analyze-design");
let imageData = "";
let imageRatio = null;
let aiKey = "";
let aiProvider = "groq";
let activeDraftId = crypto.randomUUID();
const riskyTerms = ["disney", "pokemon", "pokémon", "marvel", "star wars", "harry potter", "nike", "adidas", "sanrio", "minecraft", "nintendo", "barbie"];

function rawTags(value = fields.tags.value) {
  return parseTags(value);
}

function uniqueTags(value = fields.tags.value) {
  return uniqueByNormalized(parseTags(value));
}

function completeTagList() {
  return allTags(fields.mainTag.value, rawTags());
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
  const concept = `${fields.idea.value} ${fields.title.value} ${fields.description.value}`;
  const messages = inspectTags(fields.mainTag.value, rawTags(), concept);
  for (const item of messages) {
    const line = document.createElement("div");
    line.className = `audit-item ${item.kind === "good" ? "" : item.kind}`;
    line.textContent = item.text;
    box.append(line);
  }
}

function analyzeProducts(width, height) {
  const recommendation = recommendProducts(width, height);
  imageRatio = recommendation.ratio;
  $("#ratio-label").textContent = recommendation.label;
  const list = $("#product-list");
  list.replaceChildren();
  for (const name of recommendation.products) {
    const chip = document.createElement("span");
    chip.className = `product-chip ${recommendation.picks.includes(name) ? "" : "muted"}`;
    chip.textContent = `${recommendation.picks.includes(name) ? "✓ " : ""}${name}`;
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
  return { id: activeDraftId, title: fields.title.value.trim(), description: fields.description.value.trim(), idea: fields.idea.value.trim(), mainTag: fields.mainTag.value.trim(), mainTagReason: $("#main-tag-reason").textContent, tags: rawTags(), image: imageData, ratio: imageRatio, updatedAt: new Date().toISOString() };
}

function populate(listing) {
  activeDraftId = listing.id || crypto.randomUUID();
  fields.title.value = listing.title || "";
  fields.description.value = listing.description || "";
  fields.idea.value = listing.idea || "";
  const storedTags = listing.tags || [];
  fields.mainTag.value = listing.mainTag || storedTags[0] || "";
  fields.tags.value = (listing.mainTag ? storedTags : storedTags.slice(1)).join(", ");
  $("#main-tag-reason").textContent = listing.mainTagReason || "";
  $("#main-tag-reason").hidden = !listing.mainTagReason;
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

function convertImageToPng(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error("Impossible de préparer l’image pour l’analyse."));
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Impossible de préparer l’image pour l’analyse."));
        return;
      }
      context.drawImage(image, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    image.src = dataUrl;
  });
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
    const updated = upsertDraft(drafts, listing);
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
          chrome.storage.local.set(removeDraft(drafts, item.id, currentDraft), renderHistory);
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
    const csv = createCsv(drafts);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "teepublic-listings.csv";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showStatus("Historique exporté en CSV.");
  });
}

function suggestTags() {
  const suggestions = createTagSuggestions(fields.idea.value, fields.mainTag.value, rawTags());
  if (!suggestions) {
    showStatus("Décrivez d’abord le sujet du design.", true);
    return;
  }
  fields.mainTag.value = suggestions.mainTag;
  fields.tags.value = suggestions.supportTags.join(", ");
  updateCounts();
  inspectRisk();
  showStatus("Idées ajoutées depuis votre description. Vérifiez chaque tag.");
}

async function analyzeDesign() {
  if (!imageData) {
    showStatus("Ajoutez l’image du design avant de lancer l’analyse.", true);
    return;
  }
  if (!aiKey) {
    $("#ai-settings").open = true;
    $("#api-key").focus();
    showStatus("Ajoutez votre clé API OpenAI pour analyser l’image.", true);
    return;
  }
  analyzeButton.disabled = true;
  analyzeButton.textContent = "Analyse du visuel en cours…";
  showStatus("Analyse du sujet, des mots-clés et de la description…");
  try {
    const analysisImage = aiProvider === "groq" ? await convertImageToPng(imageData) : imageData;
    const result = await ListingAI.generateListing(analysisImage, aiKey, $("#listing-language").value, aiProvider);
    fields.idea.value = result.idea;
    fields.title.value = result.title;
    fields.description.value = result.description;
    fields.mainTag.value = result.mainTag;
    fields.tags.value = result.tags.join(", ");
    $("#main-tag-reason").textContent = result.mainTagReason;
    $("#main-tag-reason").hidden = !result.mainTagReason;
    updateCounts();
    inspectRisk();
    showStatus("Annonce proposée depuis le visuel. Relisez les tags et les droits avant de publier.");
    const listing = listingFromForm();
    chrome.storage.local.set({ currentDraft: { ...listing, image: "" } });
  } catch (error) {
    showStatus(error.message || "L’analyse a échoué. Vérifiez la configuration et réessayez.", true);
  } finally {
    analyzeButton.disabled = false;
    analyzeButton.textContent = "Analyser le design et rédiger l’annonce";
  }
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
      $("#main-tag-reason").hidden = true;
      $("#main-tag-reason").textContent = "";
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
analyzeButton.addEventListener("click", analyzeDesign);
$("#save-api-key").addEventListener("click", () => {
  const entered = $("#api-key").value.trim();
  if (entered) aiKey = entered;
  aiProvider = $("#ai-provider").value;
  if (!aiKey) {
    showStatus("Saisissez une clé API avant de l’enregistrer.", true);
    return;
  }
  chrome.storage.local.set({ aiApiKey: aiKey, aiProvider, listingLanguage: $("#listing-language").value }, () => {
    if (chrome.runtime.lastError) showStatus("Impossible d’enregistrer la configuration localement.", true);
    else {
      $("#api-key").value = "";
      $("#api-key").placeholder = "Clé enregistrée sur cet appareil";
      showStatus(`Clé ${aiProvider === "groq" ? "Groq" : "OpenAI"} enregistrée localement. Elle n’est jamais envoyée à TeePublic.`);
    }
  });
});
$("#clear-api-key").addEventListener("click", () => {
  aiKey = "";
  $("#api-key").value = "";
  $("#api-key").placeholder = "sk-…";
  chrome.storage.local.remove(["aiApiKey", "openaiApiKey"], () => showStatus("Clé API supprimée de cet appareil."));
});
$("#ai-provider").addEventListener("change", () => {
  aiProvider = $("#ai-provider").value;
  $("#get-api-key").href = aiProvider === "groq" ? "https://console.groq.com/keys" : "https://platform.openai.com/api-keys";
  chrome.storage.local.set({ aiProvider });
});
$("#listing-language").addEventListener("change", () => chrome.storage.local.set({ listingLanguage: $("#listing-language").value }));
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

chrome.storage.local.get({ currentDraft: null, drafts: [], aiApiKey: "", openaiApiKey: "", aiProvider: "groq", listingLanguage: "English" }, ({ currentDraft, drafts, aiApiKey: savedKey, openaiApiKey, aiProvider: savedProvider, listingLanguage }) => {
  aiKey = savedKey || openaiApiKey || "";
  aiProvider = savedProvider || (openaiApiKey ? "openai" : "groq");
  $("#ai-provider").value = aiProvider;
  $("#get-api-key").href = aiProvider === "groq" ? "https://console.groq.com/keys" : "https://platform.openai.com/api-keys";
  $("#listing-language").value = listingLanguage;
  if (aiKey) $("#api-key").placeholder = "Clé enregistrée sur cet appareil";
  if (currentDraft) populate(drafts.find((item) => item.id === currentDraft.id) || currentDraft);
  else resetImage();
  updateCounts();
  inspectRisk();
});
