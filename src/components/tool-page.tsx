import { useState } from "react";
import { CONTENT } from "@/lib/content";
import { UI, type Locale } from "@/lib/i18n";
import { PageShell } from "./page-shell";
import { Downloader } from "./downloader";
import { AdSlot } from "./ad-slot";
import type { MediaKind } from "@/lib/tiktok/types";

export function ToolPage({ locale, kind }: { locale: Locale; kind: "audio" | "stories" }) {
  const content = CONTENT[locale][kind];
  return <PageShell locale={locale}>
    <section className="page-hero"><span className="eyebrow">TikDrop</span><h1 className="page-title mt-5">{content.title}</h1><p className="page-intro">{content.intro}</p></section>
    <div className="page-tool"><Downloader locale={locale} initialKind={kind === "audio" ? "audio" : "video"} showHistory={false} /></div>
    <section className="content-section"><div className="content-card mx-auto max-w-3xl"><h2>{UI[locale].rights}</h2><p>{content.description} {UI[locale].noAffiliation}</p></div></section>
    <div className="mx-auto max-w-6xl px-5 sm:px-8"><AdSlot locale={locale} position="bottom" /></div>
  </PageShell>;
}

interface ProfilePost { tiktok_id: string; thumb: string | null; video: string }

export function ProfilePage({ locale }: { locale: Locale }) {
  const content = CONTENT[locale].profile;
  const t = UI[locale];
  const [user, setUser] = useState("");
  const [posts, setPosts] = useState<ProfilePost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const load = async () => {
    setLoading(true); setError(false); setPosts([]); setSelected(null);
    try {
      const response = await fetch("/api/resolve-profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user }) });
      const body: unknown = await response.json();
      if (!response.ok || !body || typeof body !== "object" || !Array.isArray((body as Record<string, unknown>)["posts"])) throw new Error("profile");
      setPosts((body as { posts: ProfilePost[] }).posts);
    } catch { setError(true); } finally { setLoading(false); }
  };
  return <PageShell locale={locale}>
    <section className="page-hero"><span className="eyebrow">TikDrop</span><h1 className="page-title mt-5">{content.title}</h1><p className="page-intro">{content.intro}</p></section>
    <section className="page-tool"><div className="glass-panel downloader-card"><label className="field-label mt-0" htmlFor="profile-user">{t.profileLabel}</label><div className="url-row"><input id="profile-user" className="url-input" value={user} onChange={(event) => setUser(event.target.value)} placeholder={t.profilePlaceholder} autoComplete="off" /><button type="button" className="button-primary" disabled={loading || !user.trim()} onClick={() => void load()}>{loading ? t.profileLoading : t.profileButton}</button></div><p className="form-note">{t.publicOnly}</p><div aria-live="polite" aria-atomic="true">{error && <p className="status-message" role="alert">{t.errorProviders}</p>}{!loading && !error && posts.length === 0 && <p className="mt-5 text-sm text-muted-foreground">{t.profileEmpty}</p>}</div></div></section>
    {posts.length > 0 && <section className="content-section"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{posts.map((post) => <article className="content-card" key={post.tiktok_id}>{post.thumb ? <img className="mb-4 aspect-[4/5] w-full rounded-2xl object-cover" src={post.thumb} alt="" loading="lazy" /> : <div className="result-placeholder mb-4 aspect-[4/5] w-full" aria-hidden="true">TD</div>}<p className="text-sm text-muted-foreground">TikTok · {post.tiktok_id}</p><button type="button" className="button-secondary mt-4 w-full" onClick={() => setSelected(post.video)}>{t.useLink}</button></article>)}</div></section>}
    {selected && <section className="page-tool pb-8" id="profile-downloader"><Downloader key={selected} locale={locale} initialUrl={selected} showHistory={false} /></section>}
    <div className="mx-auto max-w-6xl px-5 sm:px-8"><AdSlot locale={locale} position="bottom" /></div>
  </PageShell>;
}

export function BlogPage({ locale }: { locale: Locale }) {
  const content = CONTENT[locale];
  return <PageShell locale={locale}><section className="page-hero"><span className="eyebrow">TikDrop Journal</span><h1 className="page-title mt-5">{content.blogTitle}</h1><p className="page-intro">{content.blogDescription}</p></section><section className="content-section"><div className="blog-grid">{content.articles.map((article) => <article className="blog-card" key={article.slug} id={article.slug}><h2>{article.title}</h2><p className="excerpt">{article.excerpt}</p>{article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</article>)}</div></section></PageShell>;
}
