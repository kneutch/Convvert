import React, { useState } from 'react';
import type { FieldMapping, SchemaField } from '@convvert/shared';
import Button from './ui/Button';
import Badge from './ui/Badge';

interface Props {
  sourceFields: string[];
  targetFields: SchemaField[];
  mappings: FieldMapping[];
  onChange: (mappings: FieldMapping[]) => void;
}

export default function MappingEditor({ sourceFields, targetFields, mappings, onChange }: Props) {
  const [selectedSource, setSelectedSource] = useState<string | null>(null);

  const getMappingForTarget = (targetFieldId: string) =>
    mappings.find((m) => m.targetFieldId === targetFieldId);

  const handleTargetClick = (targetField: SchemaField) => {
    if (!selectedSource) return;

    const existing = mappings.findIndex((m) => m.targetFieldId === targetField.id);
    const newMapping: FieldMapping = {
      id: `m-${Date.now()}`,
      sourceField: selectedSource,
      targetFieldId: targetField.id,
      targetFieldKey: targetField.key,
      expression: { type: 'copy' },
      order: mappings.length,
    };

    if (existing >= 0) {
      const updated = [...mappings];
      updated[existing] = newMapping;
      onChange(updated);
    } else {
      onChange([...mappings, newMapping]);
    }

    setSelectedSource(null);
  };

  const removeMapping = (id: string) => {
    onChange(mappings.filter((m) => m.id !== id));
  };

  const updateExpression = (mappingId: string, expressionType: string) => {
    onChange(
      mappings.map((m) =>
        m.id === mappingId ? { ...m, expression: { type: expressionType as 'copy' | 'constant' } } : m,
      ),
    );
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">
        {selectedSource ? (
          <span className="text-brand-600 font-medium">
            Selected: <strong>{selectedSource}</strong> — now click a target field to map
          </span>
        ) : (
          'Click a source field, then click a target field to create a mapping'
        )}
      </p>

      <div className="grid grid-cols-2 gap-6">
        {/* Source fields */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Source Fields</h3>
          <div className="space-y-1.5">
            {sourceFields.map((field) => {
              const isMapped = mappings.some((m) => m.sourceField === field);
              const isSelected = selectedSource === field;
              return (
                <button
                  key={field}
                  onClick={() => setSelectedSource(isSelected ? null : field)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm border transition-colors ${
                    isSelected
                      ? 'border-brand-500 bg-brand-50 text-brand-700 font-medium'
                      : isMapped
                      ? 'border-green-200 bg-green-50 text-green-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="font-mono">{field}</span>
                  {isMapped && <span className="ml-2 text-xs text-green-600">✓ mapped</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Target fields */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Target Fields (Schema)</h3>
          <div className="space-y-1.5">
            {targetFields.map((field) => {
              const mapping = getMappingForTarget(field.id);
              return (
                <button
                  key={field.id}
                  onClick={() => handleTargetClick(field)}
                  disabled={!selectedSource}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm border transition-colors ${
                    mapping
                      ? 'border-green-200 bg-green-50 text-green-700'
                      : selectedSource
                      ? 'border-brand-200 bg-brand-50 text-brand-700 hover:border-brand-400 cursor-pointer'
                      : 'border-gray-200 bg-white text-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium">{field.name}</span>
                      <span className="ml-2 font-mono text-xs text-gray-500">{field.key}</span>
                      <Badge variant="info" className="ml-2">{field.type}</Badge>
                      {field.required && <Badge variant="danger" className="ml-1">req</Badge>}
                    </div>
                    {mapping && (
                      <span className="text-xs text-green-600">← {mapping.sourceField}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active mappings */}
      {mappings.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Active Mappings ({mappings.length})</h3>
          <div className="space-y-2">
            {mappings.map((mapping) => {
              const targetField = targetFields.find((f) => f.id === mapping.targetFieldId);
              return (
                <div key={mapping.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="font-mono text-sm text-gray-600">{mapping.sourceField}</span>
                  <span className="text-gray-400">→</span>
                  <span className="font-medium text-sm text-gray-900">{targetField?.name ?? mapping.targetFieldKey}</span>
                  <div className="ml-auto flex items-center gap-2">
                    <select
                      className="text-xs border border-gray-200 rounded px-2 py-1"
                      value={mapping.expression.type}
                      onChange={(e) => updateExpression(mapping.id, e.target.value)}
                    >
                      <option value="copy">copy</option>
                      <option value="cast">cast</option>
                    </select>
                    <button
                      onClick={() => removeMapping(mapping.id)}
                      className="text-gray-400 hover:text-red-500 text-sm"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
