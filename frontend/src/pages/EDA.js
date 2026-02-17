import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, Cell, LineChart, Line } from 'recharts';
import { TrendingUp, AlertCircle } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const EDA = () => {
  const [edaData, setEdaData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEDA();
  }, []);

  const fetchEDA = async () => {
    try {
      const response = await axios.get(`${API}/eda`);
      setEdaData(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load EDA');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading EDA...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 md:p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex items-start gap-3" data-testid="error-message">
          <AlertCircle className="text-red-600 flex-shrink-0" size={24} />
          <div>
            <p className="font-medium text-red-900">Error Loading EDA</p>
            <p className="text-sm text-red-700 mt-1">{error}</p>
            <a href="/upload" className="inline-block mt-4 text-sm text-red-600 hover:text-red-800 font-medium">
              Upload a dataset first →
            </a>
          </div>
        </div>
      </div>
    );
  }

  const COLORS = {
    revenue: '#10B981',
    cost: '#F43F5E',
    clicks: '#3B82F6',
    impressions: '#8B5CF6',
    conversions: '#F59E0B',
  };

  return (
    <div className="p-6 md:p-8" data-testid="eda-page">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Exploratory Data Analysis</h1>
        <p className="text-base text-slate-600">Visualize and understand your campaign data</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Channel Analysis */}
        {edaData?.channel_analysis?.data?.length > 0 && (
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6" data-testid="channel-analysis-chart">
            <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Channel Performance (ROI)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={edaData.channel_analysis.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="channel" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFF', border: '1px solid #E2E8F0', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="avg_roi" fill="#4F46E5" name="Average ROI" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Campaign Type Analysis */}
        {edaData?.campaign_type_analysis?.data?.length > 0 && (
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6" data-testid="campaign-type-chart">
            <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Campaign Type Conversion Rate</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={edaData.campaign_type_analysis.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="campaign_type" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFF', border: '1px solid #E2E8F0', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="conversion_rate" fill="#10B981" name="Conversion Rate (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Cost vs Revenue Scatter */}
        {edaData?.cost_revenue_scatter?.data?.length > 0 && (
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6" data-testid="cost-revenue-scatter">
            <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Cost vs Revenue</h3>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="cost" name="Cost" tick={{ fontSize: 12 }} label={{ value: 'Cost', position: 'insideBottom', offset: -5 }} />
                <YAxis dataKey="revenue" name="Revenue" tick={{ fontSize: 12 }} label={{ value: 'Revenue', angle: -90, position: 'insideLeft' }} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ backgroundColor: '#FFF', border: '1px solid #E2E8F0', borderRadius: '8px' }}
                />
                <Scatter data={edaData.cost_revenue_scatter.data} fill="#3B82F6" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Revenue Distribution */}
        {edaData?.revenue_distribution?.data?.length > 0 && (
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6" data-testid="revenue-distribution">
            <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Revenue Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={edaData.revenue_distribution.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="range" tick={{ fontSize: 10, angle: -45 }} height={80} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFF', border: '1px solid #E2E8F0', borderRadius: '8px' }}
                />
                <Bar dataKey="count" fill="#10B981" name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Time Trends */}
        {edaData?.time_trends?.data?.length > 0 && (
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 lg:col-span-2" data-testid="time-trends">
            <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Trends Over Time</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={edaData.time_trends.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFF', border: '1px solid #E2E8F0', borderRadius: '8px' }}
                />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke={COLORS.revenue} strokeWidth={2} name="Revenue" />
                <Line type="monotone" dataKey="cost" stroke={COLORS.cost} strokeWidth={2} name="Cost" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Basic Stats */}
      {edaData?.basic_stats && (
        <div className="mt-6 bg-white rounded-lg border border-slate-200 shadow-sm p-6" data-testid="basic-stats">
          <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Dataset Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Total Rows</p>
              <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {edaData.basic_stats.total_rows.toLocaleString()}
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Total Columns</p>
              <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {edaData.basic_stats.total_columns}
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Numerical Cols</p>
              <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {Object.keys(edaData.basic_stats.numerical_summary || {}).length}
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">Missing Values</p>
              <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {Object.values(edaData.basic_stats.missing_values || {}).reduce((a, b) => a + b, 0)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EDA;
