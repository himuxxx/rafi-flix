// language: TypeScript, file: components/Row.tsx
import Card from "./Card";

interface Item {
  id: string; title: string; year: number; rating: number;
  genres: string[]; poster: string; banner: string; synopsis: string;
}

export default function Row({ title, items }: { title: string; items: Item[] }) {
  return (
    <section className="px-12">
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-none">
        {items.map((it) => <Card key={it.id} item={it} />)}
      </div>
    </section>
  );
}
