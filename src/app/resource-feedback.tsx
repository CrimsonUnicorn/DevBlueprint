"use client";

export default function ResourceFeedback({ loading, error, retry }: {
  loading: string;
  error: string;
  retry: () => void;
}) {
  return (
    <div>
      <p role="status">{error ? "" : loading}</p>
      <p role="alert">{error}</p>
      {error && <button className="primary mt-3" type="button" onClick={retry}>Retry</button>}
    </div>
  );
}
