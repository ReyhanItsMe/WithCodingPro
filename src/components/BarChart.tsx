import { Star } from "lucide-react";
import { bestOf, duration, type Slot } from "../lib/stats";

/** Diagram batang hijau. Batang tertinggi diberi bintang. Kalau `onPick` ada, setiap batang bisa diketuk. */
export function BarChart({ slots, now, picked, onPick, height = 150 }: { slots: Slot[]; now: number; picked?: number; onPick?: (i: number) => void; height?: number }) {
  const best = bestOf(slots);
  const top = slots[best]?.minutes ?? 0;
  const dense = slots.length > 12;
  return (
    <ol className={`flex items-end ${dense ? "gap-[2px]" : "gap-1.5"}`}>
      {slots.map((x, i) => {
        const bar = (
          <span aria-hidden className="block">
            <span className="flex flex-col items-center justify-end" style={{ height: height + 34 }}>
              {i === best && <Star size={dense ? 13 : 16} fill="currentColor" className="anim-pop mb-0.5 flex-none text-warn" />}
              {!dense && x.minutes > 0 && <span className="tabular text-[11px] leading-4 text-soft">{x.minutes}</span>}
              <span className={`chart-bar block w-full flex-none ${dense ? "rounded-t-[3px]" : "rounded-t-md"} ${x.minutes === 0 ? "bg-raised" : picked === undefined || picked === i ? "bg-ok" : "bg-ok/60"}`} style={{ height: x.minutes ? Math.max(4, (x.minutes / top) * height) : 2 }} />
            </span>
            <span className={`tabular mt-1.5 block h-4 text-center text-[11.5px] leading-4 whitespace-nowrap ${dense ? "-mx-2" : ""} ${i === now ? "font-semibold text-ink" : "text-muted"}`}>{x.label}</span>
          </span>
        );
        const name = `${x.name}: ${duration(x.minutes)}`;
        return (
          <li key={x.key} className="min-w-0 flex-1">
            {onPick ? <button className="block w-full" aria-label={name} aria-pressed={picked === i} onClick={() => onPick(i)}>{bar}</button> : <span role="img" aria-label={name} className="block">{bar}</span>}
          </li>
        );
      })}
    </ol>
  );
}
