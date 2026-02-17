import pandas as pd
import numpy as np
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

class EDAAnalyzer:
    def __init__(self, df: pd.DataFrame):
        self.df = df
    
    def get_basic_stats(self) -> Dict[str, Any]:
        """Get basic statistics about the dataset"""
        return {
            'total_rows': len(self.df),
            'total_columns': len(self.df.columns),
            'columns': self.df.columns.tolist(),
            'dtypes': self.df.dtypes.astype(str).to_dict(),
            'missing_values': self.df.isnull().sum().to_dict(),
            'numerical_summary': self.df.describe().to_dict() if len(self.df.select_dtypes(include=[np.number]).columns) > 0 else {}
        }
    
    def get_correlation_matrix(self) -> Dict[str, Any]:
        """Calculate correlation matrix for numerical columns"""
        numerical_df = self.df.select_dtypes(include=[np.number])
        if numerical_df.empty:
            return {'data': [], 'columns': []}
        
        corr_matrix = numerical_df.corr()
        
        # Convert to format suitable for heatmap
        result = []
        for i, row_name in enumerate(corr_matrix.index):
            for j, col_name in enumerate(corr_matrix.columns):
                result.append({
                    'x': col_name,
                    'y': row_name,
                    'value': float(corr_matrix.iloc[i, j])
                })
        
        return {
            'data': result,
            'columns': corr_matrix.columns.tolist()
        }
    
    def get_channel_analysis(self) -> Dict[str, Any]:
        """Analyze performance by channel"""
        if 'Channel' not in self.df.columns:
            return {'data': []}
        
        analysis = []
        for channel in self.df['Channel'].unique():
            channel_data = self.df[self.df['Channel'] == channel]
            analysis.append({
                'channel': str(channel),
                'avg_roi': float(channel_data['ROI'].mean()) if 'ROI' in channel_data.columns else 0,
                'avg_revenue': float(channel_data['Revenue'].mean()) if 'Revenue' in channel_data.columns else 0,
                'avg_cost': float(channel_data['Cost'].mean()) if 'Cost' in channel_data.columns else 0,
                'total_conversions': int(channel_data['Conversions'].sum()) if 'Conversions' in channel_data.columns else 0,
                'campaign_count': len(channel_data)
            })
        
        return {'data': sorted(analysis, key=lambda x: x['avg_roi'], reverse=True)}
    
    def get_campaign_type_analysis(self) -> Dict[str, Any]:
        """Analyze performance by campaign type"""
        if 'Campaign_Type' not in self.df.columns and 'Campaign Type' not in self.df.columns:
            return {'data': []}
        
        campaign_col = 'Campaign_Type' if 'Campaign_Type' in self.df.columns else 'Campaign Type'
        
        analysis = []
        for campaign_type in self.df[campaign_col].unique():
            campaign_data = self.df[self.df[campaign_col] == campaign_type]
            
            # Calculate conversion rate
            total_clicks = campaign_data['Clicks'].sum() if 'Clicks' in campaign_data.columns else 1
            total_conversions = campaign_data['Conversions'].sum() if 'Conversions' in campaign_data.columns else 0
            conversion_rate = (total_conversions / total_clicks * 100) if total_clicks > 0 else 0
            
            analysis.append({
                'campaign_type': str(campaign_type),
                'conversion_rate': float(conversion_rate),
                'avg_roi': float(campaign_data['ROI'].mean()) if 'ROI' in campaign_data.columns else 0,
                'total_revenue': float(campaign_data['Revenue'].sum()) if 'Revenue' in campaign_data.columns else 0
            })
        
        return {'data': sorted(analysis, key=lambda x: x['conversion_rate'], reverse=True)}
    
    def get_cost_revenue_scatter(self) -> Dict[str, Any]:
        """Get cost vs revenue data for scatter plot"""
        if 'Cost' not in self.df.columns or 'Revenue' not in self.df.columns:
            return {'data': []}
        
        data = []
        for idx, row in self.df.iterrows():
            data.append({
                'cost': float(row['Cost']),
                'revenue': float(row['Revenue']),
                'roi': float(row['ROI']) if 'ROI' in row and pd.notna(row['ROI']) else 0,
                'channel': str(row['Channel']) if 'Channel' in row else 'Unknown'
            })
        
        return {'data': data[:500]}  # Limit to 500 points for performance
    
    def get_revenue_distribution(self) -> Dict[str, Any]:
        """Get revenue distribution data"""
        if 'Revenue' not in self.df.columns:
            return {'data': []}
        
        # Create bins for histogram
        revenue_data = self.df['Revenue'].dropna()
        bins = 20
        hist, bin_edges = np.histogram(revenue_data, bins=bins)
        
        data = []
        for i in range(len(hist)):
            data.append({
                'range': f"{int(bin_edges[i])}-{int(bin_edges[i+1])}",
                'count': int(hist[i]),
                'midpoint': float((bin_edges[i] + bin_edges[i+1]) / 2)
            })
        
        return {'data': data}
    
    def get_time_trends(self) -> Dict[str, Any]:
        """Get time-based trends if date column exists"""
        date_columns = [col for col in self.df.columns if 'date' in col.lower() or 'time' in col.lower()]
        
        if not date_columns:
            return {'data': []}
        
        # Use the first date column found
        date_col = date_columns[0]
        df_copy = self.df.copy()
        
        try:
            df_copy[date_col] = pd.to_datetime(df_copy[date_col])
            df_copy = df_copy.sort_values(date_col)
            
            # Group by date and calculate metrics
            df_grouped = df_copy.groupby(pd.Grouper(key=date_col, freq='D')).agg({
                'Revenue': 'sum' if 'Revenue' in df_copy.columns else lambda x: 0,
                'Cost': 'sum' if 'Cost' in df_copy.columns else lambda x: 0,
                'Conversions': 'sum' if 'Conversions' in df_copy.columns else lambda x: 0
            }).reset_index()
            
            data = []
            for _, row in df_grouped.iterrows():
                data.append({
                    'date': row[date_col].strftime('%Y-%m-%d'),
                    'revenue': float(row['Revenue']) if 'Revenue' in row else 0,
                    'cost': float(row['Cost']) if 'Cost' in row else 0,
                    'conversions': int(row['Conversions']) if 'Conversions' in row else 0
                })
            
            return {'data': data}
        except Exception as e:
            logger.error(f"Error processing time trends: {e}")
            return {'data': []}
    
    def get_complete_eda(self) -> Dict[str, Any]:
        """Get all EDA results"""
        return {
            'basic_stats': self.get_basic_stats(),
            'correlation_matrix': self.get_correlation_matrix(),
            'channel_analysis': self.get_channel_analysis(),
            'campaign_type_analysis': self.get_campaign_type_analysis(),
            'cost_revenue_scatter': self.get_cost_revenue_scatter(),
            'revenue_distribution': self.get_revenue_distribution(),
            'time_trends': self.get_time_trends()
        }
