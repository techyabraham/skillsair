import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getSchools, type SchoolSummary } from "@/lib/catalog";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

/** A real 404 that still helps: links to the schools and the most useful pages. */
export default async function NotFound() {
  const schools = await getSchools().catch((): SchoolSummary[] => []);
  const navSchools = schools.map(({ slug, name, oneLiner }) => ({ slug, name, oneLiner }));
  const withProgrammes = schools.filter((school) => school.programmes.length > 0);
  return (
    <>
      <Header schools={navSchools} />
      <main id="main" className="bg-white py-20 md:py-28">
        <div className="container-wide max-w-3xl">
          <p className="eyebrow">Error 404</p>
          <h1 className="mt-3 text-[2rem] font-bold leading-[1.1] text-navy md:text-[2.75rem]">We couldn&apos;t find that page</h1>
          <p className="mt-4 text-lg text-neutral-700">It may have moved. Try one of these instead:</p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {withProgrammes.slice(0, 6).map((school) => (
              <li key={school.slug}>
                <Link href={`/schools/${school.slug}`} className="flex h-full flex-col rounded-xl border border-neutral-200 p-4 hover:border-navy">
                  <span className="font-bold text-navy">{school.name}</span>
                  <span className="mt-1 text-sm text-neutral-600">{school.oneLiner}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
            <Link href="/" className="text-accent-700 hover:underline">Home</Link>
            <Link href="/schools" className="text-accent-700 hover:underline">All schools</Link>
            <Link href="/guides" className="text-accent-700 hover:underline">Guides</Link>
            <Link href="/quiz" className="text-accent-700 hover:underline">Career Match quiz</Link>
            <Link href="/faq" className="text-accent-700 hover:underline">FAQ</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
