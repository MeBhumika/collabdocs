import assert from "node:assert/strict";
import test from "node:test";
import { textToRichDocument } from "./richText";

test("text imports become editable paragraphs and keep blank lines", () => {
  const document = JSON.parse(textToRichDocument("First line\n\nThird line"));

  assert.equal(document.type, "doc");
  assert.deepEqual(document.content, [
    {
      type: "paragraph",
      content: [{ type: "text", text: "First line" }],
    },
    { type: "paragraph" },
    {
      type: "paragraph",
      content: [{ type: "text", text: "Third line" }],
    },
  ]);
});
