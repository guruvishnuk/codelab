import { Link, Route, Routes } from "react-router-dom";
import HomePage from "@/pages/HomePage";
import TopicPage from "@/pages/TopicPage";
import ExercisePage from "@/pages/ExercisePage";
import SearchPage from "@/pages/SearchPage";
import AboutPage from "@/pages/AboutPage";

function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-8">
      <h1 className="text-2xl font-bold text-white">{title}</h1>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-lg font-bold tracking-tight text-white">
            <span className="text-emerald-400">&lt;/&gt;</span> CodeLab
          </Link>
          <nav className="flex items-center gap-5 text-sm text-slate-300">
            <Link to="/topics/python-basics" className="hover:text-white">
              Topics
            </Link>
            <Link to="/profile" className="hover:text-white">
              Profile
            </Link>
            <Link to="/search" className="hover:text-white">
              Search
            </Link>
            <Link to="/login" className="rounded-lg bg-emerald-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-emerald-400">
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/topics/:slug" element={<TopicPage />} />
          <Route path="/exercises/:id" element={<ExercisePage />} />
          <Route
            path="/profile"
            element={<PlaceholderPage title="Learner Profile" description="XP, streaks, badges & recent solves (coming in PR #3)." />}
          />
          <Route path="/search" element={<SearchPage />} />
          <Route
            path="/admin"
            element={<PlaceholderPage title="Admin Portal" description="Manage curriculum topics & exercises (coming in PR #3)." />}
          />
          <Route
            path="/login"
            element={<PlaceholderPage title="Sign In" description="OAuth login (coming in PR #3)." />}
          />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="*"
            element={<PlaceholderPage title="404 — Page Not Found" description="The requested route does not exist." />}
          />
        </Routes>
      </main>
    </div>
  );
}
