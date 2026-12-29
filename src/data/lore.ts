import type { LoreDocument, LoreInfoField } from "../types/Lore";

const markdownFiles = import.meta.glob<string>("../markdown/Lore/**/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

export function normalizeLorePath(path: string): string {
  return path
    .split("/")
    .filter(Boolean)
    .map((part) => part.trim().toLowerCase().replace(/\s+/g, "-"))
    .join("/");
}

function extractInitialInfo(content: string): {
  content: string;
  fields: LoreInfoField[];
} {
  const lines = content.split(/\r?\n/);
  const fields: LoreInfoField[] = [];
  let lineIndex = 0;

  for (; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex].trim();
    if (!line && fields.length > 0) continue;

    const match = line.match(/^\*\*(.+?):?\*\*:?\s*(.+)$/);
    if (!match) break;

    fields.push({
      label: match[1].trim(),
      value: match[2].trim(),
    });
  }

  return {
    content: fields.length
      ? lines.slice(lineIndex).join("\n").trimStart()
      : content,
    fields,
  };
}

function parseDocument(path: string, markdown: string): LoreDocument {
  const relativePath = path
    .replace("../markdown/Lore/", "")
    .replace(/\.md$/i, "");
  const segments = relativePath.split("/");
  const title = segments[segments.length - 1];
  const frontmatter = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  const aliasList = frontmatter?.[1].match(
    /(?:^|\r?\n)aliases:\s*\r?\n((?:[ \t]+-\s*.*(?:\r?\n|$))*)/,
  )?.[1];
  const aliases =
    aliasList?.split(/\r?\n/).flatMap((line) => {
      const match = line.match(/^\s*-\s*(.+?)\s*$/);
      return match ? [match[1].replace(/^["']|["']$/g, "")] : [];
    }) ?? [];
  const { content, fields } = extractInitialInfo(
    frontmatter ? markdown.slice(frontmatter[0].length) : markdown,
  );

  return {
    title,
    slug: segments
      .map((segment) =>
        encodeURIComponent(segment.toLowerCase().replace(/\s+/g, "-")),
      )
      .join("/"),
    directory: segments.slice(0, -1).join("/"),
    content,
    aliases,
    infoFields: fields,
  };
}

export const loreDocuments = Object.entries(markdownFiles).map(
  ([path, markdown]) => parseDocument(path, markdown),
);

const documentsByName = new Map<string, LoreDocument>();
for (const document of loreDocuments) {
  for (const name of [document.title, ...document.aliases, document.slug]) {
    documentsByName.set(normalizeLorePath(name), document);
  }
}

const populations = new Map<string, string>();
const sapientsDocument = loreDocuments.find(
  (document) => normalizeLorePath(document.title) === "sapients",
);
for (const [, population, speciesName] of sapientsDocument?.content.matchAll(
  /^Population;\s*(.+?)\s*\r?\n\[\[([^\]|#]+)(?:\|[^\]]+)?\]\]/gm,
) ?? []) {
  populations.set(normalizeLorePath(speciesName), population.trim());
}

export function getLoreDocument(path: string): LoreDocument | undefined {
  const normalizedPath = normalizeLorePath(path);
  return loreDocuments.find(
    (document) => normalizeLorePath(document.slug) === normalizedPath,
  );
}

export function loreDirectoryExists(path: string): boolean {
  const normalizedPath = normalizeLorePath(path);
  return (
    !normalizedPath ||
    loreDocuments.some((document) => {
      const directory = normalizeLorePath(document.directory);
      return (
        directory === normalizedPath || directory.startsWith(`${normalizedPath}/`)
      );
    })
  );
}

export function getLorePopulation(title: string): string | undefined {
  return populations.get(normalizeLorePath(title));
}

export function resolveLoreWikiLinks(markdown: string): string {
  return markdown.replace(/\[\[([^\]]+)\]\]/g, (_match, link: string) => {
    const [target, label] = link.split("|", 2);
    const pageTarget = target.split("#", 1)[0].trim();
    const document = documentsByName.get(normalizeLorePath(pageTarget));
    const display = (label ?? target.split("#", 1)[0]).trim();

    return document
      ? `[${display}](/kastorixv2/lore/${document.slug})`
      : display;
  });
}
