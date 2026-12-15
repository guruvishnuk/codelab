import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getExercise,
  runCode,
  runCustomCode,
  type CustomRunResponse,
  type ExerciseDetail,
  type RunResponse,
} from "@/lib/api";

export default function ExercisePage() {
  const { id = "1" } = useParams();
  const [exercise, setExercise] = useState<ExerciseDetail | null>(null);
  const [code, setCode] = useState("");
  const [stdin, setStdin] = useState("");
  const [tab, setTab] = useState<"tests" | "custom">("tests");
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResponse | null>(null);
  const [customResult, setCustomResult] = useState<CustomRunResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setRunResult(null);
    setCustomResult(null);
    getExercise(id)
      .then((data) => {
        setExercise(data);
        setCode(data.starter_code || "");
      })
      .catch((err) => setError(err?.message || "Failed to load exercise."));
  }, [id]);

  const handleRunTests = async () => {
    if (!exercise) return;
    setRunning(true);
    setError(null);
    try {
      const res = await runCode(exercise.id, code);
      setRunResult(res);
      setTab("tests");
    } catch (err: any) {
      setError(err?.message || "Execution failed.");
    } finally {
      setRunning(false);
    }
  };

  const handleRunCustom = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await runCustomCode(code, stdin);
      setCustomResult(res);
      setTab("custom");
    } catch (err: any) {
      setError(err?.message || "Custom execution failed.");
    } finally {
      setRunning(false);
    }
  };

  if (error && !exercise) {
    return (
      <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-6 text-rose-200">
        {error}
      </div>
    );
  }

  if (!exercise) {
    return <div className="text-sm text-slate-400">Loading playground...</div>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex items-center justify-between">
          <Link to={`/topics/${exercise.topic_slug}`} className="text-xs font-mono text-emerald-400 hover:underline">
            ← Back to {exercise.topic_slug}
          </Link>
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs capitalize text-slate-300">
            {exercise.difficulty}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-white">{exercise.title}</h1>
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-300">
          {exercise.prompt_md}
        </pre>
        {exercise.next_exercise_id && (
          <Link
            to={`/exercises/${exercise.next_exercise_id}`}
            className="inline-block text-xs font-semibold text-emerald-400 hover:underline"
          >
            Next Exercise →
          </Link>
        )}
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">main.py</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleRunCustom}
                disabled={running}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500 disabled:opacity-50"
              >
                Run Custom
              </button>
              <button
                type="button"
                onClick={handleRunTests}
                disabled={running}
                className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                {running ? "Running..." : "Run Tests"}
              </button>
            </div>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={12}
            spellCheck={false}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
          <div className="flex gap-3 border-b border-slate-800 pb-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTab("tests")}
              className={tab === "tests" ? "text-emerald-400" : "text-slate-400"}
            >
              Test Results
            </button>
            <button
              type="button"
              onClick={() => setTab("custom")}
              className={tab === "custom" ? "text-emerald-400" : "text-slate-400"}
            >
              Custom Input
            </button>
          </div>

          {error && <div className="text-xs text-rose-400">{error}</div>}

          {tab === "tests" && runResult && (
            <div className="space-y-2">
              <div className={`text-sm font-bold ${runResult.passed ? "text-emerald-400" : "text-rose-400"}`}>
                {runResult.passed ? "All test cases passed!" : "Some test cases failed."}
              </div>
              {runResult.results.map((r, i) => (
                <div key={i} className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs font-mono">
                  <div className={r.passed ? "text-emerald-400" : "text-rose-400"}>
                    Case {i + 1}: {r.passed ? "PASS" : "FAIL"}
                  </div>
                  <div className="text-slate-400">Expected: {r.expected} | Actual: {r.actual}</div>
                  {r.error && <div className="text-rose-400">{r.error}</div>}
                </div>
              ))}
            </div>
          )}

          {tab === "custom" && (
            <div className="space-y-2">
              <textarea
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                rows={3}
                placeholder="Enter custom stdin..."
                className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2 font-mono text-xs text-slate-100"
              />
              {customResult && (
                <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs">
                  <div className="text-slate-400">Output ({customResult.execution_time_ms}ms):</div>
                  <pre className="text-emerald-300">{customResult.stdout || "(empty)"}</pre>
                  {customResult.stderr && <pre className="text-rose-400">{customResult.stderr}</pre>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
