import { NavLink } from "react-router-dom";
import { loreDocuments, normalizeLorePath } from "../../data/lore";

export function LoreIndex({ directory }: { directory: string }) {
  const currentDirectory = normalizeLorePath(directory);
  const subdirectories = new Map<string, string>();
  const currentDepth = currentDirectory
    ? currentDirectory.split("/").length
    : 0;
  const entries = loreDocuments.filter((document) => {
    const normalizedDirectory = normalizeLorePath(document.directory);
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
    loreDocuments
      .find(
        (document) => normalizeLorePath(document.directory) === currentDirectory,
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
