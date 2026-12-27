import { useTitle } from "../../lib/useTitle";

export default function LegalPage({ title, intro, sections }) {
  useTitle(title);
  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="title">{title}</h1>
      <p className="muted mt-3 leading-relaxed">{intro}</p>
      <div className="mt-8 space-y-5">
        {sections.map(([heading, text]) => (
          <section key={heading} className="card p-6">
            <h2 className="mb-2 font-bold">{heading}</h2>
            <p className="muted text-sm leading-relaxed">{text}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
