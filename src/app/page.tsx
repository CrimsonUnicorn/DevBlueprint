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
        DevBlueprint is under development. The workspace will connect requirements,
        architecture decisions and tasks in one reviewable blueprint.
      </p>
      <Link className="primary mt-8 self-start" href="/projects">Open workspace →</Link>
    </main>
  );
}
