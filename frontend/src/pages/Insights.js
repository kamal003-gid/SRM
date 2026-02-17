import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Lightbulb, AlertCircle, TrendingUp, AlertTriangle, Info, CheckCircle } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Insights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      const response = await axios.get(`${API}/insights`);
      setInsights(response.data.insights || []);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load insights');
    } finally {
      setLoading(false);
    }
  };

  const getInsightIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="text-green-600" size={24} />;
      case 'warning':
        return <AlertTriangle className="text-orange-600" size={24} />;
      case 'error':
        return <AlertCircle className="text-red-600" size={24} />;
      default:
        return <Info className="text-blue-600" size={24} />;
    }
  };

  const getInsightColor = (type) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'warning':
        return 'bg-orange-50 border-orange-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  const getPriorityBadge = (priority) => {
    const colors = {
      high: 'bg-red-100 text-red-700',
      medium: 'bg-orange-100 text-orange-700',
      low: 'bg-slate-100 text-slate-700',
    };

    return (
      <span className={`px-2 py-1 text-xs font-medium uppercase rounded-full ${colors[priority] || colors.low}`}>
        {priority} Priority
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Generating insights...</p>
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
            <p className="font-medium text-red-900">Error Loading Insights</p>
            <p className="text-sm text-red-700 mt-1">{error}</p>
            <a href="/upload" className="inline-block mt-4 text-sm text-red-600 hover:text-red-800 font-medium">
              Upload a dataset first →
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8" data-testid="insights-page">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Business Insights</h1>
        <p className="text-base text-slate-600">AI-powered recommendations to optimize your marketing campaigns</p>
      </div>

      {insights.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center">
          <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lightbulb className="text-indigo-600" size={32} />
          </div>
          <h3 className="text-2xl font-semibold text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>No Insights Available</h3>
          <p className="text-slate-600 mb-6">Upload a dataset to generate business insights</p>
          <a
            href="/upload"
            className="inline-block bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm rounded-md px-6 py-3 font-medium transition-all"
          >
            Upload Dataset
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Key Findings</h3>
              <span className="text-sm text-slate-500">{insights.length} insights generated</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-red-50 rounded-lg">
                <p className="text-xs font-medium uppercase tracking-wider text-red-600 mb-1">High Priority</p>
                <p className="text-3xl font-bold text-red-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {insights.filter(i => i.priority === 'high').length}
                </p>
              </div>
              <div className="p-4 bg-orange-50 rounded-lg">
                <p className="text-xs font-medium uppercase tracking-wider text-orange-600 mb-1">Medium Priority</p>
                <p className="text-3xl font-bold text-orange-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {insights.filter(i => i.priority === 'medium').length}
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-600 mb-1">Low Priority</p>
                <p className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {insights.filter(i => i.priority === 'low').length}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {insights.map((insight, index) => (
              <div
                key={index}
                className={`border rounded-lg p-6 ${getInsightColor(insight.type)}`}
                data-testid={`insight-card-${index}`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    {getInsightIcon(insight.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">
                          {insight.category}
                        </p>
                        <h4 className="text-lg font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                          {insight.title}
                        </h4>
                      </div>
                      {getPriorityBadge(insight.priority)}
                    </div>
                    <p className="text-sm text-slate-700 mb-3">
                      {insight.description}
                    </p>
                    <div className="bg-white bg-opacity-60 rounded-md p-3 border border-slate-200">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">
                        Recommendation
                      </p>
                      <p className="text-sm font-medium text-slate-900">
                        {insight.recommendation}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <TrendingUp className="text-indigo-600 flex-shrink-0" size={24} />
              <div>
                <h4 className="font-semibold text-indigo-900 mb-2">Next Steps</h4>
                <p className="text-sm text-indigo-700 mb-3">
                  Based on these insights, consider taking the following actions to improve your campaign performance:
                </p>
                <ul className="space-y-1 text-sm text-indigo-700">
                  <li>• Address high-priority issues first for maximum impact</li>
                  <li>• Review and optimize underperforming channels</li>
                  <li>• Scale budget for top-performing campaigns</li>
                  <li>• Test new strategies based on recommendations</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Insights;
