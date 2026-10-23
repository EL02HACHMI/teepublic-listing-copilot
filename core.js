(function (root) {
  "use strict";

  function normalizeText(value) {
    return String(value || "").toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  function parseTags(value) {
    return String(value || "").split(/[\n,]/).map((tag) => tag.trim()).filter(Boolean);
  }

  function uniqueByNormalized(values) {
    return [...new Map(values.filter(Boolean).map((value) => [normalizeText(value), value.trim()])).values()];
  }

  function allTags(mainTag, supportTags) {
    return [String(mainTag || "").trim(), ...(supportTags || []).map((tag) => String(tag).trim())].filter(Boolean);
  }

  function auditTags(mainTag, supportTags, concept) {
    const tags = allTags(mainTag, supportTags);
    const unique = uniqueByNormalized(tags);
    const normalized = tags.map(normalizeText);
    const messages = [];
    const duplicateCount = normalized.length - new Set(normalized).size;

    if (duplicateCount) messages.push({ kind: "warning", text: `${duplicateCount} tag en double. Supprimez les répétitions.` });
    if (tags.length > 0 && tags.length < 6) messages.push({ kind: "warning", text: "TeePublic recommande généralement 6 à 15 tags pertinents au total. N’ajoutez pas de tags si vous n’en avez plus de pertinents." });
    if (tags.length > 15) messages.push({ kind: "warning", text: `${tags.length} tags saisis. La recommandation TeePublic est de 6 à 15 au total.` });
    if (unique.some((tag) => normalizeText(tag).split(" ").length > 5)) messages.push({ kind: "warning", text: "Un tag est très long. Vérifiez qu’il correspond à une recherche utile." });

    const wordSets = unique.map((tag) => normalizeText(tag).split(" ").filter(Boolean));
    const redundantPair = wordSets.some((words, index) => wordSets.some((other, otherIndex) => index !== otherIndex && words.length <= other.length && words.every((word) => other.includes(word))));
    if (redundantPair) messages.push({ kind: "warning", text: "Certains tags reprennent tous les mots d’un autre tag. Vérifiez qu’ils apportent chacun une recherche différente." });

    const normalizedConcept = normalizeText(concept);
    const unrelated = unique.filter((tag) => {
      const words = normalizeText(tag).split(" ").filter((word) => word.length > 2);
      return words.length && normalizedConcept && !words.some((word) => normalizedConcept.includes(word));
    });
    if (normalizedConcept && unrelated.length >= 4) {
      messages.push({ kind: "warning", text: `Plusieurs tags semblent éloignés du sujet saisi : ${unrelated.slice(0, 3).join(", ")}.` });
    }

    if (!messages.length && unique.length) messages.push({ kind: "good", text: "Pas de répétition détectée. Vérifiez la pertinence de chaque tag." });
    return messages;
  }

  function suggestTags(idea, currentMainTag, currentSupportTags) {
    const terms = normalizeText(idea).split(" ").filter((word) => word.length > 2);
    if (!terms.length) return null;

    const phrases = [String(idea).trim(), ...terms, ...terms.slice(0, 5).map((term) => `${term} art`), ...terms.slice(0, 4).map((term) => `${term} design`)];
    const suggestions = uniqueByNormalized(phrases);
    const mainTag = String(currentMainTag || "").trim() || suggestions.shift() || "";
    const mainKey = normalizeText(mainTag);
    const supportTags = uniqueByNormalized([...(currentSupportTags || []), ...suggestions])
      .filter((tag) => normalizeText(tag) !== mainKey)
      .slice(0, Math.max(0, 15 - (mainTag ? 1 : 0)));
    return { mainTag, supportTags };
  }

  function recommendProducts(width, height) {
    if (!(width > 0) || !(height > 0)) return { ratio: null, label: "Ajoutez une image", picks: [], products: ["T-shirt", "Sticker", "Poster", "Coque de téléphone", "Mug", "Sweat-shirt", "Sweat à capuche", "Tapisserie"] };
    const ratio = width / height;
    const label = ratio > 1.25 ? "Format paysage" : ratio < 0.8 ? "Format portrait" : "Format carré";
    const products = ["T-shirt", "Sticker", "Poster", "Coque de téléphone", "Mug", "Sweat-shirt", "Sweat à capuche", "Tapisserie"];
    const picks = ratio > 1.25
      ? ["T-shirt", "Sweat-shirt", "Tapisserie"]
      : ratio < 0.8
        ? ["Poster", "T-shirt", "Sweat à capuche"]
        : ["Sticker", "Coque de téléphone", "T-shirt"];
    return { ratio, label, picks, products };
  }

  function listingFormValues(listing) {
    const tags = listing.tags || [];
    const mainTag = listing.mainTag || tags[0] || "";
    const supportTags = listing.mainTag ? tags : tags.slice(1);
    return {
      title: listing.title || "",
      mainTag,
      description: listing.description || "",
      tags: supportTags.join(", ")
    };
  }

  function upsertDraft(drafts, listing, limit = 12) {
    return [listing, ...(drafts || []).filter((item) => item.id !== listing.id)].slice(0, limit);
  }

  function removeDraft(drafts, id, currentDraft) {
    return {
      drafts: (drafts || []).filter((item) => item.id !== id),
      currentDraft: currentDraft?.id === id ? null : currentDraft || null
    };
  }

  function csvEscape(value) {
    return `"${String(value ?? "").replaceAll('"', '""')}"`;
  }

  function exportCsv(drafts) {
    const rows = [["Titre", "Description", "Sujet", "Tag principal", "Tags complémentaires", "Date de mise à jour"], ...(drafts || []).map((item) => {
      const form = listingFormValues(item);
      return [form.title, form.description, item.idea || "", form.mainTag, form.tags, item.updatedAt || ""];
    })];
    return `\uFEFF${rows.map((row) => row.map(csvEscape).join(",")).join("\r\n")}`;
  }

  const api = { normalizeText, parseTags, uniqueByNormalized, allTags, auditTags, suggestTags, recommendProducts, listingFormValues, upsertDraft, removeDraft, exportCsv };
  root.ListingCore = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
