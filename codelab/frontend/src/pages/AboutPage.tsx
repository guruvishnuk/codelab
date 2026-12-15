export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-8">
      <h1 className="text-2xl font-bold text-white">About CodeLab</h1>
      <p className="text-sm leading-relaxed text-slate-300">
        CodeLab is an interactive Python learning platform with topic-by-topic concept notes,
        an in-browser code playground, and automated test case evaluation powered by FastAPI.
      </p>
    </div>
  );
}
