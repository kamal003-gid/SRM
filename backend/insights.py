import pandas as pd
import numpy as np
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)

class BusinessInsightsEngine:
    def __init__(self, df: pd.DataFrame):
        self.df = df
        self.insights = []
        
    def analyze_channel_performance(self) -> List[Dict[str, Any]]:
        """Generate insights about channel performance"""
        insights = []
        
        if 'Channel' not in self.df.columns or 'ROI' not in self.df.columns:
            return insights
        
        # Calculate average ROI by channel
        channel_roi = self.df.groupby('Channel')['ROI'].mean().sort_values(ascending=False)
        overall_avg_roi = self.df['ROI'].mean()
        
        # Best performing channel
        if len(channel_roi) > 0:
            best_channel = channel_roi.index[0]
            best_roi = channel_roi.iloc[0]
            insights.append({
                'type': 'success',
                'category': 'Channel Performance',
                'title': f'{best_channel} is your top performing channel',
                'description': f'With an average ROI of {best_roi:.2f}, {best_channel} outperforms other channels by {((best_roi / overall_avg_roi - 1) * 100):.1f}%.',
                'recommendation': f'Consider allocating more budget to {best_channel} campaigns.',
                'priority': 'high'
            })
        
        # Worst performing channel
        if len(channel_roi) > 1:
            worst_channel = channel_roi.index[-1]
            worst_roi = channel_roi.iloc[-1]
            if worst_roi < overall_avg_roi * 0.7:  # 30% below average
                insights.append({
                    'type': 'warning',
                    'category': 'Channel Performance',
                    'title': f'{worst_channel} underperforming',
                    'description': f'{worst_channel} has an ROI of {worst_roi:.2f}, which is {((1 - worst_roi / overall_avg_roi) * 100):.1f}% below average.',
                    'recommendation': f'Review {worst_channel} campaign strategy or reallocate budget to better performing channels.',
                    'priority': 'medium'
                })
        
        return insights
    
    def analyze_cost_efficiency(self) -> List[Dict[str, Any]]:
        """Generate insights about cost efficiency"""
        insights = []
        
        if 'Cost' not in self.df.columns or 'Conversions' not in self.df.columns:
            return insights
        
        # Calculate CPA
        self.df['CPA_calc'] = self.df['Cost'] / (self.df['Conversions'] + 1)
        avg_cpa = self.df['CPA_calc'].median()
        
        # High CPA campaigns
        high_cpa_threshold = avg_cpa * 1.5
        high_cpa_campaigns = self.df[self.df['CPA_calc'] > high_cpa_threshold]
        
        if len(high_cpa_campaigns) > 0:
            pct_high_cpa = (len(high_cpa_campaigns) / len(self.df)) * 100
            insights.append({
                'type': 'error',
                'category': 'Cost Efficiency',
                'title': f'{pct_high_cpa:.1f}% of campaigns have high CPA',
                'description': f'{len(high_cpa_campaigns)} campaigns have CPA above ${high_cpa_threshold:.2f}, significantly higher than the median of ${avg_cpa:.2f}.',
                'recommendation': 'Optimize targeting, ad creative, or pause underperforming campaigns to reduce cost per acquisition.',
                'priority': 'high'
            })
        
        # Low conversion rate
        if 'Clicks' in self.df.columns:
            self.df['Conv_Rate_calc'] = (self.df['Conversions'] / self.df['Clicks']) * 100
            avg_conv_rate = self.df['Conv_Rate_calc'].mean()
            
            low_conv_campaigns = self.df[self.df['Conv_Rate_calc'] < avg_conv_rate * 0.5]
            if len(low_conv_campaigns) > 0:
                insights.append({
                    'type': 'warning',
                    'category': 'Conversion Optimization',
                    'title': 'Low conversion rates detected',
                    'description': f'{len(low_conv_campaigns)} campaigns have conversion rates below {avg_conv_rate * 0.5:.2f}%.',
                    'recommendation': 'Review landing pages, call-to-action, and audience targeting for low-converting campaigns.',
                    'priority': 'medium'
                })
        
        return insights
    
    def analyze_budget_allocation(self) -> List[Dict[str, Any]]:
        """Generate insights about budget allocation"""
        insights = []
        
        if 'Cost' not in self.df.columns or 'Revenue' not in self.df.columns:
            return insights
        
        total_cost = self.df['Cost'].sum()
        total_revenue = self.df['Revenue'].sum()
        overall_roi = ((total_revenue - total_cost) / total_cost) * 100 if total_cost > 0 else 0
        
        insights.append({
            'type': 'info',
            'category': 'Budget Overview',
            'title': 'Overall Campaign Performance',
            'description': f'Total spend: ${total_cost:,.2f} | Total revenue: ${total_revenue:,.2f} | Overall ROI: {overall_roi:.1f}%',
            'recommendation': 'Monitor ROI trends and adjust budget allocation based on channel and campaign performance.',
            'priority': 'low'
        })
        
        # Identify high-performing campaigns for budget increase
        if 'Channel' in self.df.columns:
            high_roi_threshold = self.df['ROI'].quantile(0.75)
            high_roi_campaigns = self.df[self.df['ROI'] > high_roi_threshold]
            
            if len(high_roi_campaigns) > 0:
                avg_high_roi = high_roi_campaigns['ROI'].mean()
                top_channels = high_roi_campaigns['Channel'].value_counts().head(3).to_dict()
                
                channel_list = ', '.join([f"{k} ({v} campaigns)" for k, v in list(top_channels.items())[:3]])
                insights.append({
                    'type': 'success',
                    'category': 'Budget Allocation',
                    'title': 'Opportunity to scale high-performing campaigns',
                    'description': f'{len(high_roi_campaigns)} campaigns are generating ROI above {high_roi_threshold:.2f}.',
                    'recommendation': f'Consider increasing budget for top channels: {channel_list}',
                    'priority': 'high'
                })
        
        return insights
    
    def analyze_customer_segments(self) -> List[Dict[str, Any]]:
        """Generate insights about customer segments"""
        insights = []
        
        if 'Customer_Segment' not in self.df.columns and 'Customer Segment' not in self.df.columns:
            return insights
        
        segment_col = 'Customer_Segment' if 'Customer_Segment' in self.df.columns else 'Customer Segment'
        
        # Analyze segment performance
        segment_metrics = self.df.groupby(segment_col).agg({
            'Revenue': 'sum',
            'Conversions': 'sum',
            'Cost': 'sum'
        })
        
        segment_metrics['ROI'] = ((segment_metrics['Revenue'] - segment_metrics['Cost']) / segment_metrics['Cost']) * 100
        segment_metrics = segment_metrics.sort_values('ROI', ascending=False)
        
        if len(segment_metrics) > 0:
            top_segment = segment_metrics.index[0]
            top_segment_roi = segment_metrics.loc[top_segment, 'ROI']
            
            insights.append({
                'type': 'success',
                'category': 'Customer Segments',
                'title': f'{top_segment} segment shows highest ROI',
                'description': f'The {top_segment} segment generates {top_segment_roi:.1f}% ROI with {int(segment_metrics.loc[top_segment, "Conversions"])} conversions.',
                'recommendation': f'Focus acquisition efforts on {top_segment} segment and create targeted campaigns.',
                'priority': 'medium'
            })
        
        return insights
    
    def analyze_campaign_duration(self) -> List[Dict[str, Any]]:
        """Generate insights about campaign duration"""
        insights = []
        
        if 'Duration' not in self.df.columns or 'ROI' not in self.df.columns:
            return insights
        
        # Analyze ROI by duration
        duration_roi = self.df.groupby('Duration')['ROI'].mean().sort_values(ascending=False)
        
        if len(duration_roi) > 0:
            optimal_duration = duration_roi.index[0]
            optimal_roi = duration_roi.iloc[0]
            
            insights.append({
                'type': 'info',
                'category': 'Campaign Duration',
                'title': f'{optimal_duration} days is the optimal campaign duration',
                'description': f'Campaigns running for {optimal_duration} days achieve an average ROI of {optimal_roi:.2f}.',
                'recommendation': f'Consider standardizing campaign duration to {optimal_duration} days for better performance.',
                'priority': 'low'
            })
        
        return insights
    
    def generate_all_insights(self) -> List[Dict[str, Any]]:
        """Generate all business insights"""
        all_insights = []
        
        all_insights.extend(self.analyze_channel_performance())
        all_insights.extend(self.analyze_cost_efficiency())
        all_insights.extend(self.analyze_budget_allocation())
        all_insights.extend(self.analyze_customer_segments())
        all_insights.extend(self.analyze_campaign_duration())
        
        # Sort by priority
        priority_order = {'high': 0, 'medium': 1, 'low': 2}
        all_insights.sort(key=lambda x: priority_order.get(x.get('priority', 'low'), 2))
        
        return all_insights
