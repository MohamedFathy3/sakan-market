import { notFound } from "next/navigation";
import { ArticleCard } from "@/features/home/components/article-card";
import { PageBanner } from "@/components/page-banner";
import { SectionTitle } from "@/components/section-title";
import { SiteShell } from "@/components/site-shell";
import { articles } from "@/features/home/data/home-content";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

const find = async ({ params }: Props) => {
  const { slug } = await params;
  return articles.find((article) => article.slug === slug);
};

export async function ArticlePage(props: Props) {
  const article = await find(props);
  if (!article) notFound();
  return (
    <SiteShell>
      <PageBanner title={article.title} image={article.image} crumbs={[{ label: "مقالات", href: "/#articles" }]}>
        <time dateTime={article.date}>{formatDate(article.date)}</time>
      </PageBanner>
      <article className="wrap article-content panel">
        {article.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </article>
      <section className="articles-band">
        <div className="wrap">
          <SectionTitle title="مقالات" accent="تانية" subtitle="كمل قراءة." />
          <div className="article-grid">
            {articles.filter((other) => other.slug !== article.slug).map((other) => <ArticleCard key={other.slug} article={other} />)}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
