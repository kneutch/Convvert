import React from 'react';

interface Props {
  records: Record<string, unknown>[];
  fields: string[];
  maxRows?: number;
}

export default function ConversionPreview({ records, fields, maxRows = 5 }: Props) {
  const displayRecords = records.slice(0, maxRows);

  if (records.length === 0) {
    return <p className="text-gray-500 text-sm">No records to preview.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-xs">
        <thead>
          <tr className="bg-gray-50">
            {fields.map((f) => (
              <th key={f} className="px-3 py-2 text-left font-medium text-gray-600 border-b border-gray-200 whitespace-nowrap">
                {f}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {displayRecords.map((record, idx) => (
            <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
              {fields.map((f) => (
                <td key={f} className="px-3 py-2 text-gray-700 max-w-32 truncate">
                  {String(record[f] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {records.length > maxRows && (
        <p className="text-xs text-gray-500 mt-2 text-center">
          Showing {maxRows} of {records.length} records
        </p>
      )}
    </div>
  );
}
