import Markdown from "react-markdown";
import gfm from "remark-gfm";
import { Children, isValidElement, type ReactNode } from "react";
function extract(node: ReactNode): string {
  return Children.toArray(node)
    .map((c) =>
      isValidElement<{ children: ReactNode }>(c)
        ? extract(c.props.children)
        : String(c),
    )
    .join("");
}
export function Article({
  body,
  copy,
  label,
  media,
  open,
}: {
  body: string;
  copy: (s: string) => void;
  label: string;
  media: Record<string, string>;
  open: (s: string) => void;
}) {
  return (
    <div className="article">
      <Markdown
        skipHtml
        remarkPlugins={[gfm]}
        components={{
          pre: ({ children }) => (
            <pre>
              <button onClick={() => copy(extract(children))}>{label}</button>
              {children}
            </pre>
          ),
          a: ({ href, children }) =>
            href?.startsWith("https://") ? (
              <button className="link" onClick={() => open(href)}>
                {children} ↗
              </button>
            ) : (
              <>{children}</>
            ),
          img: ({ src, alt }) =>
            typeof src === "string" &&
            Object.hasOwn(media, src) &&
            media[src] ? (
              src.endsWith(".mp4") ? (
                <video controls src={media[src]} />
              ) : (
                <img src={media[src]} alt={alt} />
              )
            ) : (
              <>{alt}</>
            ),
        }}
      >
        {body}
      </Markdown>
    </div>
  );
}
