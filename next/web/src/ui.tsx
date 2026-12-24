import {
  createContext,
  useContext,
  useState,
  type ReactNode as N,
} from "react";
import { ChevronRight, Check, AlertTriangle, Search, Plus } from "lucide-react";
import type { Model, Patch } from "./data";
import { names } from "./data";
export type Ask = (
  title: string,
  fields: Record<string, string>,
  ok: (r: Record<string, string>) => void,
  label?: string,
  description?: string,
) => void;
export type Ctx = {
  m: Model;
  p: Patch;
  go: (n: number) => void;
  id: number;
  ask: Ask;
  notify: (s: string) => void;
};
export const Context = createContext<Ctx>(null!);
export const useApp = () => useContext(Context);
export function B({
  children,
  on,
  to,
  primary = false,
  disabled = false,
  small = false,
  add = false,
}: {
  children: N;
  on?: () => void;
  to?: number;
  primary?: boolean;
  disabled?: boolean;
  small?: boolean;
  add?: boolean;
}) {
  const c = useApp();
  return (
    <button
      type="button"
      disabled={disabled}
      className={(primary ? "primary " : "") + (small ? "small" : "")}
      onClick={on || (() => c.go(to!))}
    >
      {add && <Plus />}
      {children}
    </button>
  );
}
export function Link({
  children,
  on,
  to,
}: {
  children: N;
  on?: () => void;
  to?: number;
}) {
  const c = useApp();
  return (
    <button type="button" className="link" onClick={on || (() => c.go(to!))}>
      {children}
    </button>
  );
}
export const Row = ({ children }: { children: N }) => (
  <div className="row">{children}</div>
);
export const Gap = () => <span className="gap" />;
export const Heading = ({
  children,
  actions,
}: {
  children: N;
  actions?: N;
}) => (
  <div className="heading">
    <h1>{children}</h1>
    <Gap />
    {actions}
  </div>
);
export const Box = ({
  title,
  children,
  tone = "",
  action,
}: {
  title?: N;
  children: N;
  tone?: string;
  action?: N;
}) => (
  <section className={tone}>
    {title && (
      <div className="sectionTitle">
        <h2>{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
);
export const Tag = ({
  children,
  warn = false,
}: {
  children: N;
  warn?: boolean;
}) => <span className={warn ? "tag warn" : "tag"}>{children}</span>;
export const Note = ({
  children,
  ok = false,
}: {
  children: N;
  ok?: boolean;
}) => (
  <div role="status" className={"note " + (ok ? "ok" : "")}>
    {ok ? <Check /> : <AlertTriangle />}
    <div>{children}</div>
  </div>
);
export const Entry = ({
  title,
  sub,
  children,
}: {
  title: N;
  sub?: N;
  children?: N;
}) => (
  <div className="entry">
    <div>
      <strong>{title}</strong>
      {sub && <small>{sub}</small>}
    </div>
    {children}
  </div>
);
export const Side = ({ children, rail }: { children: N; rail: N }) => (
  <div className="split">
    <div>{children}</div>
    <aside>{rail}</aside>
  </div>
);
export const Table = ({ head, rows }: { head: string; rows: N[][] }) => (
  <div
    className="scroll"
    role="region"
    aria-label={head.split("|")[0]}
    tabIndex={0}
  >
    <table>
      <thead>
        <tr>
          {head.split("|").map((s, i) => (
            <th key={i}>{s}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((x, j) => (
              <td key={j}>{x}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    {!rows.length && <p>Brak wyników</p>}
  </div>
);
export const Avatar = ({
  i = 0,
  big = false,
}: {
  i?: number;
  big?: boolean;
}) => (
  <span
    aria-hidden
    className={"avatar " + (big ? "big" : "")}
    style={{
      backgroundPosition: big
        ? "-45px -1137px"
        : "-894px -" + [170, 200, 228, 256, 282, 308, 335, 361][i % 8] + "px",
      backgroundSize: big ? "3344px auto" : "1672px auto",
    }}
  />
);
export const Person = ({ i }: { i: number }) => {
  const c = useApp();
  return (
    <Link
      on={() => {
        c.p({ person: i });
        c.go(3);
      }}
    >
      <Avatar i={i} />
      {c.m.contactNames[i] || names[i]}
    </Link>
  );
};
export const F = ({
  label,
  value,
  change,
  type = "text",
  options,
  placeholder,
}: {
  label: string;
  value: string;
  change: (x: string) => void;
  type?: string;
  options?: string[];
  placeholder?: string;
}) => (
  <label className="field">
    {label}
    {options ? (
      <select value={value} onChange={(e) => change(e.target.value)}>
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    ) : type === "area" ? (
      <textarea value={value} onChange={(e) => change(e.target.value)} />
    ) : (
      <input
        placeholder={placeholder}
        type={type}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    )}
  </label>
);
export function Field({
  label,
  init = "",
  options,
  type,
  k,
}: {
  label: string;
  init?: string;
  options?: string[];
  type?: string;
  k?: string;
}) {
  const { m, p, id } = useApp(),
    key = k || id + label;
  return (
    <F
      label={label}
      value={m.values[key] ?? (init || options?.[0] || "")}
      change={(v) => p({ values: { ...m.values, [key]: v } })}
      options={options}
      type={type}
    />
  );
}
export const Toggle = ({
  label,
  value,
  on,
}: {
  label: string;
  value: boolean;
  on: () => void;
}) => (
  <label className="toggle">
    <input type="checkbox" checked={value} onChange={on} />
    {label}
  </label>
);
export const Tabs = ({
  items,
  value,
  on,
}: {
  items: string[];
  value: number;
  on: (n: number) => void;
}) => (
  <div className="tabs">
    {items.map((t, i) => (
      <button
        type="button"
        key={t}
        aria-pressed={i === value}
        onClick={() => on(i)}
      >
        {t}
      </button>
    ))}
  </div>
);
export const SearchBox = ({
  value,
  on,
}: {
  value: string;
  on: (q: string) => void;
}) => (
  <label className="search">
    <Search />
    <input
      type="search"
      aria-label="Szukaj"
      placeholder="Szukaj…"
      value={value}
      onChange={(e) => on(e.target.value)}
    />
  </label>
);
export function Routes({ links }: { links: Record<string, number> }) {
  return (
    <div className="links">
      {Object.entries(links).map(([k, v]) => (
        <Link key={k} to={v}>
          {k}
          <ChevronRight />
        </Link>
      ))}
    </div>
  );
}
export function csv(name: string, data: string[][]) {
  const blob = new Blob(
    [
      "\ufeff" +
        data
          .map((r) =>
            r
              .map(
                (v) =>
                  '"' +
                  (/^[=+@-]/.test(v) ? "'" : "") +
                  v.replaceAll('"', '""') +
                  '"',
              )
              .join(";"),
          )
          .join("\n"),
    ],
    { type: "text/csv" },
  );
  const a = document.createElement("a");
  a.download = name + ".csv";
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
export function DetailList({
  title,
  lines,
}: {
  title: string;
  lines: string[];
}) {
  return (
    <Box title={title}>
      {lines.map((l) => {
        const [t, d] = l.split("|");
        return <Entry key={t} title={t} sub={d} />;
      })}
    </Box>
  );
}
