import React from 'react';

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="card p-12 text-center">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-surface-800 flex items-center justify-center mx-auto mb-4">
          <Icon size={24} className="text-surface-600" />
        </div>
      )}
      <p className="text-surface-300 font-semibold">{title}</p>
      {description && <p className="text-sm text-surface-500 mt-1">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
