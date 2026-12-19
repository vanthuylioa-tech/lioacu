import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SimplePage } from "@/components/layout/simple-page";
import { policies } from "@/content/policies";

export const dynamicParams = false;

interface Props {
  params: Promise<{ slug: string }>;
}

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return policies.find((p) => p.slug === slug);
};

export function generateStaticParams() {
  return policies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const policy = await find(params);
  return policy ? { title: policy.title, alternates: { canonical: `/chinh-sach/${policy.slug}` } } : {};
}

export default async function PolicyPage({ params }: Props) {
  const policy = await find(params);
  if (!policy) notFound();
  return (
    <SimplePage title={policy.title} href={`/chinh-sach/${policy.slug}`}>
      <article className="flex max-w-[820px] flex-col gap-6 rounded-[18px] border border-line bg-white p-5 lg:p-8">
        {policy.sections.map((s) => (
          <section key={s.heading} className="flex flex-col gap-2">
            <h2 className="text-lg font-bold">{s.heading}</h2>
            {s.body.map((text) => (
              <p key={text} className="text-[15px] leading-[26px] text-body">{text}</p>
            ))}
          </section>
        ))}
      </article>
    </SimplePage>
  );
}
