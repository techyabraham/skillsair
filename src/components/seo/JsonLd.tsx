import { serialiseJsonLd, type JsonLdNode } from "@/lib/seo/jsonld";

/** Server-rendered JSON-LD. Pass a `graph(...)` document. */
export function JsonLd({ data }: { data: JsonLdNode }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseJsonLd(data) }} />;
}
