import React from 'react';

export const Skeleton = ({ className = '' }) => (
  <div className={`skeleton ${className}`} />
);

export const RepositoryCardSkeleton = () => (
  <div className="card p-4 space-y-3">
    <div className="flex items-start justify-between">
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-64" />
      </div>
      <Skeleton className="h-8 w-12 rounded-lg" />
    </div>
    <div className="flex gap-4">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-3 w-12" />
      <Skeleton className="h-3 w-20" />
    </div>
    <div className="flex gap-2">
      <Skeleton className="h-5 w-16 rounded-md" />
      <Skeleton className="h-5 w-14 rounded-md" />
    </div>
  </div>
);

export const StatCardSkeleton = () => (
  <div className="card p-4 flex items-center gap-3">
    <Skeleton className="w-10 h-10 rounded-lg" />
    <div className="space-y-1.5">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-6 w-12" />
    </div>
  </div>
);

export const ProfileSkeleton = () => (
  <div className="flex gap-6 items-start">
    <Skeleton className="w-24 h-24 rounded-2xl flex-shrink-0" />
    <div className="flex-1 space-y-3">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-96" />
      <div className="flex gap-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-24" />
      </div>
    </div>
  </div>
);
