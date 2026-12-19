import type { Metadata } from "next";
import { articles } from "@/features/home/data/home-content";

export const articleParams = () => articles.map(({ slug }) => ({ slug }));

export function articleMetadata(slug: string): Metadata {
  const article = articles.find((a) => a.slug === slug);
  return article ? { title: article.title, description: article.text, alternates: { canonical: `/articles/${article.slug}` } } : {};
}
