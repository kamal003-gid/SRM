import React, { useState } from 'react';
import axios from 'axios';
import { Upload, CheckCircle, AlertCircle } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const UploadDataset = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadData, setUploadData] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setUploadSuccess(false);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setError(null);

    try {
      const response = await axios.post(`${API}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setUploadData(response.data);
      setUploadSuccess(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-6 md:p-8" data-testid="upload-dataset-page">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Upload Dataset</h1>
        <p className="text-base text-slate-600">Upload your marketing campaign data in CSV or Excel format</p>
      </div>

      <div className="max-w-2xl">
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-8">
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-12 text-center hover:border-indigo-400 transition-colors">
            <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Upload className="text-indigo-600" size={32} />
            </div>
            
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
              data-testid="file-input"
            />
            <label
              htmlFor="file-upload"
              className="inline-block bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm rounded-md px-6 py-3 font-medium transition-all cursor-pointer"
              data-testid="select-file-btn"
            >
              Select File
            </label>
            
            {file && (
              <p className="mt-4 text-sm text-slate-600">
                Selected: <span className="font-medium text-slate-900">{file.name}</span>
              </p>
            )}
            
            <p className="mt-4 text-xs text-slate-500">Supported formats: CSV, XLSX, XLS</p>
          </div>

          {file && !uploadSuccess && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="w-full mt-6 bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm rounded-md px-6 py-3 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="upload-btn"
            >
              {uploading ? 'Uploading...' : 'Upload Dataset'}
            </button>
          )}

          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3" data-testid="error-message">
              <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
              <div>
                <p className="font-medium text-red-900">Upload Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          {uploadSuccess && uploadData && (
            <div className="mt-6" data-testid="upload-success">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3 mb-6">
                <CheckCircle className="text-green-600 flex-shrink-0" size={20} />
                <div>
                  <p className="font-medium text-green-900">Upload Successful!</p>
                  <p className="text-sm text-green-700 mt-1">
                    {uploadData.rows} rows and {uploadData.columns} columns uploaded
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-2 uppercase tracking-wider">Columns</h3>
                  <div className="flex flex-wrap gap-2">
                    {uploadData.column_names.map((col) => (
                      <span key={col} className="px-3 py-1 bg-slate-100 text-slate-700 text-sm rounded-full">
                        {col}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-2 uppercase tracking-wider">Sample Data</h3>
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full">
                      <thead className="bg-slate-50">
                        <tr>
                          {uploadData.column_names.map((col) => (
                            <th key={col} className="px-4 py-2 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {uploadData.sample_data.map((row, idx) => (
                          <tr key={idx} className="border-t border-slate-100 hover:bg-slate-50">
                            {uploadData.column_names.map((col) => (
                              <td key={col} className="px-4 py-2 text-sm text-slate-700">
                                {row[col] !== null && row[col] !== undefined ? String(row[col]) : 'N/A'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex gap-3">
                  <a
                    href="/eda"
                    className="flex-1 bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm rounded-md px-6 py-3 font-medium transition-all text-center"
                    data-testid="go-to-eda-btn"
                  >
                    Explore Data
                  </a>
                  <a
                    href="/train"
                    className="flex-1 bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 shadow-sm rounded-md px-6 py-3 font-medium transition-all text-center"
                    data-testid="go-to-train-btn"
                  >
                    Train Model
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadDataset;
