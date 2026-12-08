import { notFound } from "next/navigation";
import Link from "next/link";
import Hero from "@/components/Hero";
import { BlogBlock } from "@/components/BlogBlocks";
import { blogPosts, getBlogPost } from "@/data/blogPosts";
import { blogSeo } from "@/data/blogSeo";
import { cityPages } from "@/data/cityPages";
import ContactButton from "@/components/ContactButton";
import LivretCta from "@/components/LivretCta";
import PhoneLinks from "@/components/PhoneLinks";

// Articles destinés aux hôtels : le message de fin renvoie vers la démo du cahier, pas vers le livret.
const HOTEL_POSTS = ["cahier-de-consignes-hotel-histoire-numerique"];

const INVENTORY_POST = "inventaire-location-saisonniere-modele";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { year: "numeric", month: "long", day: "numeric" });

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  const url = `https://tourist-book.com/blog/${post.slug}`;
  // openGraph/twitter explicites : sinon la page hérite de ceux du layout
  // (« Tourist Book ») et Facebook n'affiche pas le titre de l'article.
  // L'image vient de opengraph-image.js (titre de l'article).
  const seo = blogSeo[post.slug];
  return {
    title: `${seo?.seoTitle ?? post.title} — Tourist Book`,
    description: seo?.description ?? post.metaDescription,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      url,
      siteName: "Tourist Book",
      locale: "fr_FR",
      title: post.title,
      description: post.metaDescription,
      publishedTime: post.publishedAt,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.metaDescription },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.metaDescription,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: "Tourist Book" },
    publisher: { "@type": "Organization", name: "Tourist Book", url: "https://tourist-book.com" },
    mainEntityOfPage: `https://tourist-book.com/blog/${post.slug}`,
  };
  const faq = blogSeo[post.slug]?.faq ?? null;
  const faqJsonLd = faq && { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  // Les articles sur les conciergeries visent des gens qui gèrent des logements pour d'autres : message adapté.
  const conciergerie = ["trouver-conciergerie-airbnb-courte-duree", "comment-devenir-concierge-airbnb", "tarif-conciergerie-airbnb-commission-menage", "comment-marche-une-conciergerie-airbnb", "que-propose-airbnb-frais-alternatives-rentabilite", "location-linge-airbnb-alpes-maritimes-draps-serviettes", "gestion-tarifs-location-saisonniere-difficultes-experts"].includes(post.slug);
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: "https://tourist-book.com" },
      { "@type": "ListItem", position: 2, name: "Blog", item: "https://tourist-book.com/blog" },
      { "@type": "ListItem", position: 3, name: post.title, item: `https://tourist-book.com/blog/${post.slug}` },
    ],
  };
  // Maillage interne : trois autres articles (les suivants dans la liste, en boucle).
  const idx = blogPosts.findIndex((p) => p.slug === post.slug);
  const related = [1, 2, 3].map((n) => blogPosts[(idx + n) % blogPosts.length]).filter((p) => p.slug !== post.slug);

  return (
    <main className="flex-1">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {faqJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />}
      <Hero compact backHref="/blog" backLabel="Blog" eyebrow={dateFormatter.format(new Date(post.publishedAt))} title={post.title} />
      <article className="mx-auto max-w-3xl px-6 py-10 sm:py-14">
        <div className="grid gap-10">
          {post.blocks.map((block, i) => (
            <BlogBlock key={i} block={block} />
          ))}
        </div>

        {faq && (
          <section className="mt-14" aria-labelledby="faq">
            <h2 id="faq" className="font-display italic text-2xl text-ink">Questions fréquentes</h2>
            <div className="mt-4 grid gap-3">
              {faq.map((f) => (
                <details key={f.q} className="rounded-lg border border-sand-dim bg-sand-card px-5 py-4">
                  <summary className="cursor-pointer font-bold text-ink">{f.q}</summary>
                  <p className="mt-2 text-sm text-ink/75">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {HOTEL_POSTS.includes(post.slug) ? (
          <div className="mt-14 rounded-xl border border-sand-dim bg-sand-card p-7 text-center">
            <p className="font-display italic text-xl text-ink">Vous gérez un hôtel ?</p>
            <p className="mx-auto mt-3 max-w-xl text-sm text-ink/75">Essayez le cahier de consignes 14 jours, gratuitement, sans carte bancaire. On configure votre premier service ensemble.</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
              <ContactButton locale="fr" variant="solid" intent="demo" />
              <Link href="/hotel" className="font-bold text-aqua-deep underline underline-offset-4">Découvrir l&apos;espace hôtels</Link>
            </div>
            <PhoneLinks topic="hotel" className="mt-3 text-ink/80" />
          </div>
        ) : (
        <div className="mt-14 rounded-xl border border-sand-dim bg-sand-card p-7 text-center">
          <p className="font-display italic text-xl text-ink">{post.slug === INVENTORY_POST ? "Votre inventaire dans le livret, signé à l'arrivée (offre Premium)" : conciergerie ? "Vous gérez des logements, pour vous ou pour vos propriétaires ?" : "Envie d'un livret comme celui-ci pour votre logement ?"}</p>
          {conciergerie && <p className="mx-auto mt-3 max-w-xl text-sm text-ink/75">Un seul compte gère autant de logements que vous le voulez : chacun a son livret numérique à votre logo, en français, anglais et espagnol, que vous modifiez en ligne sans rien imprimer.</p>}
          <LivretCta className="mt-4 justify-center" />
        </div>
        )}
        <section className="mt-12" aria-labelledby="related">
          <h2 id="related" className="font-display italic text-2xl text-ink">À lire aussi</h2>
          <ul className="mt-4 grid gap-3">
            {related.map((p) => (
              <li key={p.slug}><Link href={`/blog/${p.slug}`} className="font-bold text-aqua-deep underline underline-offset-4">{p.title}</Link></li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink/70">
            Pour aller plus loin : <Link href="/livret-accueil-interactif-video" className="font-bold text-aqua-deep underline underline-offset-4">le livret d&apos;accueil interactif</Link> et <Link href="/check-in-electronique-airbnb" className="font-bold text-aqua-deep underline underline-offset-4">le check-in électronique</Link>.
          </p>
          <p className="mt-3 text-sm text-ink/70">
            Votre logement est sur la Côte d&apos;Azur ? Découvrez le livret d&apos;accueil numérique pour{" "}
            {cityPages.map((c, i) => (
              <span key={c.slug}>{i > 0 ? (i === cityPages.length - 1 ? " et " : ", ") : ""}<Link href={`/livret-accueil-${c.slug}`} className="font-bold text-aqua-deep underline underline-offset-4">{c.city}</Link></span>
            ))}
            .
          </p>
        </section>
      </article>
    </main>
  );
}
