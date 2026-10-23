const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../core.js");

test("normalizes accents and punctuation for comparisons", () => {
  assert.equal(core.normalizeText("Été, CHAT-art!"), "ete chat art");
});

test("parses comma and newline separated tags without hiding duplicates", () => {
  assert.deepEqual(core.parseTags("chat, espace\nchat,  lune "), ["chat", "espace", "chat", "lune"]);
});

test("suggests a main tag and up to fifteen unique total tags", () => {
  const result = core.suggestTags("chat astronaute lune humour cadeau", "", []);
  assert.equal(result.mainTag, "chat astronaute lune humour cadeau");
  assert.ok(result.supportTags.length <= 14);
  assert.equal(core.allTags(result.mainTag, result.supportTags).length, 15);
  assert.equal(result.supportTags.some((tag) => core.normalizeText(tag) === core.normalizeText(result.mainTag)), false);
});

test("preserves a seller selected main tag and removes duplicate suggestions", () => {
  const result = core.suggestTags("chat astronaute", "Chat", ["astronaute", "CHAT"]);
  assert.equal(result.mainTag, "Chat");
  assert.equal(result.supportTags.filter((tag) => core.normalizeText(tag) === "chat").length, 0);
  assert.ok(result.supportTags.includes("astronaute"));
});

test("asks for more tags below six and warns about exact and redundant tags", () => {
  const messages = core.auditTags("chat", ["Chat", "chat art"], "chat art");
  assert.ok(messages.some((item) => item.text.includes("double")));
  assert.ok(messages.some((item) => item.text.includes("6 à 15")));
  assert.ok(messages.some((item) => item.text.includes("reprennent tous les mots")));
});

test("warns when the seller exceeds fifteen total tags", () => {
  const messages = core.auditTags("main", Array.from({ length: 15 }, (_, index) => `tag ${index + 1}`), "art");
  assert.ok(messages.some((item) => item.text.includes("16 tags")));
});

test("recommends product sets by aspect ratio and keeps every pick in the catalog", () => {
  for (const [width, height, label] of [[1600, 900, "Format paysage"], [900, 1600, "Format portrait"], [1000, 1000, "Format carré"]]) {
    const result = core.recommendProducts(width, height);
    assert.equal(result.label, label);
    assert.ok(result.picks.every((product) => result.products.includes(product)));
  }
});

test("maps new and legacy drafts to separate TeePublic fields", () => {
  assert.deepEqual(core.listingFormValues({ title: "Chat", mainTag: "chat", tags: ["space", "cat art"] }), {
    title: "Chat", mainTag: "chat", description: "", tags: "space, cat art"
  });
  assert.deepEqual(core.listingFormValues({ title: "Chat", tags: ["chat", "space"] }), {
    title: "Chat", mainTag: "chat", description: "", tags: "space"
  });
});

test("updates a draft by id, preserves same title on another design, and caps history at twelve", () => {
  const existing = [{ id: "one", title: "Same title" }, { id: "two", title: "Same title" }];
  const updated = core.upsertDraft(existing, { id: "one", title: "Same title", description: "Updated" });
  assert.equal(updated.length, 2);
  assert.equal(updated[0].description, "Updated");
  assert.equal(updated[1].id, "two");

  const longHistory = Array.from({ length: 15 }, (_, index) => ({ id: String(index) }));
  assert.equal(core.upsertDraft(longHistory, { id: "new" }).length, 12);
});

test("deletes only the selected draft and clears it if it is the active draft", () => {
  const drafts = [{ id: "one" }, { id: "two" }];
  assert.deepEqual(core.removeDraft(drafts, "one", { id: "one" }), {
    drafts: [{ id: "two" }], currentDraft: null
  });
  assert.deepEqual(core.removeDraft(drafts, "one", { id: "two" }), {
    drafts: [{ id: "two" }], currentDraft: { id: "two" }
  });
});

test("exports UTF 8 CSV with escaped quotes, commas, and newlines", () => {
  const csv = core.exportCsv([{
    title: 'Chat "astral"', description: "ligne 1\nligne 2", idea: "chat, lune", mainTag: "chat", tags: ["space"], updatedAt: "2026-10-23"
  }]);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes('"Chat ""astral"""'));
  assert.ok(csv.includes('"ligne 1\nligne 2"'));
  assert.ok(csv.includes('"chat, lune"'));
});
