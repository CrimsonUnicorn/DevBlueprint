import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl flex-col justify-center px-6 py-16">
      <div className="flex items-center gap-3 font-mono text-sm tracking-wide text-blue-800">
        <svg aria-hidden="true" viewBox="0 0 36 36" className="size-9">
          <rect width="36" height="36" rx="8" fill="currentColor" />
          <path d="M8 9h12l8 8v10H8zM8 17h20M19 17v10" fill="none" stroke="white" strokeWidth="2" />
        </svg>
        DevBlueprint
      </div>
      <h1 className="mt-10 max-w-3xl text-5xl font-semibold tracking-tight text-balance sm:text-7xl">
        A project plan your coding agent can follow.
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-8 text-slate-700">
        Turn a project idea into reviewed requirements, architecture and tasks.
        Export seven Markdown files to hand off to your next coding session.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Link className="primary" href="/projects">Open workspace →</Link>
        <a className="secondary" href="/demo/reading-list.zip">Download example blueprint (ZIP)</a>
      </div>
      <p className="mt-4 text-sm text-slate-700">The workspace requires an account. You can download the example without signing in.</p>
    </main>
  );
}
