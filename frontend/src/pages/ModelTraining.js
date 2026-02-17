import React, { useState } from 'react';
import axios from 'axios';
import { Brain, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ModelTraining = () => {
  const [modelType, setModelType] = useState('regression');
  const [algorithm, setAlgorithm] = useState('random_forest');
  const [targetColumn, setTargetColumn] = useState('');
  const [nClusters, setNClusters] = useState(3);
  const [training, setTraining] = useState(false);
  const [trainResult, setTrainResult] = useState(null);
  const [error, setError] = useState(null);

  const algorithms = {
    regression: [
      { value: 'linear_regression', label: 'Linear Regression' },
      { value: 'ridge', label: 'Ridge Regression' },
      { value: 'lasso', label: 'Lasso Regression' },
      { value: 'decision_tree', label: 'Decision Tree' },
      { value: 'random_forest', label: 'Random Forest' },
      { value: 'gradient_boosting', label: 'Gradient Boosting' },
      { value: 'xgboost', label: 'XGBoost' },
      { value: 'lightgbm', label: 'LightGBM' },
    ],
    classification: [
      { value: 'logistic_regression', label: 'Logistic Regression' },
      { value: 'decision_tree', label: 'Decision Tree' },
      { value: 'random_forest', label: 'Random Forest' },
      { value: 'svm', label: 'Support Vector Machine' },
      { value: 'knn', label: 'K-Nearest Neighbors' },
      { value: 'naive_bayes', label: 'Naive Bayes' },
      { value: 'xgboost', label: 'XGBoost' },
    ],
    clustering: [
      { value: 'kmeans', label: 'K-Means' },
      { value: 'hierarchical', label: 'Hierarchical Clustering' },
      { value: 'dbscan', label: 'DBSCAN' },
    ],
  };

  const handleTrain = async () => {
    setTraining(true);
    setError(null);
    setTrainResult(null);

    try {
      const payload = {
        model_type: modelType,
        algorithm: algorithm,
      };

      if (modelType !== 'clustering' && targetColumn) {
        payload.target_column = targetColumn;
      }

      if (modelType === 'clustering') {
        payload.n_clusters = nClusters;
      }

      const response = await axios.post(`${API}/train`, payload);
      setTrainResult(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Training failed');
    } finally {
      setTraining(false);
    }
  };

  const renderMetrics = () => {
    if (!trainResult?.metrics) return null;

    const metrics = trainResult.metrics;

    if (modelType === 'regression') {
      return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Test R² Score</p>
            <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {metrics.test_r2?.toFixed(4)}
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Test MAE</p>
            <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {metrics.test_mae?.toFixed(4)}
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Test RMSE</p>
            <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {metrics.test_rmse?.toFixed(4)}
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Train R²</p>
            <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {metrics.train_r2?.toFixed(4)}
            </p>
          </div>
        </div>
      );
    }

    if (modelType === 'classification') {
      return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Test Accuracy</p>
            <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {(metrics.test_accuracy * 100)?.toFixed(2)}%
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Precision</p>
            <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {(metrics.test_precision * 100)?.toFixed(2)}%
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Recall</p>
            <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {(metrics.test_recall * 100)?.toFixed(2)}%
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">F1 Score</p>
            <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {(metrics.test_f1 * 100)?.toFixed(2)}%
            </p>
          </div>
        </div>
      );
    }

    if (modelType === 'clustering') {
      return (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {metrics.silhouette_score && (
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Silhouette Score</p>
              <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {metrics.silhouette_score?.toFixed(4)}
              </p>
            </div>
          )}
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Clusters Found</p>
            <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {metrics.n_clusters}
            </p>
          </div>
          {metrics.cluster_sizes && (
            <div className="p-4 bg-slate-50 rounded-lg md:col-span-2">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">Cluster Sizes</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(metrics.cluster_sizes).map(([cluster, size]) => (
                  <span key={cluster} className="px-3 py-1 bg-indigo-100 text-indigo-700 text-sm rounded-full">
                    Cluster {cluster}: {size}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }
  };

  return (
    <div className="p-6 md:p-8" data-testid="model-training-page">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Model Training</h1>
        <p className="text-base text-slate-600">Train machine learning models on your campaign data</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 sticky top-6">
            <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Configuration</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">
                  Model Type
                </label>
                <select
                  value={modelType}
                  onChange={(e) => {
                    setModelType(e.target.value);
                    setAlgorithm(algorithms[e.target.value][0].value);
                    setTrainResult(null);
                  }}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  data-testid="model-type-select"
                >
                  <option value="regression">Regression</option>
                  <option value="classification">Classification</option>
                  <option value="clustering">Clustering</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">
                  Algorithm
                </label>
                <select
                  value={algorithm}
                  onChange={(e) => {
                    setAlgorithm(e.target.value);
                    setTrainResult(null);
                  }}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  data-testid="algorithm-select"
                >
                  {algorithms[modelType].map((alg) => (
                    <option key={alg.value} value={alg.value}>
                      {alg.label}
                    </option>
                  ))}
                </select>
              </div>

              {modelType !== 'clustering' && (
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">
                    Target Column (Optional)
                  </label>
                  <input
                    type="text"
                    value={targetColumn}
                    onChange={(e) => setTargetColumn(e.target.value)}
                    placeholder="e.g., ROI, Revenue"
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    data-testid="target-column-input"
                  />
                  <p className="text-xs text-slate-500 mt-1">Leave empty for default target</p>
                </div>
              )}

              {modelType === 'clustering' && (
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">
                    Number of Clusters
                  </label>
                  <input
                    type="number"
                    value={nClusters}
                    onChange={(e) => setNClusters(parseInt(e.target.value))}
                    min="2"
                    max="10"
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    data-testid="n-clusters-input"
                  />
                </div>
              )}

              <button
                onClick={handleTrain}
                disabled={training}
                className="w-full bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm rounded-md px-6 py-3 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                data-testid="train-model-btn"
              >
                <Brain size={20} />
                {training ? 'Training...' : 'Train Model'}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex items-start gap-3 mb-6" data-testid="error-message">
              <AlertCircle className="text-red-600 flex-shrink-0" size={24} />
              <div>
                <p className="font-medium text-red-900">Training Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          {!trainResult && !error && (
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-12 text-center">
              <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="text-indigo-600" size={32} />
              </div>
              <h3 className="text-2xl font-semibold text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Ready to Train</h3>
              <p className="text-slate-600">Configure your model and click "Train Model" to start</p>
            </div>
          )}

          {trainResult && (
            <div className="space-y-6" data-testid="training-results">
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 flex items-start gap-3">
                <CheckCircle className="text-green-600 flex-shrink-0" size={24} />
                <div>
                  <p className="font-medium text-green-900">Model Trained Successfully!</p>
                  <p className="text-sm text-green-700 mt-1">
                    {trainResult.algorithm.replace(/_/g, ' ').toUpperCase()} - {trainResult.model_type}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
                <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Model Metrics</h3>
                {renderMetrics()}
              </div>

              {trainResult.feature_importance && trainResult.feature_importance.length > 0 && (
                <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
                  <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Top 10 Feature Importance</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={trainResult.feature_importance.slice(0, 10)} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis type="number" tick={{ fontSize: 12 }} />
                      <YAxis dataKey="feature" type="category" width={120} tick={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#FFF', border: '1px solid #E2E8F0', borderRadius: '8px' }}
                      />
                      <Bar dataKey="importance" fill="#4F46E5" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="flex gap-3">
                <a
                  href="/predict"
                  className="flex-1 bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm rounded-md px-6 py-3 font-medium transition-all text-center"
                  data-testid="go-to-predict-btn"
                >
                  Make Predictions
                </a>
                <a
                  href="/insights"
                  className="flex-1 bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 shadow-sm rounded-md px-6 py-3 font-medium transition-all text-center"
                  data-testid="go-to-insights-btn"
                >
                  View Insights
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModelTraining;
