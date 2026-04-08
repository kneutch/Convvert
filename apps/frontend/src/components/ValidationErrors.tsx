import React from 'react';
import type { ValidationError } from '@convvert/shared';

interface Props {
  errors: ValidationError[];
  title?: string;
}

export default function ValidationErrors({ errors, title = 'Validation Errors' }: Props) {
  if (errors.length === 0) return null;

  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4">
      <h4 className="text-sm font-semibold text-red-700 mb-2">{title} ({errors.length})</h4>
      <ul className="space-y-1">
        {errors.map((e, idx) => (
          <li key={idx} className="text-xs text-red-600">
            <span className="font-mono font-medium">{e.field}</span>: {e.message}
            {e.value !== undefined && (
              <span className="text-red-400 ml-1">(got: {JSON.stringify(e.value)})</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
