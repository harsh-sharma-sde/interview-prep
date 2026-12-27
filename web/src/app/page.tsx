import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { api, requireUser } from "@/lib/api";
import type { Blog } from "@/lib/types";

type HomeProps = { searchParams: Promise<{ type?: Blog["type"]; page?: string }> };

export default function Home({ searchParams }: HomeProps) {
  return (
    <Suspense fallback={<main className="page-shell"><p className="page-description">Loading your preparation library...</p></main>}>
      <HomePage searchParams={searchParams} />
    </Suspense>
  );
}

async function HomePage({ searchParams }: HomeProps) {
  await connection();
  const user = await requireUser();
  const { type, page = "1" } = await searchParams;
  const n = Math.max(1, Number(page) || 1);
  const { data = [] } = await (await api()).GET("/blogs", { params: { query: { type, offset: (n - 1) * 20 } } });
  const categories: { label: string; value?: Blog["type"] }[] = [
    { label: "Everything" },
    { label: "Prep guides", value: "prep" },
    { label: "Company", value: "company" },
    { label: "Topics", value: "topic" },
  ];
  const typeLabels: Record<Blog["type"], string> = {
    prep: "Prep guide",
    company: "Company interview",
    topic: "Topic preparation",
  };

  return (
    <div className="page-shell">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="hero-kicker">Your interview prep space</p>
          <h1 id="home-title" className="hero-title">Make your next interview your best one.</h1>
          <p className="hero-description">Clear explanations, useful questions, and focused practice to help you walk in with confidence.</p>
        </div>
        {user.role === "admin" && (
          <div className="hero-actions">
            <Link className="button button-primary" href="/admin/new">Create a guide <span aria-hidden="true">→</span></Link>
          </div>
        )}
      </section>

      <section className="library-section" aria-labelledby="library-title">
        <div className="library-toolbar">
          <div>
            <p className="eyebrow">Explore and practice</p>
            <h2 id="library-title" className="section-title">Preparation library</h2>
          </div>
          <nav className="filter-nav" aria-label="Filter preparation guides">
            {categories.map((category) => {
              const href = category.value ? `/?type=${category.value}` : "/";
              const active = type === category.value || (!type && !category.value);
              return (
                <Link
                  key={category.label}
                  href={href}
                  className={`filter-pill${active ? " is-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {category.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {data.length === 0 ? (
          <div className="empty-state">
            <strong>No guides in this view yet</strong>
            <span>Try another category or check back as new preparation material is added.</span>
          </div>
        ) : (
          <ul className="post-grid">
            {data.map((blog) => (
              <li key={blog.id}>
                <Link className="post-card" href={`/blogs/${blog.id}`}>
                  <div className="post-card-top">
                    <span className="type-badge">{typeLabels[blog.type]}</span>
                    <span className="post-arrow" aria-hidden="true">↗</span>
                  </div>
                  <h3 className="post-title">{blog.title}</h3>
                  {blog.type === "company" && (
                    <p className="post-subtitle">{[blog.company, blog.role].filter(Boolean).join(" · ")}</p>
                  )}
                  {blog.type !== "company" && blog.sections[0]?.name && (
                    <p className="post-subtitle">{blog.sections[0].name}</p>
                  )}
                  <div className="post-card-foot">
                    <span>{blog.sections.length} {blog.sections.length === 1 ? "section" : "sections"}</span>
                    <span>Open guide <span aria-hidden="true">→</span></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {data.length === 20 && (
          <div className="pagination-row">
            <Link className="button button-secondary" href={{ query: { ...(type && { type }), page: n + 1 } }}>
              Older guides <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
