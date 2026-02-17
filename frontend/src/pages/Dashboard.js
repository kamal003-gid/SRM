import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MetricCard from '../components/MetricCard';
import { TrendingUp, DollarSign, Users, Target } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Dashboard = () => {
  const [datasetInfo, setDatasetInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDatasetInfo();
  }, []);

  const fetchDatasetInfo = async () => {
    try {
      const response = await axios.get(`${API}/dataset-info`);
      setDatasetInfo(response.data);
    } catch (error) {
      console.log('No dataset uploaded yet');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8" data-testid="dashboard">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Dashboard</h1>
        <p className="text-base text-slate-600">Overview of your marketing campaign analytics</p>
      </div>

      {!datasetInfo ? (
        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center" data-testid="no-dataset-message">
          <div className="max-w-md mx-auto">
            <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="text-indigo-600" size={32} />
            </div>
            <h3 className="text-2xl font-semibold text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Welcome to ML Analytics</h3>
            <p className="text-slate-600 mb-6">Upload your marketing campaign dataset to start analyzing and optimizing your campaigns with machine learning.</p>
            <a
              href="/upload"
              className="inline-block bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm rounded-md px-6 py-3 font-medium transition-all"
              data-testid="upload-dataset-btn"
            >
              Upload Dataset
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="Total Rows"
              value={datasetInfo.rows.toLocaleString()}
              icon={Target}
              color="indigo"
            />
            <MetricCard
              title="Total Columns"
              value={datasetInfo.columns}
              icon={Users}
              color="blue"
            />
            <MetricCard
              title="Missing Values"
              value={Object.values(datasetInfo.missing_values).reduce((a, b) => a + b, 0)}
              icon={TrendingUp}
              color="orange"
            />
            <MetricCard
              title="Data Quality"
              value="Good"
              subtitle="Ready for analysis"
              icon={DollarSign}
              color="green"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
              <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Dataset Columns</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {datasetInfo.column_names.map((col) => (
                  <div key={col} className="flex items-center justify-between p-3 bg-slate-50 rounded-md">
                    <span className="font-medium text-slate-700">{col}</span>
                    <span className="text-xs text-slate-500 uppercase px-2 py-1 bg-white rounded">
                      {datasetInfo.dtypes[col]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
              <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Quick Actions</h3>
              <div className="space-y-3">
                <a
                  href="/eda"
                  className="block p-4 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                  data-testid="quick-action-eda"
                >
                  <h4 className="font-semibold text-indigo-900 mb-1">Explore Data</h4>
                  <p className="text-sm text-indigo-700">View visualizations and correlations</p>
                </a>
                <a
                  href="/train"
                  className="block p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                  data-testid="quick-action-train"
                >
                  <h4 className="font-semibold text-green-900 mb-1">Train Models</h4>
                  <p className="text-sm text-green-700">Build ML models for predictions</p>
                </a>
                <a
                  href="/insights"
                  className="block p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                  data-testid="quick-action-insights"
                >
                  <h4 className="font-semibold text-purple-900 mb-1">Get Insights</h4>
                  <p className="text-sm text-purple-700">AI-powered recommendations</p>
                </a>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
