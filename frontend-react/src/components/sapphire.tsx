import type { ReactNode } from 'react';

type PageProps = { title: string; subtitle: string; children: ReactNode };

export function PremiumPage({ title, subtitle, children }: PageProps) {
  return <div className="resource-page premium-page"><div className="page-heading shared-page-header"><div><span className="eyebrow">Sapphire Wealth</span><h1>{title}</h1><p>{subtitle}</p></div></div>{children}</div>;
}

export function GlassTable({ children }: { children: ReactNode }) {
  return <div className="data-card glass-panel shared-glass-table"><table><tbody>{children}</tbody></table></div>;
}

export function PremiumCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`data-card glass-panel premium-card ${className}`}>{children}</section>;
}
