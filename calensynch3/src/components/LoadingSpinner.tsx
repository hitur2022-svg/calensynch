export function LoadingSpinner({ fullScreen }: { fullScreen?: boolean }) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="h-12 w-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-on-surface-variant text-xs tracking-[3px] uppercase font-medium">Loading Atelier</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-surface flex items-center justify-center z-[100]">
        {spinner}
      </div>
    );
  }

  return <div className="p-12 flex items-center justify-center">{spinner}</div>;
}
