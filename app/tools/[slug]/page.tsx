import type { Metadata } from "next";
import { tools, getTool } from "@/src/tools/registry";
import { ToolView } from "@/src/components/tool/tool-view";

/** One static page per tool, generated from the registry at build time. */
export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.id }));
}

export const dynamicParams = false;

// Next.js 16: `params` is async (a Promise) in pages and generateMetadata.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return { title: "Tool" };
  return { title: tool.name, description: tool.description };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ToolView id={slug} />;
}
