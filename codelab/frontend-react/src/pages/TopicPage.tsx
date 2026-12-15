import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getTopic, type TopicDetail } from "@/lib/api";

export default function TopicPage() {
  const { slug = "python-basics" } = useParams();
  const [topic, setTopic] = useState<TopicDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    getTopic(slug)
      .then(setTopic)
      .catch((err) => setError(err?.message || "Failed to load topic."));
  }, [slug]);

  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-6 text-rose-200">
        {error}
      </div>
    );
  }

  if (!topic) {
    return <div className="text-sm text-slate-400">Loading topic...</div>;
  }

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2 border-b border-slate-800 pb-6">
        <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
          Curriculum Track
        </div>
        <h1 className="text-3xl font-extrabold text-white">{topic.title}</h1>
        <p className="text-slate-300">{topic.summary}</p>
      </header>

      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="mb-3 text-lg font-bold text-white">Concept Notes</h2>
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-300">
          {topic.notes_md}
        </pre>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">
          Hands-on Challenges ({topic.exercises.length})
        </h2>
        <ul className="space-y-3">
          {topic.exercises.map((ex, idx) => (
            <li key={ex.id}>
              <Link
                to={`/exercises/${ex.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-4 hover:border-emerald-500/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 font-mono text-xs font-bold text-emerald-400">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-semibold text-white">{ex.title}</div>
                    <div className="text-xs capitalize text-slate-400">{ex.difficulty}</div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-400">
                  {ex.solved ? "Solved ✓" : "Solve →"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
