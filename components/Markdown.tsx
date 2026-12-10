"use client";

// Renders the AI summary (markdown) with readable, large-ish styles.
// Raw HTML inside the markdown is NOT rendered (react-markdown's safe default).
import ReactMarkdown from "react-markdown";

export function Markdown({ children }: { children: string }) {
  return (
    <div className="flex flex-col gap-3 text-lg leading-relaxed text-slate-800">
      <ReactMarkdown
        components={{
          h1: ({ node: _node, ...props }) => <h3 className="mt-2 text-2xl font-bold text-slate-900" {...props} />,
          h2: ({ node: _node, ...props }) => <h3 className="mt-2 text-xl font-bold text-slate-900" {...props} />,
          h3: ({ node: _node, ...props }) => <h4 className="mt-1 text-lg font-bold text-slate-900" {...props} />,
          ol: ({ node: _node, ...props }) => <ol className="flex list-decimal flex-col gap-2 pl-7" {...props} />,
          ul: ({ node: _node, ...props }) => <ul className="flex list-disc flex-col gap-2 pl-7" {...props} />,
          strong: ({ node: _node, ...props }) => <strong className="font-bold text-slate-950" {...props} />,
          a: ({ node: _node, ...props }) => <a className="underline" target="_blank" rel="noreferrer" {...props} />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
