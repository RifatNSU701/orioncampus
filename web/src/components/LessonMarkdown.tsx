"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface LessonMarkdownProps {
  content: string;
}

export function LessonMarkdown({ content }: LessonMarkdownProps) {
  return (
    <div className="lesson-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h2 className="mt-8 mb-3 font-serif text-2xl font-semibold tracking-tight text-[#0F172A] first:mt-0">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className="mt-9 mb-3 border-b border-[#E2E8F0] pb-2 font-serif text-2xl font-semibold tracking-tight text-[#0F172A] first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-6 mb-2 font-serif text-xl font-semibold text-[#0F172A]">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="my-4 text-[15.5px] leading-[1.8] text-[#1E293B]">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="my-4 list-disc space-y-2 pl-6 text-[15.5px] leading-[1.75] text-[#1E293B]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-4 list-decimal space-y-2 pl-6 text-[15.5px] leading-[1.75] text-[#1E293B]">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-[#0F172A]">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-[#334155]">{children}</em>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-5 rounded-r-md border-l-2 border-[#1B3B8C] bg-[#EFF4FC]/70 px-4 py-3 text-sm leading-relaxed text-[#334155]">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8 border-[#E2E8F0]" />,
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-lg border border-[#E2E8F0] bg-[#FFFFFF]">
              <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold tracking-wide text-[#475569] uppercase">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-[#E2E8F0]">{children}</tbody>
          ),
          tr: ({ children }) => <tr>{children}</tr>,
          th: ({ children }) => <th className="px-4 py-3">{children}</th>,
          td: ({ children }) => (
            <td className="px-4 py-3 align-top text-[#1E293B]">{children}</td>
          ),
          pre: ({ children }) => (
            <pre className="my-5 overflow-x-auto rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-4 font-mono text-[13px] leading-relaxed text-[#0F172A] [&_code]:rounded-none [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[13px]">
              {children}
            </pre>
          ),
          code: ({ children }) => (
            <code className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[13px] text-[#0F172A]">
              {children}
            </code>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              className="font-medium text-[#1B3B8C] underline underline-offset-2 hover:text-[#152E6E]"
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
