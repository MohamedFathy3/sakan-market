import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Article } from "@/features/home/data/home-content";
import { formatDate } from "@/lib/utils";

export function ArticleCard({ article }: { article: Article }) {
  const href = `/articles/${article.slug}`;
  return (
    <article className="article-card">
      <Link href={href} className="article-image"><img src={article.image} alt="" /></Link>
      <div className="article-body">
        <Link href={href}><h3>{article.title}</h3></Link>
        <time dateTime={article.date}>{formatDate(article.date)}</time>
        <p>{article.text}</p>
        <div className="article-foot">
          <Link href={href} className="read-more">اقرأ المزيد...</Link>
          <span>فريق {siteConfig.name}</span>
          <span className="agent-avatar">{siteConfig.name.charAt(0)}</span>
        </div>
      </div>
    </article>
  );
}
