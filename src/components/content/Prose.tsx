import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Renders the small markdown-like format used by the Help Center and the legal pages:
 * paragraphs (blank-line separated), "## " subheadings, "- " bullets, "1. " steps,
 * "| a | b |" tables, **bold** and [label](href). Internal links use next/link.
 */

function inline(text: string, keyBase: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const key = `${keyBase}-${index++}`;
    if (match[1]) {
      parts.push(<strong key={key} className="font-semibold text-neutral-900">{match[1]}</strong>);
    } else {
      const href = match[3]!;
      const className = "font-medium text-primary-800 underline underline-offset-2 hover:text-primary-900";
      parts.push(
        href.startsWith("/") ? (
          <Link key={key} href={href} className={className}>{match[2]}</Link>
        ) : (
          <a key={key} href={href} className={className} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{match[2]}</a>
        ),
      );
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function Prose({ body, idPrefix = "p" }: { body: string; idPrefix?: string }) {
  const blocks = body.trim().split(/\n\s*\n/);
  return (
    <div className="space-y-4 text-[16px] leading-relaxed text-neutral-700">
      {blocks.map((block, blockIndex) => {
        const key = `${idPrefix}-${blockIndex}`;
        const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
        if (lines.length === 1 && lines[0]!.startsWith("## ")) {
          return <h3 key={key} className="pt-2 font-heading text-lg font-bold text-neutral-900">{inline(lines[0]!.slice(3), key)}</h3>;
        }
        if (lines[0]!.startsWith("## ")) {
          // A subheading followed by its content in the same block.
          return (
            <div key={key} className="space-y-3">
              <h3 className="pt-2 font-heading text-lg font-bold text-neutral-900">{inline(lines[0]!.slice(3), key)}</h3>
              <Prose body={lines.slice(1).join("\n")} idPrefix={`${key}s`} />
            </div>
          );
        }
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={key} className="list-disc space-y-2 pl-5 marker:text-primary-700">
              {lines.map((line, i) => <li key={i}>{inline(line.slice(2), `${key}-${i}`)}</li>)}
            </ul>
          );
        }
        if (lines.every((line) => /^\d+\. /.test(line))) {
          return (
            <ol key={key} className="list-decimal space-y-2 pl-5 marker:font-semibold marker:text-primary-800">
              {lines.map((line, i) => <li key={i}>{inline(line.replace(/^\d+\. /, ""), `${key}-${i}`)}</li>)}
            </ol>
          );
        }
        if (lines.every((line) => line.startsWith("|"))) {
          const rows = lines.filter((line) => !/^\|\s*-/.test(line)).map((line) => line.replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim()));
          const [head, ...rest] = rows;
          return (
            <div key={key} className="overflow-x-auto rounded-xl border border-neutral-200">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead className="bg-neutral-50 text-neutral-900">
                  <tr>{head!.map((cell, i) => <th key={i} className="border-b border-neutral-200 px-3 py-2 font-semibold">{inline(cell, `${key}-h${i}`)}</th>)}</tr>
                </thead>
                <tbody>
                  {rest.map((row, r) => (
                    <tr key={r} className="align-top odd:bg-white even:bg-neutral-50/60">
                      {row.map((cell, c) => <td key={c} className="border-b border-neutral-100 px-3 py-2">{inline(cell, `${key}-${r}-${c}`)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return <p key={key}>{inline(lines.join(" "), key)}</p>;
      })}
    </div>
  );
}
