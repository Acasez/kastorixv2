import { NavLink, useLocation } from "react-router-dom";
import { LoreArticle } from "../components/Lore/LoreArticle";
import { LoreIndex } from "../components/Lore/LoreIndex";
import {
  getLoreDocument,
  loreDirectoryExists,
} from "../data/lore";

export default function Lore() {
  const { pathname } = useLocation();
  const routePath = pathname.replace(/^\/kastorixv2\/lore\/?/, "");
  const document = getLoreDocument(routePath);

  if (document) return <LoreArticle document={document} />;
  if (loreDirectoryExists(routePath)) {
    return <LoreIndex directory={routePath} />;
  }

  return (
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
