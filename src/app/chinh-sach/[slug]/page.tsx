import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IconArt } from "@/components/layout/page-hero";
import { SimplePage } from "@/components/layout/simple-page";
import { TextSections } from "@/components/layout/text-sections";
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
  if (!policy) return {};
  const path = `/chinh-sach/${policy.slug}`;
  return {
    title: policy.title,
    description: `${policy.title} của LIOA Cũ: ${policy.sections.map((s) => s.heading.toLowerCase()).join(", ")}.`,
    alternates: { canonical: path, types: { "text/markdown": `${path}.md` } },
  };
}

export default async function PolicyPage({ params }: Props) {
  const policy = await find(params);
  if (!policy) notFound();
  return (
    <SimplePage title={policy.title} href={`/chinh-sach/${policy.slug}`} art={<IconArt name="shield" />}>
      <TextSections sections={policy.sections} />
    </SimplePage>
  );
}
