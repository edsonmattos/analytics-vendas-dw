import type { ReactNode } from "react";

interface SectionCardProps {
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function SectionCard({ title, hint, action, children }: SectionCardProps) {
  return (
    <section className="section-card">
      <div className="section-card-header">
        <div>
          <p className="section-title">{title}</p>
          {hint && <p className="section-hint">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
