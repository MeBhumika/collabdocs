export const textToRichDocument = (text: string): string =>
  JSON.stringify({
    type: "doc",
    content: text.split(/\r?\n/).map((line) => ({
      type: "paragraph",
      ...(line.length > 0
        ? { content: [{ type: "text", text: line }] }
        : {}),
    })),
  });
