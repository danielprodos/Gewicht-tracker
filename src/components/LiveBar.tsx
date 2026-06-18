import { clock } from "../lib/format";

interface Props {
  lastUpdated: Date | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function LiveBar({ lastUpdated, loading, error, onRefresh }: Props) {
  const dotClass = error ? "dot error" : loading ? "dot loading" : "dot";
  const statusText = error
    ? "fout bij ophalen"
    : loading
      ? "verversen…"
      : lastUpdated
        ? `live · laatst bijgewerkt ${clock(lastUpdated)}`
        : "live";

  return (
    <div className="livebar">
      <span className="live">
        <span className={dotClass} />
        {statusText}
      </span>
      <button className="btn" onClick={onRefresh} disabled={loading}>
        {loading ? "Bezig…" : "Ververs"}
      </button>
    </div>
  );
}
