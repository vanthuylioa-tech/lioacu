import type { ContentBlock } from "@/lib/types";

/** Bài giới thiệu dài. Chỉ có chữ thuần, React tự thoát ký tự nên không cần lọc HTML. */
export function ProductBody({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="flex max-w-[860px] flex-col gap-3 rounded-[18px] border border-line bg-white p-5 text-[15px] leading-[26px] text-body lg:p-7 lg:text-base">
      {blocks.map((block, i) => {
        if (block.type === "heading") {
          return (
            <h3 key={i} className="mt-2 text-lg leading-7 font-bold text-ink first:mt-0">
              {block.text}
            </h3>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={i} className="flex list-disc flex-col gap-1.5 pl-5">
              {block.items.map((item, j) => (
                <li key={j}>
                  <LabelledText text={item} />
                </li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{block.text}</p>;
      })}
    </div>
  );
}

/** "Model: SH-10000" → nhãn in đậm, giống bài viết trên web cũ */
function LabelledText({ text }: { text: string }) {
  const match = text.match(/^([^:]{2,40}):\s+(.+)$/);
  if (!match) return text;
  return (
    <>
      <strong className="font-semibold text-ink">{match[1]}:</strong> {match[2]}
    </>
  );
}
