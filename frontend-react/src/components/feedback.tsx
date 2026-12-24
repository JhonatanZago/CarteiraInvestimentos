import { AlertTriangle, CheckCircle2, CircleAlert, Info, MoreHorizontal, X } from 'lucide-react';
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';

type ModalProps = { open: boolean; onClose: () => void; title: string; description?: string; icon?: ReactNode; children?: ReactNode; footer?: ReactNode; size?: 'sm' | 'md' | 'lg'; closeOnBackdrop?: boolean };

function useDialogFocus(open: boolean, onClose: () => void, dialogRef: React.RefObject<HTMLDivElement | null>, closeOnEscape: boolean) {
  const previous = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    previous.current = document.activeElement as HTMLElement;
    const dialog = dialogRef.current;
    const focusables = () => [...(dialog?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [])];
    focusables()[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && closeOnEscape) { event.preventDefault(); onClose(); return; }
      if (event.key !== 'Tab') return;
      const items = focusables(); if (!items.length) return;
      const first = items[0]; const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown); const originalOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.style.overflow = originalOverflow; previous.current?.focus?.(); };
  }, [closeOnEscape, dialogRef, onClose, open]);
}

export function ModalHeader({ title, description, icon, onClose }: { title: string; description?: string; icon?: ReactNode; onClose?: () => void }) { return <header className="sapphire-modal__header">{icon && <span className="sapphire-modal__icon" aria-hidden="true">{icon}</span>}<div><h2 id="sapphire-modal-title">{title}</h2>{description && <p id="sapphire-modal-description">{description}</p>}</div>{onClose && <button type="button" className="sapphire-modal__close" onClick={onClose} aria-label="Fechar diálogo"><X size={18}/></button>}</header>; }
export function ModalContent({ children }: { children: ReactNode }) { return <div className="sapphire-modal__content">{children}</div>; }
export function ModalFooter({ children }: { children: ReactNode }) { return <footer className="sapphire-modal__footer">{children}</footer>; }

export function GlassModal({ open, onClose, title, description, icon, children, footer, size = 'md', closeOnBackdrop = true }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null); useDialogFocus(open, onClose, ref, closeOnBackdrop);
  if (!open) return null;
  return <div className="sapphire-modal-backdrop" role="presentation" onMouseDown={event => { if (closeOnBackdrop && event.target === event.currentTarget) onClose(); }}><div ref={ref} className={`sapphire-modal sapphire-modal--${size}`} role="dialog" aria-modal="true" aria-labelledby="sapphire-modal-title" aria-describedby={description ? 'sapphire-modal-description' : undefined} onMouseDown={event => event.stopPropagation()}><ModalHeader title={title} description={description} icon={icon} onClose={closeOnBackdrop ? onClose : undefined}/>{children}{footer && <ModalFooter>{footer}</ModalFooter>}</div></div>;
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirmar', busy = false, children }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; description: string; confirmLabel?: string; busy?: boolean; children?: ReactNode }) { return <GlassModal open={open} onClose={onClose} title={title} description={description} icon={<AlertTriangle size={20}/>} footer={<><button type="button" className="sapphire-button sapphire-button--secondary" onClick={onClose} disabled={busy}>Cancelar</button><button type="button" className="sapphire-button sapphire-button--danger" onClick={onConfirm} disabled={busy}>{busy ? 'Processando…' : confirmLabel}</button></>}><ModalContent>{children}</ModalContent></GlassModal>; }
export function DeleteConfirmation(props: Omit<Parameters<typeof ConfirmDialog>[0], 'confirmLabel'>) { return <ConfirmDialog {...props} confirmLabel="Confirmar exclusão"/>; }
export function FinancialConfirmation({ open, onClose, onConfirm, ticker, company, children, busy = false }: { open: boolean; onClose: () => void; onConfirm: () => void; ticker: string; company: string; children: ReactNode; busy?: boolean }) { return <ConfirmDialog open={open} onClose={onClose} onConfirm={onConfirm} title={`Confirmar venda de ${ticker}`} description={`${company} · dados fictícios de demonstração`} confirmLabel="Confirmar venda" busy={busy}>{children}</ConfirmDialog>; }

type ToastTone = 'success' | 'error' | 'warning' | 'info'; type ToastItem = { id: number; tone: ToastTone; title: string; message: string; duration?: number };
type ToastContextValue = { push: (toast: Omit<ToastItem, 'id'>) => void; dismiss: (id: number) => void };
const ToastContext = createContext<ToastContextValue | null>(null);
const toastIcons = { success: CheckCircle2, error: CircleAlert, warning: AlertTriangle, info: Info };
export function useToast() { const context = useContext(ToastContext); if (!context) throw new Error('useToast must be used within ToastProvider'); return context; }
export function Toast({ item, onClose }: { item: ToastItem; onClose: () => void }) { const Icon = toastIcons[item.tone]; return <div className={`sapphire-toast sapphire-toast--${item.tone}`} role={item.tone === 'error' ? 'alert' : 'status'}><Icon size={18} aria-hidden="true"/><div><strong>{item.title}</strong><span>{item.message}</span></div><button type="button" onClick={onClose} aria-label="Fechar notificação"><X size={16}/></button>{item.duration !== 0 && <i className="sapphire-toast__progress" aria-hidden="true"/>}</div>; }
export function ToastContainer({ items, onDismiss }: { items: ToastItem[]; onDismiss: (id: number) => void }) { return <div className="sapphire-toast-container" aria-live="polite" aria-label="Notificações">{items.map(item => <Toast key={item.id} item={item} onClose={() => onDismiss(item.id)}/>)}</div>; }
export function ToastProvider({ children }: { children: ReactNode }) { const [items, setItems] = useState<ToastItem[]>([]); const push = (toast: Omit<ToastItem, 'id'>) => { const item = { ...toast, id: Date.now() + Math.random() }; setItems(current => [...current, item]); if (toast.duration !== 0) window.setTimeout(() => setItems(current => current.filter(entry => entry.id !== item.id)), toast.duration ?? 4500); }; const dismiss = (id: number) => setItems(current => current.filter(item => item.id !== id)); return <ToastContext.Provider value={{ push, dismiss }}>{children}<ToastContainer items={items} onDismiss={dismiss}/></ToastContext.Provider>; }

export function InlineAlert({ tone = 'info', title, message }: { tone?: ToastTone; title: string; message: string }) { const Icon = toastIcons[tone]; return <div className={`sapphire-inline-alert sapphire-inline-alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}><Icon size={17}/><span><strong>{title}</strong>{message}</span></div>; }
export function FeedbackMessage({ tone, children }: { tone: ToastTone; children: ReactNode }) { return <InlineAlert tone={tone} title={tone === 'error' ? 'Erro' : 'Informação'} message={String(children)}/>; }

export function ActionMenu({ label = 'Abrir ações', children }: { label?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const closeOutside = (event: MouseEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => { document.removeEventListener('mousedown', closeOutside); document.removeEventListener('keydown', closeOnEscape); };
  }, []);
  return <div className="sapphire-action-menu" ref={ref}><button type="button" className="table-icon-button" aria-label={label} aria-expanded={open} onClick={() => setOpen(value => !value)}><MoreHorizontal size={17}/></button>{open && <div className="sapphire-action-menu__panel" role="menu">{children}</div>}</div>;
}
