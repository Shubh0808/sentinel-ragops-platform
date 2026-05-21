export function normalizeText(text) {
  return String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

export function chunkDocuments(documents, options = {}) {
  const chunkSize = options.chunkSize ?? 420;
  const overlap = options.overlap ?? 70;
  if (overlap >= chunkSize) {
    throw new Error("overlap must be smaller than chunkSize");
  }

  const chunks = [];
  for (const document of documents ?? []) {
    const text = normalizeText(document.text);
    if (!document.id || !text) {
      continue;
    }

    let cursor = 0;
    let index = 0;
    while (cursor < text.length) {
      const end = Math.min(cursor + chunkSize, text.length);
      const body = text.slice(cursor, end).trim();
      if (body) {
        chunks.push({
          id: document.id + ":" + index,
          documentId: document.id,
          title: document.title ?? document.id,
          text: body,
          metadata: document.metadata ?? {},
          ordinal: index
        });
      }
      if (end === text.length) {
        break;
      }
      cursor = Math.max(end - overlap, cursor + 1);
      index += 1;
    }
  }
  return chunks;
}
