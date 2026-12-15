"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X, Search, ChevronLeft, ChevronRight, Inbox, CheckCircle2, AlertCircle } from "lucide-react";
import { initials } from "@/lib/types";

export function Avatar({ name, src, size = 36, className = "" }: { name: string; src?: string; size?: number; className?: string }) {
  const colors = ["#e9e3fb", "#dceee4", "#ffe8db", "#e0eafa", "#f8e1eb", "#e8edcf"];
  const color = colors[name.charCodeAt(0) % colors.length];
  return <span className={`avatar ${className}`} style={{ width: size, height: size, background: color, fontSize: size * .31 }}><span>{initials(name)}</span>{src && <img src={src} alt={name} onError={e => { e.currentTarget.style.display = "none"; }} />}</span>;
}

export function Badge({ children, tone }: { children: ReactNode; tone?: string }) {
  const text = String(children).toLowerCase();
  const color = tone ?? (text === "active" || text === "paid" || text === "present" || text === "completed" ? "green" : text === "pending" || text === "late" || text === "upcoming" ? "amber" : text === "absent" || text === "inactive" ? "red" : "blue");
  return <span className={`badge badge-${color}`}><i />{children}</span>;
}

export function Modal({ title, subtitle, children, onClose, wide = false }: { title: string; subtitle?: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const nodes = ref.current.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href]');
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener("keydown", handler); document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("input, button")?.focus();
    return () => { document.removeEventListener("keydown", handler); document.body.style.overflow = ""; previous?.focus(); };
  }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><div ref={ref} className={`modal ${wide ? "modal-wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}><div className="modal-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={20} /></button></div>{children}</div></div>;
}

export function SearchInput({ value, onChange, placeholder = "Search..." }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <div className="search-input"><Search size={17} /><input aria-label={placeholder} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />{value && <button onClick={() => onChange("")} aria-label="Clear search"><X size={15} /></button>}</div>;
}

export function Pagination({ page, total, pageSize, onChange }: { page: number; total: number; pageSize: number; onChange: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return <div className="pagination"><span>Showing <strong>{total ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, total)}</strong> of <strong>{total.toLocaleString()}</strong> results</span><div><button className="icon-button" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft size={17} /></button>{Array.from({ length: Math.min(pages, 5) }, (_, i) => i + Math.max(1, Math.min(page - 2, pages - 4))).map(n => <button key={n} className={`page-number ${page === n ? "selected" : ""}`} onClick={() => onChange(n)}>{n}</button>)}<button className="icon-button" disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight size={17} /></button></div></div>;
}

export function EmptyState({ title = "No results found", description = "Try adjusting your search or filters.", action }: { title?: string; description?: string; action?: ReactNode }) {
  return <div className="empty-state"><div><Inbox size={28} /></div><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function Toast({ message, error, onClose }: { message: string; error?: boolean; onClose: () => void }) {
  return <div className={`toast ${error ? "toast-error" : ""}`} role="status">{error ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}<span>{message}</span><button onClick={onClose} aria-label="Dismiss notification"><X size={17} /></button></div>;
}

export function PageHeading({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <div className="page-heading"><div><h1>{title}</h1><p>{description}</p></div><div className="heading-actions">{children}</div></div>;
}
