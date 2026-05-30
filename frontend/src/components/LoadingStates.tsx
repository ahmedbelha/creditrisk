// Loading skeleton screens for premium UI
export function SkeletonCard() {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 animate-pulse">
      <div className="h-6 bg-slate-700 rounded w-1/3 mb-4" />
      <div className="space-y-3">
        <div className="h-4 bg-slate-700 rounded w-full" />
        <div className="h-4 bg-slate-700 rounded w-5/6" />
        <div className="h-4 bg-slate-700 rounded w-4/6" />
      </div>
    </div>
  );
}

export function SkeletonTable() {
  return (
    <div className="space-y-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 animate-pulse flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-700 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-slate-700 rounded w-1/4" />
            <div className="h-3 bg-slate-700 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 animate-pulse">
            <div className="h-5 bg-slate-700 rounded w-1/2 mb-2" />
            <div className="h-8 bg-slate-700 rounded w-2/3" />
          </div>
        ))}
      </div>
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 animate-pulse h-64" />
    </div>
  );
}

// Loading spinner overlay
export function LoadingOverlay({ visible = true }: { visible?: boolean }) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-16 h-16">
          <svg className="w-16 h-16 text-blue-400 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        </div>
        <p className="text-white text-lg font-semibold">Loading...</p>
      </div>
    </div>
  );
}

// Empty state
export function EmptyState({
  title,
  description,
  icon,
  action
}: {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mb-4">
        {icon ? (
          icon
        ) : (
          <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        )}
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-slate-400 text-center max-w-md mb-6">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold rounded-lg transition-all"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

// Error state
export function ErrorState({
  title,
  message,
  retry
}: {
  title: string;
  message: string;
  retry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 bg-red-500/5 border border-red-500/20 rounded-xl">
      <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-red-400" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-slate-400 text-center max-w-md mb-6">{message}</p>
      {retry && (
        <button
          onClick={retry}
          className="px-6 py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 font-semibold rounded-lg transition-all border border-red-500/30"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

// Badge component
export function Badge({
  children,
  variant = "default"
}: {
  children: React.ReactNode;
  variant?: "default" | "success" | "error" | "warning" | "info";
}) {
  const styles = {
    default: "bg-slate-700/50 text-slate-300",
    success: "bg-green-500/20 text-green-400",
    error: "bg-red-500/20 text-red-400",
    warning: "bg-yellow-500/20 text-yellow-400",
    info: "bg-blue-500/20 text-blue-400"
  };

  return (
    <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${styles[variant]}`}>
      {children}
    </span>
  );
}

// Status indicator
export function StatusIndicator({
  status,
  label
}: {
  status: "active" | "pending" | "completed" | "failed" | "warning";
  label: string;
}) {
  const colors = {
    active: "bg-green-500",
    pending: "bg-yellow-500",
    completed: "bg-blue-500",
    failed: "bg-red-500",
    warning: "bg-orange-500"
  };

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${colors[status]} animate-pulse`} />
      <span className="text-sm font-medium text-slate-300">{label}</span>
    </div>
  );
}

// Animated gradient text
export function GradientText({ children }: { children: React.ReactNode }) {
  return (
    <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
      {children}
    </span>
  );
}

// Premium card component
export function PremiumCard({
  children,
  className = "",
  onClick
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div 
      onClick={onClick}
      className={`bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 rounded-xl p-6 backdrop-blur-sm hover:border-slate-600 transition-all ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export default {
  SkeletonCard,
  SkeletonTable,
  SkeletonDashboard,
  LoadingOverlay,
  EmptyState,
  ErrorState,
  Badge,
  StatusIndicator,
  GradientText,
  PremiumCard
};
