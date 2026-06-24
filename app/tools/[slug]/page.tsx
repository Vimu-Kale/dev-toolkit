import type { Metadata } from "next";
import { tools, getTool } from "@/src/tools/registry";
import { ToolView } from "@/src/components/tool/tool-view";

/** One static page per tool, generated from the registry at build time. */
export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.id }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const tool = getTool(params.slug);
  if (!tool) return { title: "Tool" };
  return { title: tool.name, description: tool.description };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  return <ToolView id={params.slug} />;
}
