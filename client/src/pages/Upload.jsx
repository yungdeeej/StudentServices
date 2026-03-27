import { useState, useRef } from 'react';
import { api } from '../utils/api';
import { Upload as UploadIcon, FileSpreadsheet, CheckCircle2, XCircle, AlertCircle, Copy } from 'lucide-react';

export default function Upload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef();

  const handleDrag = (e) => { e.preventDefault(); e.stopPropagation(); setDragActive(e.type === 'dragenter' || e.type === 'dragover'); };
  const handleDrop = (e) => { e.preventDefault(); setDragActive(false); if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const data = await api.post('/upload', formData);
      setResult(data);
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-gray-900">Upload Class List</h1>
        <p className="text-gray-500 text-sm mt-1">Upload a CSV or XLSX file to create student records and initialize engagement timelines.</p>
      </div>

      {/* Expected format */}
      <div className="card p-5">
        <h3 className="font-semibold text-gray-900 mb-2 text-sm">Expected Columns</h3>
        <div className="flex flex-wrap gap-2">
          {['Student ID', 'First Name', 'Last Name', 'Email', 'Phone', 'Program', 'Campus', 'Intake Date'].map(col => (
            <span key={col} className="badge bg-navy-50 text-navy-600">{col}</span>
          ))}
        </div>
      </div>

      {/* Drop zone */}
      <div
        className={`card border-2 border-dashed transition-colors p-8 text-center cursor-pointer ${
          dragActive ? 'border-navy-400 bg-navy-50' : file ? 'border-emerald-300 bg-emerald-50' : 'border-gray-200 hover:border-navy-300'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input ref={inputRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={e => setFile(e.target.files[0])} />
        {file ? (
          <div className="flex flex-col items-center gap-2">
            <FileSpreadsheet className="w-10 h-10 text-emerald-500" />
            <p className="font-medium text-gray-900">{file.name}</p>
            <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
            <button onClick={(e) => { e.stopPropagation(); setFile(null); setResult(null); }} className="text-sm text-red-500 hover:text-red-700">Remove file</button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <UploadIcon className="w-10 h-10 text-gray-300" />
            <p className="font-medium text-gray-700">Drop your file here or click to browse</p>
            <p className="text-sm text-gray-400">Supports .csv and .xlsx files up to 10MB</p>
          </div>
        )}
      </div>

      {/* Upload button */}
      <button onClick={handleUpload} disabled={!file || uploading} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
        {uploading ? <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <UploadIcon className="w-4 h-4" />}
        {uploading ? 'Processing...' : 'Upload & Create Students'}
      </button>

      {/* Results */}
      {result && (
        <div className="card p-5 space-y-4">
          {result.error ? (
            <div className="flex items-center gap-3 text-red-600">
              <XCircle className="w-5 h-5 flex-shrink-0" />
              <p className="font-medium">{result.error}</p>
            </div>
          ) : (
            <>
              <h3 className="font-semibold text-gray-900">Upload Summary</h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-emerald-50 rounded-lg p-3 text-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-emerald-600">{result.created}</p>
                  <p className="text-xs text-emerald-600 font-medium">Created</p>
                </div>
                <div className="bg-amber-50 rounded-lg p-3 text-center">
                  <Copy className="w-5 h-5 text-amber-500 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-amber-600">{result.duplicates}</p>
                  <p className="text-xs text-amber-600 font-medium">Duplicates</p>
                </div>
                <div className="bg-red-50 rounded-lg p-3 text-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-red-600">{result.errors?.length || 0}</p>
                  <p className="text-xs text-red-600 font-medium">Errors</p>
                </div>
              </div>
              {result.errors?.length > 0 && (
                <div className="bg-red-50 rounded-lg p-4">
                  <p className="font-medium text-red-800 text-sm mb-2">Row Errors:</p>
                  <ul className="space-y-1">
                    {result.errors.map((err, i) => (
                      <li key={i} className="text-sm text-red-600">Row {err.row}: {err.message}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
