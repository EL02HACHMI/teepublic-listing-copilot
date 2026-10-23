const test = require("node:test");
const assert = require("node:assert/strict");
const { cleanListing, extractOutputText, generateListing } = require("../ai.js");

test("cleans generated listing, removes duplicate tags and respects field limits", () => {
  const listing = cleanListing({
    subject: " A cat under the moon ",
    title: "x".repeat(120),
    description: "d".repeat(600),
    mainTag: "Cat",
    tags: ["cat", "moon", " Moon ", "night sky"],
    mainTagReason: "A cat is the central subject."
  });
  assert.equal(listing.idea, "A cat under the moon");
  assert.equal(listing.title.length, 100);
  assert.equal(listing.description.length, 500);
  assert.deepEqual(listing.tags, ["moon", "night sky"]);
});

test("extracts only Responses API output text blocks", () => {
  assert.equal(extractOutputText({ output: [
    { type: "reasoning", content: [{ text: "skip" }] },
    { type: "message", content: [{ type: "output_text", text: "{\"title\":\"Moon cat\"}" }] }
  ] }), '{"title":"Moon cat"}');
});

test("sends image and JSON request to Groq vision and returns a listing", async () => {
  let request;
  const fetchMock = async (url, options) => {
    request = { url, options };
    return {
      ok: true,
      json: async () => ({ choices: [{ message: { content: JSON.stringify({
        subject: "A cat beneath a moon", title: "Moon Cat Illustration", description: "A sleepy cat watches the moon. A calm gift for cat lovers.", mainTag: "moon cat", tags: ["cat", "moon", "night sky", "sleepy cat", "celestial art"], mainTagReason: "It describes both the subject and the scene." }) } }] })
    };
  };
  const listing = await generateListing("data:image/webp;base64,AAAA", "test-secret", "English", "groq", fetchMock);
  assert.equal(request.url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(request.options.headers.Authorization, "Bearer test-secret");
  const payload = JSON.parse(request.options.body);
  assert.equal(payload.model, "qwen/qwen3.8-27b");
  assert.equal(payload.response_format.type, "json_object");
  assert.equal(payload.messages[0].content[1].image_url.url, "data:image/webp;base64,AAAA");
  assert.equal(listing.mainTag, "moon cat");
  assert.equal(listing.tags.length, 5);
});

test("keeps OpenAI available as an alternate vision provider", async () => {
  let request;
  const fetchMock = async (url, options) => {
    request = { url, options };
    return { ok: true, json: async () => ({ output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify({ subject: "cat", title: "Moon Cat", description: "A cat under a moon.", mainTag: "moon cat", tags: ["cat", "moon", "night", "cute", "space"], mainTagReason: "The central subject." }) }] }] }) };
  };
  await generateListing("data:image/webp;base64,AAAA", "test-secret", "English", "openai", fetchMock);
  assert.equal(request.url, "https://api.openai.com/v1/responses");
  assert.equal(JSON.parse(request.options.body).model, "gpt-4o-mini");
});

test("reports invalid key and missing image before making a request", async () => {
  await assert.rejects(generateListing("", "key", "English"), /Ajoutez d’abord l’image/);
  await assert.rejects(generateListing("data:image/webp;base64,a", "", "English"), /Configurez votre clé API/);
});

test("turns API authentication failures into useful setup feedback", async () => {
  const fetchMock = async () => ({ ok: false, status: 401 });
  await assert.rejects(generateListing("data:image/webp;base64,a", "bad-key", "English", "groq", fetchMock), /Clé API Groq refusée/);
});
