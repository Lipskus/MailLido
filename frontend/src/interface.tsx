import { Component, useLayoutEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { X, Inbox, RefreshCw } from "lucide-react";
import { t } from "./i18n";

export function Sections({
  value,
  onChange,
  items,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  items: { id: string; label: string }[];
  label: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="section-navigation">
      <nav aria-label={t(label)} className="section-tabs">
        {items.map((item) => (
          <button
            type="button"
            key={item.id}
            aria-current={value === item.id ? "page" : undefined}
            onClick={() => onChange(item.id)}
          >
            {t(item.label)}
          </button>
        ))}
      </nav>
      <label className="section-select">
        {t(label)}
        <select
          aria-label={t(label)}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {items.map((item) => (
            <option value={item.id} key={item.id}>
              {t(item.label)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div className="empty-state">
      <Inbox size={28} aria-hidden="true" />
      <h2>{t(title)}</h2>
      <p>{t(description)}</p>
      {children && <div className="member-actions">{children}</div>}
    </div>
  );
}

export function RecordPage({
  opener,
  title,
  onClose,
  children,
}: {
  opener: { current: HTMLElement | null };
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const page = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const trigger = opener.current;
    const record = page.current;
    const top = window.scrollY;
    page.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return () => {
      queueMicrotask(() => {
        if (!record?.isConnected && trigger?.isConnected) {
          trigger.focus({ preventScroll: true });
          window.scrollTo(0, top);
        }
      });
    };
  }, [opener]);
  return (
    <section
      ref={page}
      tabIndex={-1}
      aria-label={title}
      className="record-page"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.defaultPrevented) {
          e.preventDefault();
          onClose();
        }
      }}
    >
      {children}
    </section>
  );
}

export function Drawer({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useLayoutEffect(() => {
    const trigger = document.activeElement as HTMLElement;
    const element = dialog.current;
    element?.showModal();
    return () => {
      element?.close();
      queueMicrotask(() => {
        if (trigger?.isConnected && !document.querySelector("dialog[open]"))
          trigger.focus();
      });
    };
  }, []);
  return (
    <dialog
      className="detail-drawer"
      ref={dialog}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close.current();
      }}
    >
      <div className="drawer-heading">
        <h2>{title}</h2>
        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          aria-label={t("Zamknij")}
        >
          <X />
        </button>
      </div>
      <div className="drawer-content">{children}</div>
    </dialog>
  );
}

export class ScreenBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="panel" role="alert">
        <h2>{t("Nie udało się wyświetlić ekranu.")}</h2>
        <p>
          {t(
            "Możesz przejść do innego modułu lub odświeżyć aplikację. Niezapisane zmiany mogą zostać utracone.",
          )}
        </p>
        <button className="primary inline" onClick={() => location.reload()}>
          <RefreshCw size={16} />
          {t("Odśwież aplikację")}
        </button>
      </section>
    );
  }
}
