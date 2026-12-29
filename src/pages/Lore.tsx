import ReactMarkdown, { type Components } from "react-markdown";
import { NavLink, useLocation } from "react-router-dom";

interface LoreDocument {
  title: string;
  slug: string;
  directory: string;
  content: string;
  aliases: string[];
}

const markdownFiles = import.meta.glob<string>("../markdown/Lore/**/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

function normalizePath(path: string): string {
  return path
    .split("/")
    .filter(Boolean)
    .map((part) => part.trim().toLowerCase().replace(/\s+/g, "-"))
    .join("/");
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

  return {
    title,
    slug: segments
      .map((segment) =>
        encodeURIComponent(segment.toLowerCase().replace(/\s+/g, "-")),
      )
      .join("/"),
    directory: segments.slice(0, -1).join("/"),
    content: frontmatter ? markdown.slice(frontmatter[0].length) : markdown,
    aliases,
  };
}

const documents = Object.entries(markdownFiles).map(([path, markdown]) =>
  parseDocument(path, markdown),
);

const documentsByName = new Map<string, LoreDocument>();
for (const document of documents) {
  for (const name of [document.title, ...document.aliases, document.slug]) {
    documentsByName.set(normalizePath(name), document);
  }
}

function resolveWikiLinks(markdown: string): string {
  return markdown.replace(/\[\[([^\]]+)\]\]/g, (_match, link: string) => {
    const [target, label] = link.split("|", 2);
    const pageTarget = target.split("#", 1)[0].trim();
    const document = documentsByName.get(normalizePath(pageTarget));
    const display = (label ?? target.split("#", 1)[0]).trim();

    return document
      ? `[${display}](/kastorixv2/lore/${document.slug})`
      : display;
  });
}

const markdownComponents: Components = {
  a: ({ href, children }) =>
    href?.startsWith("/kastorixv2/lore/") ? (
      <NavLink
        className="text-orange-400 underline hover:text-orange-300"
        to={href}
      >
        {children}
      </NavLink>
    ) : (
      <a
        className="text-orange-400 underline hover:text-orange-300"
        href={href}
      >
        {children}
      </a>
    ),
  h2: ({ children }) => (
    <h2 className="my-6 text-3xl font-bold text-orange-400">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="my-4 text-2xl font-semibold text-orange-300">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="my-3 text-xl font-semibold">{children}</h4>
  ),
  p: ({ children }) => <p className="my-4 leading-relaxed">{children}</p>,
  ul: ({ children }) => (
    <ul className="my-4 list-disc space-y-2 pl-8">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-4 list-decimal space-y-2 pl-8">{children}</ol>
  ),
  li: ({ children }) => <li>{children}</li>,
};

function LoreIndex({ directory }: { directory: string }) {
  const currentDirectory = normalizePath(directory);
  const subdirectories = new Map<string, string>();
  const currentDepth = currentDirectory
    ? currentDirectory.split("/").length
    : 0;
  const entries = documents.filter((document) => {
    const normalizedDirectory = normalizePath(document.directory);
    if (
      normalizedDirectory !== currentDirectory &&
      !normalizedDirectory.startsWith(
        currentDirectory ? `${currentDirectory}/` : "",
      )
    ) {
      return false;
    }

    const remainder = currentDirectory
      ? normalizedDirectory.slice(currentDirectory.length + 1)
      : normalizedDirectory;
    if (remainder && normalizedDirectory !== currentDirectory) {
      const key = remainder.split("/")[0];
      subdirectories.set(key, document.directory.split("/")[currentDepth]);
    }
    return normalizedDirectory === currentDirectory;
  });
  const directoryTitle =
    documents
      .find(
        (document) => normalizePath(document.directory) === currentDirectory,
      )
      ?.directory.split("/")
      .pop() ?? currentDirectory.split("/").pop();

  return (
    <main className="mx-auto max-w-4xl px-6 py-10 text-text-flavor">
      <h1 className="mb-8 text-center text-5xl font-bold text-orange-500">
        {currentDirectory ? directoryTitle : "Lore"}
      </h1>
      {currentDirectory && (
        <NavLink className="text-orange-400 underline" to="/kastorixv2/lore">
          All lore
        </NavLink>
      )}
      {subdirectories.size > 0 && (
        <section className="my-6">
          <h2 className="mb-3 text-2xl font-semibold text-orange-400">
            Categories
          </h2>
          <ul className="list-disc space-y-2 pl-8">
            {[...subdirectories.entries()]
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([key, name]) => {
                const path = currentDirectory
                  ? `${currentDirectory}/${key}`
                  : key;
                return (
                  <li key={path}>
                    <NavLink
                      className="text-orange-400 underline"
                      to={`/kastorixv2/lore/${path}`}
                    >
                      {name}
                    </NavLink>
                  </li>
                );
              })}
          </ul>
        </section>
      )}
      {entries.length > 0 && (
        <section className="my-6">
          <h2 className="mb-3 text-2xl font-semibold text-orange-400">Pages</h2>
          <ul className="list-disc space-y-2 pl-8">
            {entries.map((document) => (
              <li key={document.slug}>
                <NavLink
                  className="text-orange-400 underline"
                  to={`/kastorixv2/lore/${document.slug}`}
                >
                  {document.title}
                </NavLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

export default function Lore() {
  const { pathname } = useLocation();
  const routePath = pathname.replace(/^\/kastorixv2\/lore\/?/, "");
  const normalizedPath = normalizePath(routePath);
  const document = documents.find(
    (item) => normalizePath(item.slug) === normalizedPath,
  );

  if (!document) {
    const directoryExists =
      !normalizedPath ||
      documents.some((item) => {
        const directory = normalizePath(item.directory);
        return (
          directory === normalizedPath ||
          directory.startsWith(`${normalizedPath}/`)
        );
      });

    return directoryExists ? (
      <LoreIndex directory={routePath} />
    ) : (
      <main className="mx-auto max-w-4xl px-6 py-10 text-text-flavor">
        <h1 className="text-center text-4xl font-bold text-orange-500">
          Lore page not found
        </h1>
        <NavLink
          className="mt-6 inline-block text-orange-400 underline"
          to="/kastorixv2/lore"
        >
          Browse all lore
        </NavLink>
      </main>
    );
  }

  return (
    <main className="portfolio-text mx-auto max-w-4xl px-6 py-10 text-xl text-text-flavor">
      <NavLink
        className="text-base text-orange-400 underline"
        to="/kastorixv2/lore"
      >
        All lore
      </NavLink>
      <h1 className="my-8 text-center text-5xl font-bold text-orange-500">
        {document.title}
      </h1>
      <ReactMarkdown components={markdownComponents}>
        {resolveWikiLinks(document.content)}
      </ReactMarkdown>
    </main>
  );
}
