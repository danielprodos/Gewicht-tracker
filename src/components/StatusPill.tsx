import type { FeeResult } from "../lib/fee";
import { gbp } from "../lib/format";

export function StatusPill({ fee }: { fee: FeeResult }) {
  const above = fee.status === "above";
  const text = above
    ? "Boven drempel — fee actief"
    : `Onder drempel — ${gbp(fee.toGo)} te gaan`;
  return (
    <span className={`pill ${fee.status}`}>
      <span className="dot" />
      {text}
    </span>
  );
}
