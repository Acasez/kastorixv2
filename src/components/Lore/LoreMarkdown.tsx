import ReactMarkdown, { type Components } from "react-markdown";
import { NavLink } from "react-router-dom";
import { resolveLoreWikiLinks } from "../../data/lore";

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

export function LoreMarkdown({ content }: { content: string }) {
  return (
    <ReactMarkdown components={markdownComponents}>
      {resolveLoreWikiLinks(content)}
    </ReactMarkdown>
  );
}
