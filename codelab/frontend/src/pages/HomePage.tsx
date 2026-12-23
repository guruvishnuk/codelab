import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getTopics, type TopicSummary } from "@/lib/api";

const FALLBACK_TOPICS: TopicSummary[] = [
  { slug: "python-basics", title: "Python Basics", summary: "Variables, data types, input(), f-strings, arithmetic." },
  { slug: "control-flow", title: "Control Flow", summary: "if/elif/else, boolean logic, for and while loops." },
  { slug: "strings", title: "Strings", summary: "Slicing, indexing, immutability, built-in string methods." },
  { slug: "functions-and-scope", title: "Functions & Scope", summary: "def, return values, default parameters, local vs global scope." },
  { slug: "lists-and-tuples", title: "Lists & Tuples", summary: "Arrays, mutations, list comprehensions, tuple unpacking." },
  { slug: "dictionaries-and-sets", title: "Dictionaries & Sets", summary: "Key-value hash maps, set operations, lookup efficiency." },
  { slug: "file-io-and-exceptions", title: "File I/O & Exceptions", summary: "Safe error handling with try/except and working with files." },
];

export default function HomePage() {
  const [topics, setTopics] = useState<TopicSummary[]>(FALLBACK_TOPICS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTopics()
      .then((data) => {
        if (data.length > 0) setTopics(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <span>⚡</span>
          <span>React + Vite Edition</span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Learn Python topic-by-topic.
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-300">
          Curated concept notes, an in-browser code playground, and instant automated test case evaluation.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/topics/python-basics"
            className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
          >
            Start Learning →
          </Link>
          <Link
            to="/search"
            className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:border-slate-500 transition-colors"
          >
            Search Curriculum
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Curriculum Tracks</h2>
          {loading && <span className="text-xs text-slate-400">Syncing...</span>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic, idx) => (
            <Link
              key={topic.slug}
              to={`/topics/${topic.slug}`}
              className="group rounded-xl border border-slate-800 bg-slate-900/70 p-5 transition-all hover:-translate-y-0.5 hover:border-emerald-500/50"
            >
              <div className="text-xs font-mono text-emerald-400">Track 0{idx + 1}</div>
              <h3 className="mt-1 text-lg font-bold text-white group-hover:text-emerald-300">
                {topic.title}
              </h3>
              <p className="mt-2 text-sm text-slate-400">{topic.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
