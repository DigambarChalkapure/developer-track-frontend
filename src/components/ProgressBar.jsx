import React from 'react';

export default function ProgressBar({ percentage, label }) {
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-sm mb-1">
          <span className="font-medium text-foreground">{label}</span>
          <span className="text-muted-foreground">{percentage}%</span>
        </div>
      )}
      <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
        <div 
          className="h-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
        />
      </div>
    </div>
  );
}
