import type { Model } from "./data";
export function localDate(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export const today = (m: Model) => (m.demo ? "2025-01-21" : localDate());
export function agenda(m: Model) {
  return m.jobs
    .map((title, i) => {
      const event = m.events[i];
      return {
        title,
        i,
        event,
        date: event?.date ?? "2025-01-21",
        time: event?.time ?? ["09:30", "11:00", "13:00", "15:00"][i] ?? "11:00",
        person: event ? event.person : i === 0 ? 0 : undefined,
        done: m.done.includes(i),
      };
    })
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        a.time.localeCompare(b.time) ||
        a.i - b.i,
    );
}
export function nextTask(m: Model, person: number) {
  const job = agenda(m).find(
    (x) =>
      x.person !== undefined &&
      Number(m.values["merged:" + x.person] ?? x.person) ===
        Number(m.values["merged:" + person] ?? person) &&
      !x.done &&
      x.date >= today(m),
  );
  return job
    ? [job.title, job.date, job.time].join(" · ")
    : "Brak zaplanowanych zadań";
}
