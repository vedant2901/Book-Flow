import React from 'react';

const QueueSkeleton = ({ type = 'card', count = 1 }) => {
  const cards = Array.from({ length: count });

  if (type === 'list') {
    return (
      <div className="space-y-3">
        {cards.map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between p-4 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/30 dark:bg-slate-900/30 animate-pulse"
          >
            <div className="flex items-center gap-3 w-1/2">
              <div className="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
              </div>
            </div>
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'stats') {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((_, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl border border-black/5 dark:border-white/5 bg-slate-100/30 dark:bg-slate-900/30 animate-pulse space-y-3"
          >
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  // Default card skeleton
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cards.map((_, idx) => (
        <div
          key={idx}
          className="p-6 rounded-2xl border border-black/5 dark:border-white/5 bg-slate-100/30 dark:bg-slate-900/30 animate-pulse space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-16" />
          </div>
          <div className="space-y-2">
            <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6" />
          </div>
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
            <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded w-24" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default QueueSkeleton;
