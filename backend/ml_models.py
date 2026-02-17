import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression, Ridge, Lasso, LogisticRegression
from sklearn.tree import DecisionTreeRegressor, DecisionTreeClassifier
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier, GradientBoostingRegressor, GradientBoostingClassifier
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.cluster import KMeans, AgglomerativeClustering, DBSCAN
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix, silhouette_score
from sklearn.model_selection import GridSearchCV, RandomizedSearchCV, cross_val_score
import xgboost as xgb
import lightgbm as lgb
import shap
import logging
from typing import Dict, Any, Tuple

logger = logging.getLogger(__name__)

class MLModelTrainer:
    def __init__(self):
        self.model = None
        self.model_type = None
        self.algorithm = None
        self.feature_names = []
        self.metrics = {}
        self.feature_importance = None
        
    def get_regression_model(self, algorithm_name: str):
        """Get regression model by name"""
        models = {
            'linear_regression': LinearRegression(),
            'ridge': Ridge(alpha=1.0),
            'lasso': Lasso(alpha=1.0),
            'decision_tree': DecisionTreeRegressor(random_state=42, max_depth=10),
            'random_forest': RandomForestRegressor(n_estimators=100, random_state=42, max_depth=10),
            'gradient_boosting': GradientBoostingRegressor(n_estimators=100, random_state=42, max_depth=5),
            'xgboost': xgb.XGBRegressor(n_estimators=100, random_state=42, max_depth=5),
            'lightgbm': lgb.LGBMRegressor(n_estimators=100, random_state=42, max_depth=5, verbose=-1)
        }
        return models.get(algorithm_name.lower())
    
    def get_classification_model(self, algorithm_name: str):
        """Get classification model by name"""
        models = {
            'logistic_regression': LogisticRegression(random_state=42, max_iter=1000),
            'decision_tree': DecisionTreeClassifier(random_state=42, max_depth=10),
            'random_forest': RandomForestClassifier(n_estimators=100, random_state=42, max_depth=10),
            'svm': SVC(random_state=42, probability=True),
            'knn': KNeighborsClassifier(n_neighbors=5),
            'naive_bayes': GaussianNB(),
            'xgboost': xgb.XGBClassifier(n_estimators=100, random_state=42, max_depth=5)
        }
        return models.get(algorithm_name.lower())
    
    def get_clustering_model(self, algorithm_name: str, n_clusters: int = 3):
        """Get clustering model by name"""
        models = {
            'kmeans': KMeans(n_clusters=n_clusters, random_state=42),
            'hierarchical': AgglomerativeClustering(n_clusters=n_clusters),
            'dbscan': DBSCAN(eps=0.5, min_samples=5)
        }
        return models.get(algorithm_name.lower())
    
    def train_regression(self, X_train, X_test, y_train, y_test, algorithm: str) -> Dict[str, Any]:
        """Train regression model and evaluate"""
        self.model_type = 'regression'
        self.algorithm = algorithm
        self.feature_names = X_train.columns.tolist() if hasattr(X_train, 'columns') else []
        
        # Get model
        self.model = self.get_regression_model(algorithm)
        if self.model is None:
            raise ValueError(f"Unknown algorithm: {algorithm}")
        
        # Train model
        logger.info(f"Training {algorithm} regression model...")
        self.model.fit(X_train, y_train)
        
        # Make predictions
        y_pred_train = self.model.predict(X_train)
        y_pred_test = self.model.predict(X_test)
        
        # Calculate metrics
        self.metrics = {
            'train_mae': float(mean_absolute_error(y_train, y_pred_train)),
            'test_mae': float(mean_absolute_error(y_test, y_pred_test)),
            'train_mse': float(mean_squared_error(y_train, y_pred_train)),
            'test_mse': float(mean_squared_error(y_test, y_pred_test)),
            'train_rmse': float(np.sqrt(mean_squared_error(y_train, y_pred_train))),
            'test_rmse': float(np.sqrt(mean_squared_error(y_test, y_pred_test))),
            'train_r2': float(r2_score(y_train, y_pred_train)),
            'test_r2': float(r2_score(y_test, y_pred_test))
        }
        
        # Feature importance
        self.extract_feature_importance()
        
        return self.metrics
    
    def train_classification(self, X_train, X_test, y_train, y_test, algorithm: str) -> Dict[str, Any]:
        """Train classification model and evaluate"""
        self.model_type = 'classification'
        self.algorithm = algorithm
        self.feature_names = X_train.columns.tolist() if hasattr(X_train, 'columns') else []
        
        # Get model
        self.model = self.get_classification_model(algorithm)
        if self.model is None:
            raise ValueError(f"Unknown algorithm: {algorithm}")
        
        # Train model
        logger.info(f"Training {algorithm} classification model...")
        self.model.fit(X_train, y_train)
        
        # Make predictions
        y_pred_train = self.model.predict(X_train)
        y_pred_test = self.model.predict(X_test)
        
        # Calculate metrics
        self.metrics = {
            'train_accuracy': float(accuracy_score(y_train, y_pred_train)),
            'test_accuracy': float(accuracy_score(y_test, y_pred_test)),
            'train_precision': float(precision_score(y_train, y_pred_train, average='weighted', zero_division=0)),
            'test_precision': float(precision_score(y_test, y_pred_test, average='weighted', zero_division=0)),
            'train_recall': float(recall_score(y_train, y_pred_train, average='weighted', zero_division=0)),
            'test_recall': float(recall_score(y_test, y_pred_test, average='weighted', zero_division=0)),
            'train_f1': float(f1_score(y_train, y_pred_train, average='weighted', zero_division=0)),
            'test_f1': float(f1_score(y_test, y_pred_test, average='weighted', zero_division=0))
        }
        
        # ROC-AUC for binary classification
        if len(np.unique(y_train)) == 2:
            try:
                if hasattr(self.model, 'predict_proba'):
                    y_pred_proba_test = self.model.predict_proba(X_test)[:, 1]
                    self.metrics['test_roc_auc'] = float(roc_auc_score(y_test, y_pred_proba_test))
            except Exception as e:
                logger.warning(f"Could not calculate ROC-AUC: {e}")
        
        # Confusion matrix
        cm = confusion_matrix(y_test, y_pred_test)
        self.metrics['confusion_matrix'] = cm.tolist()
        
        # Feature importance
        self.extract_feature_importance()
        
        return self.metrics
    
    def train_clustering(self, X, algorithm: str, n_clusters: int = 3) -> Dict[str, Any]:
        """Train clustering model and evaluate"""
        self.model_type = 'clustering'
        self.algorithm = algorithm
        self.feature_names = X.columns.tolist() if hasattr(X, 'columns') else []
        
        # Get model
        self.model = self.get_clustering_model(algorithm, n_clusters)
        if self.model is None:
            raise ValueError(f"Unknown algorithm: {algorithm}")
        
        # Train model
        logger.info(f"Training {algorithm} clustering model...")
        labels = self.model.fit_predict(X)
        
        # Calculate metrics
        try:
            silhouette = silhouette_score(X, labels)
            self.metrics = {
                'silhouette_score': float(silhouette),
                'n_clusters': int(len(np.unique(labels))),
                'cluster_sizes': {int(label): int(count) for label, count in zip(*np.unique(labels, return_counts=True))}
            }
        except Exception as e:
            logger.error(f"Error calculating clustering metrics: {e}")
            self.metrics = {
                'n_clusters': int(len(np.unique(labels))),
                'cluster_sizes': {int(label): int(count) for label, count in zip(*np.unique(labels, return_counts=True))}
            }
        
        return self.metrics, labels
    
    def extract_feature_importance(self):
        """Extract feature importance from trained model"""
        if not self.feature_names:
            return
        
        try:
            if hasattr(self.model, 'feature_importances_'):
                # Tree-based models
                importances = self.model.feature_importances_
                self.feature_importance = [
                    {'feature': name, 'importance': float(imp)}
                    for name, imp in zip(self.feature_names, importances)
                ]
                self.feature_importance = sorted(self.feature_importance, key=lambda x: x['importance'], reverse=True)
            elif hasattr(self.model, 'coef_'):
                # Linear models
                coef = self.model.coef_
                if len(coef.shape) == 1:
                    importances = np.abs(coef)
                else:
                    importances = np.abs(coef).mean(axis=0)
                self.feature_importance = [
                    {'feature': name, 'importance': float(imp)}
                    for name, imp in zip(self.feature_names, importances)
                ]
                self.feature_importance = sorted(self.feature_importance, key=lambda x: x['importance'], reverse=True)
        except Exception as e:
            logger.error(f"Error extracting feature importance: {e}")
            self.feature_importance = []
    
    def get_shap_values(self, X_sample):
        """Calculate SHAP values for model explainability"""
        try:
            # Use a sample of data for SHAP (max 100 rows for performance)
            X_sample = X_sample.iloc[:100] if len(X_sample) > 100 else X_sample
            
            # Create explainer based on model type
            if self.algorithm in ['random_forest', 'xgboost', 'lightgbm', 'gradient_boosting']:
                explainer = shap.TreeExplainer(self.model)
            else:
                explainer = shap.Explainer(self.model.predict, X_sample)
            
            shap_values = explainer(X_sample)
            
            # Get mean absolute SHAP values
            if len(shap_values.values.shape) == 3:
                mean_shap = np.abs(shap_values.values).mean(axis=(0, 2))
            else:
                mean_shap = np.abs(shap_values.values).mean(axis=0)
            
            shap_importance = [
                {'feature': name, 'shap_value': float(val)}
                for name, val in zip(self.feature_names, mean_shap)
            ]
            return sorted(shap_importance, key=lambda x: x['shap_value'], reverse=True)
        except Exception as e:
            logger.error(f"Error calculating SHAP values: {e}")
            return []
    
    def hyperparameter_tuning(self, X_train, y_train, param_grid, search_type='grid', cv=3):
        """Perform hyperparameter tuning"""
        if search_type == 'grid':
            search = GridSearchCV(self.model, param_grid, cv=cv, scoring='r2' if self.model_type == 'regression' else 'accuracy')
        else:
            search = RandomizedSearchCV(self.model, param_grid, cv=cv, n_iter=10, random_state=42)
        
        search.fit(X_train, y_train)
        self.model = search.best_estimator_
        
        return {
            'best_params': search.best_params_,
            'best_score': float(search.best_score_)
        }
    
    def predict(self, X):
        """Make predictions with trained model"""
        if self.model is None:
            raise ValueError("Model not trained yet")
        
        return self.model.predict(X)
