/** Reusable primitives: buttons, cards, fields, tables, tabs, modal, drawer, tooltip, states. */
import * as Dialog from "@radix-ui/react-dialog";
import * as Tooltip from "@radix-ui/react-tooltip";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Inbox,
  Lock,
  X as XIcon,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import {
  useId,
  useState,
  type ReactNode,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
} from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type BtnVariant = "default" | "primary" | "danger" | "ghost";
export function Btn({
  variant = "default",
  size,
  icon: Icon,
  className,
  children,
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant;
  size?: "sm";
  icon?: LucideIcon;
}) {
  return (
    <button
      type="button"
      {...p}
      className={cx(
        "afi-btn",
        variant !== "default" && `afi-btn-${variant}`,
        size === "sm" && "afi-btn-sm",
        className,
      )}
    >
      {Icon ? <Icon size={size === "sm" ? 13 : 15} aria-hidden /> : null}
      {children}
    </button>
  );
}

export function Card({
  title,
  actions,
  children,
  className,
  bodyClass,
}: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClass?: string;
}) {
  return (
    <section className={cx("afi-card", className)}>
      {title ? (
        <header className="afi-card-h">
          <h3 className="text-[13.5px] font-semibold">{title}</h3>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
      <div className={cx("afi-card-b", bodyClass)}>{children}</div>
    </section>
  );
}

export type Tone = "blue" | "green" | "amber" | "red" | "violet" | "gray";
export function Badge({
  tone = "gray",
  children,
  icon: Icon,
  title,
}: {
  tone?: Tone;
  children: ReactNode;
  icon?: LucideIcon;
  title?: string;
}) {
  return (
    <span className={cx("afi-badge", `afi-b-${tone}`)} title={title}>
      {Icon ? <Icon size={11} aria-hidden /> : null}
      {children}
    </span>
  );
}

export function Field({
  label,
  error,
  hint,
  children,
  required,
}: {
  label: string;
  error?: string | false;
  hint?: string;
  required?: boolean;
  children: (p: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = useId();
  const eid = `${id}-e`;
  return (
    <div>
      <label htmlFor={id} className="afi-label">
        {label}
        {required ? (
          <span aria-hidden className="text-[var(--afi-red)]">
            {" "}
            *
          </span>
        ) : null}
        {required ? <span className="sr-only"> (obrigatório)</span> : null}
      </label>
      {children({
        id,
        "aria-invalid": !!error,
        "aria-describedby": error || hint ? eid : undefined,
      })}
      {error ? (
        <p id={eid} className="afi-err" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={eid} className="mt-1 text-[11.5px] text-[var(--afi-dim)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => (
  <input {...p} className={cx("afi-input", p.className)} />
);
export function Select({
  options,
  ...p
}: SelectHTMLAttributes<HTMLSelectElement> & { options: (string | { v: string; l: string })[] }) {
  return (
    <select {...p} className={cx("afi-select", p.className)}>
      {options.map((o) =>
        typeof o === "string" ? (
          <option key={o} value={o}>
            {o}
          </option>
        ) : (
          <option key={o.v} value={o.v}>
            {o.l}
          </option>
        ),
      )}
    </select>
  );
}
export const Textarea = (p: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea rows={3} {...p} className={cx("afi-textarea", p.className)} />
);

export interface Col<T> {
  h: ReactNode;
  r: (row: T, i: number) => ReactNode;
  num?: boolean;
  className?: string;
}
export function DataTable<T>({
  cols,
  rows,
  caption,
  rowKey,
  onRow,
  selected,
  rowClass,
  empty = "Sem registos.",
}: {
  cols: Col<T>[];
  rows: T[];
  caption: string;
  rowKey: (r: T, i: number) => string;
  onRow?: (r: T) => void;
  selected?: string;
  rowClass?: (r: T) => string | undefined;
  empty?: string;
}) {
  return (
    <div className="afi-table-wrap">
      <table className="afi-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th key={i} scope="col" className={cx(c.num && "num", c.className)}>
                {c.h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={cols.length} className="py-8 text-center text-[var(--afi-muted)]">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((r, i) => {
              const key = rowKey(r, i);
              return (
                <tr
                  key={key}
                  aria-selected={selected === key || undefined}
                  className={cx(onRow && "cursor-pointer", rowClass?.(r))}
                  onClick={onRow ? () => onRow(r) : undefined}
                  onKeyDown={onRow ? (e) => (e.key === "Enter" ? onRow(r) : undefined) : undefined}
                  tabIndex={onRow ? 0 : undefined}
                >
                  {cols.map((c, j) => (
                    <td key={j} className={cx(c.num && "num", c.className)}>
                      {c.r(r, i)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: readonly T[];
  value: T;
  onChange: (t: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="afi-tabs">
      {tabs.map((t) => (
        <button
          key={t}
          role="tab"
          type="button"
          aria-selected={t === value}
          tabIndex={t === value ? 0 : -1}
          className="afi-tab"
          onClick={() => onChange(t)}
          onKeyDown={(e) => {
            const i = tabs.indexOf(t);
            if (e.key === "ArrowRight") onChange(tabs[(i + 1) % tabs.length]!);
            if (e.key === "ArrowLeft") onChange(tabs[(i - 1 + tabs.length) % tabs.length]!);
          }}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="afi-overlay" />
        <Dialog.Content className="afi afi-modal" style={{ minHeight: 0, background: "#0d1526" }}>
          <div className="flex items-start justify-between gap-3 border-b border-[var(--afi-line)] px-5 py-4">
            <div>
              <Dialog.Title className="text-[15px] font-semibold">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-1 text-[12.5px] text-[var(--afi-muted)]">
                  {description}
                </Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            <Dialog.Close className="afi-btn afi-btn-ghost afi-btn-sm" aria-label="Fechar">
              <XIcon size={14} />
            </Dialog.Close>
          </div>
          <div className="space-y-3 px-5 py-4">{children}</div>
          {footer ? (
            <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--afi-line)] px-5 py-3">
              {footer}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Confirmation for critical actions, optionally requiring a written justification. */
export function ConfirmModal({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  danger,
  requireReason,
  reasonLabel = "Justificação (obrigatória)",
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: string;
  confirmLabel: string;
  danger?: boolean;
  requireReason?: boolean;
  reasonLabel?: string;
  onConfirm: (reason: string) => void;
  children?: ReactNode;
}) {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const invalid = requireReason && reason.trim().length < 10;
  return (
    <Modal
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) {
          setReason("");
          setTouched(false);
        }
      }}
      title={title}
      description={description}
      footer={
        <>
          <Btn onClick={() => onOpenChange(false)}>Cancelar</Btn>
          <Btn
            variant={danger ? "danger" : "primary"}
            onClick={() => {
              setTouched(true);
              if (invalid) return;
              onConfirm(reason.trim());
              setReason("");
              setTouched(false);
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Btn>
        </>
      }
    >
      {children}
      {requireReason ? (
        <Field
          label={reasonLabel}
          required
          error={touched && invalid ? "Escreva pelo menos 10 caracteres." : false}
        >
          {(a) => <Textarea {...a} value={reason} onChange={(e) => setReason(e.target.value)} />}
        </Field>
      ) : null}
    </Modal>
  );
}

export function Drawer({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="afi-overlay" />
        <Dialog.Content className="afi afi-drawer" style={{ minHeight: 0, background: "#0d1526" }}>
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[var(--afi-line)] bg-[#0d1526] px-5 py-4">
            <Dialog.Title className="text-[15px] font-semibold">{title}</Dialog.Title>
            <Dialog.Description className="sr-only">Painel lateral: {title}</Dialog.Description>
            <Dialog.Close className="afi-btn afi-btn-ghost afi-btn-sm" aria-label="Fechar painel">
              <XIcon size={14} />
            </Dialog.Close>
          </div>
          <div className="space-y-4 px-5 py-4">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Tip({ content, children }: { content: ReactNode; children: ReactNode }) {
  return (
    <Tooltip.Root delayDuration={200}>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="afi-tip" sideOffset={6}>
          {content}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function InfoTip({ text, label = "Ajuda" }: { text: ReactNode; label?: string }) {
  return (
    <Tip content={text}>
      <button
        type="button"
        aria-label={label}
        className="inline-flex align-middle text-[var(--afi-dim)] hover:text-[var(--afi-text)]"
      >
        <Info size={13} />
      </button>
    </Tip>
  );
}

const BANNER: Record<"info" | "ok" | "warn" | "error" | "lock", { c: string; i: LucideIcon }> = {
  info: { c: "border-[rgba(96,165,250,.4)] bg-[rgba(96,165,250,.08)] text-[#cfe1ff]", i: Info },
  ok: {
    c: "border-[rgba(52,211,153,.4)] bg-[rgba(52,211,153,.08)] text-[#c6f6e3]",
    i: CheckCircle2,
  },
  warn: {
    c: "border-[rgba(251,191,36,.45)] bg-[rgba(251,191,36,.08)] text-[#fde9b5]",
    i: AlertTriangle,
  },
  error: {
    c: "border-[rgba(248,113,113,.45)] bg-[rgba(248,113,113,.08)] text-[#fecaca]",
    i: XCircle,
  },
  lock: { c: "border-[rgba(148,163,184,.4)] bg-[rgba(148,163,184,.08)] text-[#e2e8f0]", i: Lock },
};
export function Banner({
  kind = "info",
  children,
  action,
}: {
  kind?: keyof typeof BANNER;
  children: ReactNode;
  action?: ReactNode;
}) {
  const b = BANNER[kind];
  return (
    <div className={cx("afi-banner", b.c)} role={kind === "error" ? "alert" : "status"}>
      <b.i size={16} aria-hidden className="mt-0.5 flex-none" />
      <div className="min-w-0 flex-1">{children}</div>
      {action}
    </div>
  );
}

export function Skeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="A carregar">
      <div className="afi-skel h-8 w-1/3" />
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="afi-skel h-20" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="afi-skel h-6" />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed border-[var(--afi-line2)] px-6 py-12 text-center">
      <Inbox size={28} aria-hidden className="text-[var(--afi-dim)]" />
      <p className="mt-3 font-semibold">{title}</p>
      <p className="mt-1 max-w-md text-[13px] text-[var(--afi-muted)]">{text}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Kv({ k, v }: { k: ReactNode; v: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-[rgba(148,163,184,.08)] py-1.5 text-[13px]">
      <span className="text-[var(--afi-muted)]">{k}</span>
      <span className="num text-right">{v}</span>
    </div>
  );
}

export function Grid({
  children,
  cols = 3,
  className,
}: {
  children: ReactNode;
  cols?: 2 | 3 | 4;
  className?: string;
}) {
  const c = {
    2: "md:grid-cols-2",
    3: "md:grid-cols-2 xl:grid-cols-3",
    4: "sm:grid-cols-2 xl:grid-cols-4",
  }[cols];
  return <div className={cx("grid gap-3", c, className)}>{children}</div>;
}

export { cx };
