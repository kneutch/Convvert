import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { filesApi } from '../api/files';
import { mappingTemplatesApi } from '../api/mapping-templates';
import { conversionsApi } from '../api/conversions';
import FileUploader from '../components/FileUploader';
import ConversionPreview from '../components/ConversionPreview';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const OUTPUT_FORMATS = ['json', 'csv', 'xml'];

export default function ConvertPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<{ records: Record<string, unknown>[]; fields: string[]; totalRecords: number } | null>(null);
  const [templates, setTemplates] = useState<unknown[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [outputFormat, setOutputFormat] = useState('json');
  const [loading, setLoading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    mappingTemplatesApi.getAll().then(setTemplates);
  }, []);

  const handleFile = async (f: File) => {
    setFile(f);
    setPreview(null);
    setError('');
    setPreviewLoading(true);
    try {
      const result = await filesApi.preview(f);
      setPreview(result);
    } catch {
      setError('Failed to parse file. Make sure it is a valid CSV, JSON, XML or PDF.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleConvert = async () => {
    if (!file || !selectedTemplate) return;
    setError('');
    setLoading(true);
    try {
      const conversion = await conversionsApi.create(selectedTemplate, outputFormat, file);
      navigate(`/conversions/${(conversion as Record<string, unknown>)['id']}`);
    } catch {
      setError('Failed to start conversion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Convert File</h1>
      <p className="text-gray-500 text-sm mb-6">Upload a file, select a mapping template, and get converted output</p>

      {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg mb-4">{error}</p>}

      <div className="space-y-6">
        {/* Step 1: Upload */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-3">1. Upload your file</h2>
          <FileUploader onFile={handleFile} loading={previewLoading} />
          {file && (
            <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
              <span>📄</span>
              <span>{file.name}</span>
              <Badge variant="info">{(file.size / 1024).toFixed(1)} KB</Badge>
              {previewLoading && <span className="text-gray-400">Parsing...</span>}
            </div>
          )}
        </div>

        {/* Step 2: Preview */}
        {preview && (
          <div className="card p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-900">2. File Preview</h2>
              <Badge variant="success">{preview.totalRecords} records</Badge>
            </div>
            <ConversionPreview records={preview.records} fields={preview.fields} />
          </div>
        )}

        {/* Step 3: Configure */}
        {preview && (
          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">3. Configure Conversion</h2>
            <div>
              <label className="label">Mapping Template</label>
              <select className="input" value={selectedTemplate} onChange={(e) => setSelectedTemplate(e.target.value)}>
                <option value="">Select a template…</option>
                {(templates as Array<Record<string, unknown>>).map((t) => (
                  <option key={t['id'] as string} value={t['id'] as string}>{t['name'] as string}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Output Format</label>
              <div className="flex gap-2">
                {OUTPUT_FORMATS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setOutputFormat(f)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      outputFormat === f
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {f.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <Button
              onClick={handleConvert}
              loading={loading}
              disabled={!selectedTemplate}
              className="w-full"
            >
              ⚡ Start Conversion
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
