import { Link, Route, Routes } from "react-router-dom";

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
          <Route
            path="/"
            element={
              <PlaceholderPage
                title="CodeLab (React + Vite)"
                description="PR #1 scaffold ready. Pages and components will be migrated here in PR #2."
              />
            }
          />
          <Route
            path="/topics/:slug"
            element={<PlaceholderPage title="Topic View" description="Curriculum notes & exercises." />}
          />
          <Route
            path="/exercises/:id"
            element={<PlaceholderPage title="Playground" description="Interactive CodeMirror editor & test runner." />}
          />
          <Route
            path="/profile"
            element={<PlaceholderPage title="Learner Profile" description="XP, streaks, badges & recent solves." />}
          />
          <Route
            path="/search"
            element={<PlaceholderPage title="Search" description="Search topics and exercises." />}
          />
          <Route
            path="/admin"
            element={<PlaceholderPage title="Admin Portal" description="Manage curriculum topics & exercises." />}
          />
          <Route
            path="/login"
            element={<PlaceholderPage title="Sign In" description="OAuth login." />}
          />
          <Route
            path="/about"
            element={<PlaceholderPage title="About CodeLab" description="Interactive Python learning platform." />}
          />
          <Route
            path="*"
            element={<PlaceholderPage title="404 — Page Not Found" description="The requested route does not exist." />}
          />
        </Routes>
      </main>
    </div>
  );
}
