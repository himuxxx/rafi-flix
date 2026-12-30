// language: TypeScript, file: components/Row.tsx
import type { CatalogItem } from "@/lib/nf-catalog";
import Card from "./Card";

export default function Row({ title, items }: { title: string; items: CatalogItem[] }) {
  return (
    <section className="px-6 md:px-12">
      <h3 className="text-lg md:text-xl font-bold mb-3 text-neutral-100">{title}</h3>
      <div className="flex gap-3 overflow-x-auto pb-6 scrollbar-none">
        {items.map((it) => (
          <Card key={it.id} item={it} />
        ))}
      </div>
    </section>
  );
}
