interface EmptyStateProps {
  icon: string;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, subtitle, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6">
      <div className="bg-surface-container-high h-20 w-20 rounded-full flex items-center justify-center mb-6 border border-outline-variant/10">
        <span className="material-symbols-outlined text-4xl text-on-surface-variant">{icon}</span>
      </div>
      <h3 className="serif-accent text-2xl text-on-surface mb-2">{title}</h3>
      <p className="text-on-surface-variant text-sm font-light max-w-xs leading-relaxed">{subtitle}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-8 bg-primary-container text-primary px-8 py-3 rounded-lg border border-primary/20 text-xs font-semibold tracking-[3px] uppercase hover:bg-opacity-80 transition-all"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
