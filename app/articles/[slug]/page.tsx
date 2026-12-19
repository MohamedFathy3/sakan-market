import type { Metadata } from "next";
import { articleMetadata, articleParams } from "@/features/content/server/article-metadata";
import { ArticlePage } from "@/features/content/views/article-page";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = articleParams;
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => articleMetadata((await params).slug);

export default ArticlePage;
