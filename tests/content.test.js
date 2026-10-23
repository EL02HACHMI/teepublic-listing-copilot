const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const core = require("../core.js");

class FakeEvent {
  constructor(type, options = {}) {
    this.type = type;
    Object.assign(this, options);
  }
}

class FakeInput {
  constructor({ id = "", name = "", placeholder = "", type = "text", value = "" } = {}) {
    this.id = id;
    this.name = name;
    this.placeholder = placeholder;
    this.type = type;
    this.disabled = false;
    this.readOnly = false;
    this.isContentEditable = false;
    this._value = value;
    this.events = [];
    this.attributes = { id, name, placeholder, type };
  }
  get value() { return this._value; }
  set value(value) { this._value = value; }
  getClientRects() { return [1]; }
  getAttribute(name) { return this.attributes[name] || null; }
  closest() { return null; }
  dispatchEvent(event) { this.events.push(event.type); }
}

class FakeTextArea extends FakeInput {}

function loadContentScript(fields, labels = {}) {
  let listener;
  const context = {
    ListingCore: core,
    HTMLInputElement: FakeInput,
    HTMLTextAreaElement: FakeTextArea,
    InputEvent: FakeEvent,
    Event: FakeEvent,
    CSS: { escape: (value) => value },
    document: {
      querySelector(selector) {
        const match = selector.match(/^label\[for="(.+)"\]$/);
        return match && labels[match[1]] ? { textContent: labels[match[1]] } : null;
      },
      querySelectorAll() { return fields; }
    },
    chrome: { runtime: { onMessage: { addListener(callback) { listener = callback; } } } }
  };
  const source = fs.readFileSync(require.resolve("../content.js"), "utf8");
  vm.runInNewContext(source, context);
  return (listing) => {
    let result;
    listener({ type: "APPLY_LISTING", listing }, {}, (value) => { result = value; });
    return JSON.parse(JSON.stringify(result));
  };
}

test("fills title, main tag, description, and supporting tags in their matching fields", () => {
  const fields = [
    new FakeInput({ id: "artwork-title", name: "artwork[title]" }),
    new FakeInput({ id: "artwork-main-tag", name: "artwork[main_tag]" }),
    new FakeTextArea({ id: "artwork-description", name: "artwork[description]" }),
    new FakeInput({ id: "artwork-tags", name: "artwork[tags]" })
  ];
  const apply = loadContentScript(fields);
  const result = apply({ title: "Chat astral", mainTag: "chat", description: "Un chat dans les étoiles", tags: ["space cat", "astronaut"] });
  assert.deepEqual(result.applied, ["title", "mainTag", "description", "tags"]);
  assert.deepEqual(result.missing, []);
  assert.deepEqual(fields.map((field) => field.value), ["Chat astral", "chat", "Un chat dans les étoiles", "space cat, astronaut"]);
});

test("does not confuse the primary tag input with the supporting tags input", () => {
  const fields = [
    new FakeInput({ id: "main-tag", name: "artwork[main_tag]" }),
    new FakeInput({ id: "support-tags", name: "artwork[tags]" })
  ];
  const apply = loadContentScript(fields);
  const result = apply({ mainTag: "cat", tags: ["space", "astronaut"] });
  assert.deepEqual(result.applied, ["mainTag", "tags"]);
  assert.deepEqual(fields.map((field) => field.value), ["cat", "space, astronaut"]);
});

test("does not fill account fields when a listing field is absent", () => {
  const username = new FakeInput({ id: "username", name: "username", placeholder: "Artist username" });
  const apply = loadContentScript([username]);
  const result = apply({ title: "Design title" });
  assert.equal(result.ok, false);
  assert.deepEqual(username.events, []);
  assert.equal(username.value, "");
});

test("supports older drafts by mapping their first tag to the main tag", () => {
  const fields = [new FakeInput({ name: "main_tag" }), new FakeInput({ name: "tags" })];
  const apply = loadContentScript(fields);
  const result = apply({ tags: ["cat", "space"] });
  assert.deepEqual(result.applied, ["mainTag", "tags"]);
  assert.deepEqual(fields.map((field) => field.value), ["cat", "space"]);
});
