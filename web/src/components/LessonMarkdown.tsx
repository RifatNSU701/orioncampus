import { isValidElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Award, Lightbulb } from "lucide-react";

interface LessonMarkdownProps {
  content: string;
}

function extractNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractNodeText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractNodeText(node.props.children);
  }
  return "";
}

export function LessonMarkdown({ content }: LessonMarkdownProps) {
  return (
    <div className="lesson-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h2 className="mt-9 mb-3.5 font-serif text-2xl font-semibold tracking-tight text-[#0F172A] first:mt-0">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className="mt-10 mb-3.5 border-b border-[#E2E8F0] pb-2 font-serif text-[23px] font-semibold tracking-tight text-[#0F172A] first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-7 mb-2.5 font-serif text-xl font-semibold text-[#0F172A]">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="my-4 text-[15.5px] leading-[1.82] text-[#1E293B] first:mt-0 last:mb-0">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="my-4 list-disc space-y-2.5 pl-6 text-[15.5px] leading-[1.78] text-[#1E293B]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-4 list-decimal space-y-2.5 pl-6 text-[15.5px] leading-[1.78] text-[#1E293B]">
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
          blockquote: ({ children }) => {
            const plainText = extractNodeText(children).trim();
            const isAnalogy = /^simple analogy:/i.test(plainText);
            const isInterviewTip = /^interview tip:/i.test(plainText);

            if (isAnalogy) {
              return (
                <aside
                  aria-label="Simple analogy callout"
                  className="my-6 rounded-r-lg border border-[#DBEAFE] border-l-4 border-l-[#1B3B8C] bg-[#F1F5FD] px-5 py-4 text-[14.5px] leading-[1.72] text-[#1E293B]"
                >
                  <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
                    <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Simple Analogy</span>
                  </div>
                  <div className="[&>p]:my-1.5 [&>p]:text-[14.5px] [&>p]:leading-[1.72] [&>p]:text-[#1E293B]">
                    {children}
                  </div>
                </aside>
              );
            }

            if (isInterviewTip) {
              return (
                <aside
                  aria-label="Interview and exam spotlight"
                  className="my-6 rounded-r-lg border border-[#FDE68A] border-l-4 border-l-[#B45309] bg-[#FFFBEB] px-5 py-4 text-[14.5px] leading-[1.72] text-[#78350F]"
                >
                  <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold tracking-wider text-[#B45309] uppercase">
                    <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Interview &amp; Exam Spotlight</span>
                  </div>
                  <div className="[&>p]:my-1.5 [&>p]:text-[14.5px] [&>p]:leading-[1.72] [&>p]:text-[#78350F] [&_strong]:text-[#451A03]">
                    {children}
                  </div>
                </aside>
              );
            }

            return (
              <blockquote className="my-6 rounded-r-lg border border-[#E2E8F0] border-l-4 border-l-[#1B3B8C] bg-[#FAF9F6] px-5 py-3.5 text-sm leading-relaxed text-[#334155]">
                {children}
              </blockquote>
            );
          },
          hr: () => <hr className="my-8 border-[#E2E8F0]" />,
          table: ({ children }) => (
            <div className="my-7 overflow-x-auto rounded-lg border border-[#E2E8F0] bg-[#FFFFFF]">
              <table className="w-full min-w-[500px] border-collapse text-left text-sm">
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
          tr: ({ children }) => (
            <tr className="transition-colors hover:bg-[#FAF9F6]/60">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="px-4 py-3.5 whitespace-nowrap">{children}</th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-3.5 align-top leading-relaxed text-[#1E293B]">
              {children}
            </td>
          ),
          pre: ({ children }) => (
            <pre className="my-6 overflow-x-auto rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-5 font-mono text-[13px] leading-[1.65] text-[#0F172A] [&_code]:rounded-none [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[13px]">
              {children}
            </pre>
          ),
          code: ({ children }) => (
            <code className="rounded border border-[#E2E8F0] bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[13px] text-[#0F172A]">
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
