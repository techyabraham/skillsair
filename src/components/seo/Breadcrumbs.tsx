import Link from "next/link";
import { cn } from "@/lib/utils";

export interface Crumb {
  name: string;
  path: string;
}

/**
 * Visible breadcrumb trail (Home › … › current page). Mirrors the BreadcrumbList JSON-LD, so
 * search results can show the path instead of a bare URL. The last crumb is the current page.
 */
export function Breadcrumbs({ crumbs, tone = "light", className }: { crumbs: Crumb[]; tone?: "light" | "dark"; className?: string }) {
  const items = [{ name: "Home", path: "/" }, ...crumbs];
  const dark = tone === "dark";
  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm", className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((crumb, index) => {
          const last = index === items.length - 1;
          return (
            <li key={crumb.path} className="flex items-center gap-1.5">
              {index > 0 && <span aria-hidden="true" className={dark ? "text-neutral-400" : "text-neutral-400"}>›</span>}
              {last ? (
                <span aria-current="page" className={cn("font-medium", dark ? "text-white" : "text-neutral-900")}>{crumb.name}</span>
              ) : (
                <Link href={crumb.path} className={cn("hover:underline", dark ? "text-neutral-300 hover:text-white" : "text-neutral-600 hover:text-navy")}>
                  {crumb.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
