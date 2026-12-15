import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { searchEntities, type SearchResult } from "@/lib/api";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await searchEntities(query);
      setResults(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-white">Search Curriculum</h1>
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search topics or exercises (e.g. tuples, loops)..."
          className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {results && (
        <div className="space-y-4">
          {results.topics.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-slate-400">Topics</h2>
              {results.topics.map((t) => (
                <Link
                  key={t.slug}
                  to={`/topics/${t.slug}`}
                  className="block rounded-lg border border-slate-800 bg-slate-900/70 p-3 hover:border-emerald-500/50"
                >
                  <div className="font-semibold text-white">{t.title}</div>
                  <div className="text-xs text-slate-400">{t.summary}</div>
                </Link>
              ))}
            </div>
          )}

          {results.exercises.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-slate-400">Exercises</h2>
              {results.exercises.map((ex) => (
                <Link
                  key={ex.id}
                  to={`/exercises/${ex.id}`}
                  className="block rounded-lg border border-slate-800 bg-slate-900/70 p-3 hover:border-emerald-500/50"
                >
                  <div className="font-semibold text-white">{ex.title}</div>
                  <div className="text-xs text-slate-400">
                    {ex.topic_slug} · {ex.difficulty}
                  </div>
                </Link>
              ))}
            </div>
          )}

          {results.topics.length === 0 && results.exercises.length === 0 && (
            <p className="text-sm text-slate-400">No matching topics or exercises found.</p>
          )}
        </div>
      )}
    </div>
  );
}
