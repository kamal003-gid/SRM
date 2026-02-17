import React, { useState } from 'react';
import axios from 'axios';
import { LineChart, AlertCircle, TrendingUp } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Predictions = () => {
  const [features, setFeatures] = useState({});
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Sample feature inputs
  const sampleFeatures = [
    { name: 'Clicks', type: 'number', placeholder: 'e.g., 5000' },
    { name: 'Impressions', type: 'number', placeholder: 'e.g., 50000' },
    { name: 'Cost', type: 'number', placeholder: 'e.g., 1000' },
    { name: 'Conversions', type: 'number', placeholder: 'e.g., 50' },
    { name: 'Revenue', type: 'number', placeholder: 'e.g., 5000' },
    { name: 'Duration', type: 'number', placeholder: 'e.g., 30' },
  ];

  const handleFeatureChange = (name, value) => {
    setFeatures({
      ...features,
      [name]: parseFloat(value) || 0,
    });
    setPrediction(null);
    setError(null);
  };

  const handlePredict = async () => {
    setLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const response = await axios.post(`${API}/predict`, {
        features: features,
      });
      setPrediction(response.data.prediction);
    } catch (err) {
      setError(err.response?.data?.detail || 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8" data-testid="predictions-page">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Predictions</h1>
        <p className="text-base text-slate-600">Make predictions using your trained model</p>
      </div>

      <div className="max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
            <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Input Features</h3>
            
            <div className="space-y-4">
              {sampleFeatures.map((feature) => (
                <div key={feature.name}>
                  <label className="block text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">
                    {feature.name}
                  </label>
                  <input
                    type={feature.type}
                    placeholder={feature.placeholder}
                    onChange={(e) => handleFeatureChange(feature.name, e.target.value)}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    data-testid={`input-${feature.name.toLowerCase()}`}
                  />
                </div>
              ))}

              <button
                onClick={handlePredict}
                disabled={loading || Object.keys(features).length === 0}
                className="w-full bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm rounded-md px-6 py-3 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                data-testid="predict-btn"
              >
                <TrendingUp size={20} />
                {loading ? 'Predicting...' : 'Get Prediction'}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
            <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Result</h3>
            
            {!prediction && !error && !loading && (
              <div className="text-center py-12">
                <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <LineChart className="text-slate-400" size={32} />
                </div>
                <p className="text-slate-500">Enter feature values and click "Get Prediction"</p>
              </div>
            )}

            {loading && (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-4 text-slate-600">Calculating...</p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex items-start gap-3" data-testid="error-message">
                <AlertCircle className="text-red-600 flex-shrink-0" size={24} />
                <div>
                  <p className="font-medium text-red-900">Prediction Error</p>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                  <a href="/train" className="inline-block mt-3 text-sm text-red-600 hover:text-red-800 font-medium">
                    Train a model first →
                  </a>
                </div>
              </div>
            )}

            {prediction !== null && (
              <div className="space-y-4" data-testid="prediction-result">
                <div className="bg-indigo-50 rounded-lg p-8 text-center">
                  <p className="text-xs font-medium uppercase tracking-wider text-indigo-600 mb-2">Predicted Value</p>
                  <p className="text-5xl font-bold text-indigo-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    {typeof prediction === 'number' ? prediction.toFixed(4) : prediction}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-slate-900 mb-2">Input Summary</h4>
                  <div className="space-y-1">
                    {Object.entries(features).map(([key, value]) => (
                      <div key={key} className="flex justify-between text-sm">
                        <span className="text-slate-600">{key}:</span>
                        <span className="font-medium text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setFeatures({});
                    setPrediction(null);
                    // Clear input fields
                    const inputs = document.querySelectorAll('input[type="number"]');
                    inputs.forEach(input => input.value = '');
                  }}
                  className="w-full bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 shadow-sm rounded-md px-6 py-3 font-medium transition-all"
                  data-testid="reset-btn"
                >
                  Make Another Prediction
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h4 className="font-semibold text-blue-900 mb-2">Note</h4>
          <p className="text-sm text-blue-700">
            Ensure you have trained a model before making predictions. The prediction will be based on the most recently trained model.
            Feature values should match the scale and type of your training data.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Predictions;
