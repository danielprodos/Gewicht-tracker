export type SourceStatus = "idle" | "loading" | "ok" | "error";

interface Props {
  status: SourceStatus;
  hasSheet: boolean;
  lastUpdated: Date | null;
  count: number;
  note: string | null;
  onRefresh: () => void;
  onOpenSettings: () => void;
}

function timeLabel(d: Date): string {
  return new Intl.DateTimeFormat("nl-NL", { hour: "2-digit", minute: "2-digit" }).format(d);
}

export default function LiveBar({
  status,
  hasSheet,
  lastUpdated,
  count,
  note,
  onRefresh,
  onOpenSettings,
}: Props) {
  if (!hasSheet) {
    return (
      <div className="livebar">
        <div className="live">
          <span className="dot error" />
          <span>Nog geen Google Sheet gekoppeld</span>
        </div>
        <button className="btn primary" type="button" onClick={onOpenSettings}>
          Sheet koppelen
        </button>
      </div>
    );
  }

  const dotClass = status === "loading" ? "loading" : status === "error" ? "error" : "";
  const text =
    status === "loading"
      ? "Data ophalen…"
      : status === "error"
        ? note ?? "Fout bij ophalen"
        : lastUpdated
          ? `Live · ${count} metingen · laatst ververst ${timeLabel(lastUpdated)}`
          : "Gekoppeld";

  return (
    <div className="livebar">
      <div className="live">
        <span className={`dot ${dotClass}`} />
        <span>{text}</span>
        {status === "ok" && note && <span className="live-note">· {note}</span>}
      </div>
      <button className="btn" type="button" onClick={onRefresh} disabled={status === "loading"}>
        {status === "loading" ? "Bezig…" : "Ververs"}
      </button>
    </div>
  );
}
