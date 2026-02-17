import requests
import sys
import json
from datetime import datetime

class MLAnalyticsAPITester:
    def __init__(self, base_url="https://ml-marketing-hub.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.sample_csv_path = "/app/sample_marketing_data.csv"

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {}
        
        if files is None:
            headers['Content-Type'] = 'application/json'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files)
                else:
                    response = requests.post(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"Response keys: {list(response_data.keys()) if isinstance(response_data, dict) else 'Non-dict response'}")
                    return True, response_data
                except:
                    return True, response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"Response: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root Endpoint", "GET", "", 200)

    def test_upload_dataset(self):
        """Test dataset upload"""
        try:
            with open(self.sample_csv_path, 'rb') as f:
                files = {'file': ('sample_marketing_data.csv', f, 'text/csv')}
                success, response = self.run_test(
                    "Upload Dataset",
                    "POST", 
                    "upload",
                    200,
                    files=files
                )
                
                if success and isinstance(response, dict):
                    print(f"Dataset info: {response.get('rows', 0)} rows, {response.get('columns', 0)} columns")
                    if 'sample_data' in response:
                        print(f"Sample data preview: {len(response['sample_data'])} records")
                
                return success, response
        except Exception as e:
            print(f"❌ Upload failed - Error: {str(e)}")
            return False, {}

    def test_eda(self):
        """Test exploratory data analysis"""
        success, response = self.run_test("EDA Analysis", "GET", "eda", 200)
        
        if success and isinstance(response, dict):
            expected_keys = ['correlation_matrix', 'channel_analysis', 'campaign_type_analysis', 
                           'cost_revenue_scatter', 'revenue_distribution', 'time_trends']
            found_keys = [key for key in expected_keys if key in response]
            print(f"EDA components found: {found_keys}")
        
        return success, response

    def test_train_regression(self):
        """Test regression model training"""
        data = {
            "model_type": "regression",
            "algorithm": "random_forest"
        }
        success, response = self.run_test("Train Regression Model", "POST", "train", 200, data)
        
        if success and isinstance(response, dict):
            if 'metrics' in response:
                print(f"Regression metrics: {response['metrics']}")
            if 'feature_importance' in response:
                print(f"Feature importance items: {len(response['feature_importance'])}")
        
        return success, response

    def test_train_classification(self):
        """Test classification model training"""
        data = {
            "model_type": "classification", 
            "algorithm": "random_forest"
        }
        success, response = self.run_test("Train Classification Model", "POST", "train", 200, data)
        
        if success and isinstance(response, dict):
            if 'metrics' in response:
                print(f"Classification metrics: {response['metrics']}")
        
        return success, response

    def test_train_clustering(self):
        """Test clustering model training"""
        data = {
            "model_type": "clustering",
            "algorithm": "kmeans",
            "n_clusters": 3
        }
        success, response = self.run_test("Train Clustering Model", "POST", "train", 200, data)
        
        if success and isinstance(response, dict):
            if 'metrics' in response:
                print(f"Clustering metrics: {response['metrics']}")
            if 'labels' in response:
                print(f"Cluster labels: {len(response['labels'])} data points")
        
        return success, response

    def test_predict(self):
        """Test prediction endpoint"""
        data = {
            "features": {
                "Clicks": 5000,
                "Impressions": 50000, 
                "Cost": 1000,
                "Conversions": 50,
                "Revenue": 5000
            }
        }
        success, response = self.run_test("Make Prediction", "POST", "predict", 200, data)
        
        if success and isinstance(response, dict):
            if 'prediction' in response:
                print(f"Prediction value: {response['prediction']}")
        
        return success, response

    def test_feature_importance(self):
        """Test feature importance endpoint"""
        success, response = self.run_test("Get Feature Importance", "GET", "feature-importance", 200)
        
        if success and isinstance(response, dict):
            if 'feature_importance' in response:
                print(f"Feature importance items: {len(response['feature_importance'])}")
            if 'shap_values' in response:
                print(f"SHAP values available: {len(response['shap_values']) > 0}")
        
        return success, response

    def test_insights(self):
        """Test business insights endpoint"""
        success, response = self.run_test("Get Business Insights", "GET", "insights", 200)
        
        if success and isinstance(response, dict):
            if 'insights' in response:
                insights = response['insights']
                print(f"Generated insights: {len(insights)} items")
                if insights:
                    insight_types = [insight.get('type', 'unknown') for insight in insights]
                    print(f"Insight types: {set(insight_types)}")
        
        return success, response

    def test_metrics(self):
        """Test model metrics endpoint"""
        success, response = self.run_test("Get Model Metrics", "GET", "metrics", 200)
        
        if success and isinstance(response, dict):
            if 'model_type' in response:
                print(f"Model type: {response['model_type']}")
            if 'algorithm' in response:
                print(f"Algorithm: {response['algorithm']}")
        
        return success, response

    def test_dataset_info(self):
        """Test dataset info endpoint"""
        success, response = self.run_test("Get Dataset Info", "GET", "dataset-info", 200)
        
        if success and isinstance(response, dict):
            print(f"Dataset: {response.get('rows', 0)} rows, {response.get('columns', 0)} columns")
            if 'column_names' in response:
                print(f"Columns: {response['column_names']}")
        
        return success, response

def main():
    print("🚀 Starting ML Analytics API Testing...")
    print("=" * 60)
    
    tester = MLAnalyticsAPITester()
    
    # Test sequence following the workflow
    print("\n📋 PHASE 1: Basic API & Upload")
    tester.test_root_endpoint()
    upload_success, _ = tester.test_upload_dataset()
    
    if not upload_success:
        print("\n❌ Upload failed - cannot proceed with data-dependent tests")
        print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
        return 1
    
    print("\n📋 PHASE 2: Data Analysis")
    tester.test_dataset_info()
    tester.test_eda()
    
    print("\n📋 PHASE 3: Model Training")
    regression_success, _ = tester.test_train_regression()
    
    if regression_success:
        print("\n📋 PHASE 4: Predictions & Analysis")
        tester.test_predict()
        tester.test_feature_importance()
        tester.test_metrics()
    
    print("\n📋 PHASE 5: Business Insights")
    tester.test_insights()
    
    print("\n📋 PHASE 6: Additional Model Types")
    tester.test_train_classification()
    tester.test_train_clustering()
    
    # Final results
    print("\n" + "=" * 60)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())