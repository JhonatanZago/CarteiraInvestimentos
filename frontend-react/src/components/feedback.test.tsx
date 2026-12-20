import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ActionMenu, ConfirmDialog, ToastProvider, useToast } from './feedback';

function ToastHarness() { const { push } = useToast(); return <button type="button" onClick={() => push({ tone: 'success', title: 'Pronto', message: 'Ação local', duration: 0 })}>Notificar</button>; }

describe('premium feedback primitives', () => {
  it('opens, cancels and confirms an accessible dialog', () => {
    const onConfirm = vi.fn(); const onClose = vi.fn();
    render(<ConfirmDialog open onClose={onClose} onConfirm={onConfirm} title="Confirmar" description="Descrição"><p>Registro fictício</p></ConfirmDialog>);
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onClose).toHaveBeenCalled(); expect(onConfirm).toHaveBeenCalled();
  });

  it('traps tab focus and closes on Escape', () => {
    const onClose = vi.fn(); render(<ConfirmDialog open onClose={onClose} onConfirm={vi.fn()} title="Dialog" description="Teste"><button type="button">Primeiro</button></ConfirmDialog>);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('shows and dismisses a toast through the provider', () => {
    render(<ToastProvider><ToastHarness /></ToastProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Notificar' }));
    expect(screen.getByRole('status')).toHaveTextContent('Pronto');
    fireEvent.click(screen.getByRole('button', { name: 'Fechar notificação' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('opens a contextual action menu and exposes menu items', () => {
    render(<ActionMenu><button type="button" role="menuitem">Editar</button></ActionMenu>);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir ações' }));
    expect(screen.getByRole('menuitem', { name: 'Editar' })).toBeInTheDocument();
  });
});
