import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder, StandardScaler, MinMaxScaler
from sklearn.model_selection import train_test_split
import logging

logger = logging.getLogger(__name__)

class DataPreprocessor:
    def __init__(self):
        self.label_encoders = {}
        self.scaler = None
        self.feature_columns = []
        self.target_column = None
        
    def handle_missing_values(self, df):
        """Handle missing values in the dataset"""
        df_clean = df.copy()
        
        # Numerical columns - fill with median
        numerical_cols = df_clean.select_dtypes(include=[np.number]).columns
        for col in numerical_cols:
            if df_clean[col].isnull().any():
                df_clean[col].fillna(df_clean[col].median(), inplace=True)
                logger.info(f"Filled missing values in {col} with median")
        
        # Categorical columns - fill with mode
        categorical_cols = df_clean.select_dtypes(include=['object']).columns
        for col in categorical_cols:
            if df_clean[col].isnull().any():
                df_clean[col].fillna(df_clean[col].mode()[0] if len(df_clean[col].mode()) > 0 else 'Unknown', inplace=True)
                logger.info(f"Filled missing values in {col} with mode")
        
        return df_clean
    
    def engineer_features(self, df):
        """Create new features from existing ones"""
        df_eng = df.copy()
        
        # CTR = Clicks / Impressions
        if 'Clicks' in df_eng.columns and 'Impressions' in df_eng.columns:
            df_eng['CTR'] = df_eng['Clicks'] / (df_eng['Impressions'] + 1)  # +1 to avoid division by zero
            df_eng['CTR'] = df_eng['CTR'].fillna(0)
        
        # Conversion_Rate = Conversions / Clicks
        if 'Conversions' in df_eng.columns and 'Clicks' in df_eng.columns:
            df_eng['Conversion_Rate'] = df_eng['Conversions'] / (df_eng['Clicks'] + 1)
            df_eng['Conversion_Rate'] = df_eng['Conversion_Rate'].fillna(0)
        
        # CPA = Cost / Conversions
        if 'Cost' in df_eng.columns and 'Conversions' in df_eng.columns:
            df_eng['CPA'] = df_eng['Cost'] / (df_eng['Conversions'] + 1)
            df_eng['CPA'] = df_eng['CPA'].fillna(0)
        
        # ROI calculation if not present
        if 'ROI' not in df_eng.columns and 'Revenue' in df_eng.columns and 'Cost' in df_eng.columns:
            df_eng['ROI'] = (df_eng['Revenue'] - df_eng['Cost']) / (df_eng['Cost'] + 1)
            df_eng['ROI'] = df_eng['ROI'].fillna(0)
        
        return df_eng
    
    def encode_categorical(self, df, fit=True):
        """Encode categorical variables"""
        df_encoded = df.copy()
        categorical_cols = df_encoded.select_dtypes(include=['object']).columns
        
        for col in categorical_cols:
            if fit:
                self.label_encoders[col] = LabelEncoder()
                df_encoded[col] = self.label_encoders[col].fit_transform(df_encoded[col].astype(str))
            else:
                if col in self.label_encoders:
                    # Handle unseen labels
                    le = self.label_encoders[col]
                    df_encoded[col] = df_encoded[col].apply(
                        lambda x: le.transform([str(x)])[0] if str(x) in le.classes_ else -1
                    )
        
        return df_encoded
    
    def scale_features(self, X, scaler_type='standard', fit=True):
        """Scale numerical features"""
        if fit:
            if scaler_type == 'standard':
                self.scaler = StandardScaler()
            else:
                self.scaler = MinMaxScaler()
            X_scaled = self.scaler.fit_transform(X)
        else:
            X_scaled = self.scaler.transform(X)
        
        return pd.DataFrame(X_scaled, columns=X.columns, index=X.index)
    
    def prepare_data(self, df, target_col, test_size=0.2, scale=True, scaler_type='standard'):
        """Complete data preparation pipeline"""
        # Handle missing values
        df_clean = self.handle_missing_values(df)
        
        # Engineer features
        df_eng = self.engineer_features(df_clean)
        
        # Encode categorical variables
        df_encoded = self.encode_categorical(df_eng, fit=True)
        
        # Separate features and target
        if target_col not in df_encoded.columns:
            raise ValueError(f"Target column '{target_col}' not found in dataset")
        
        X = df_encoded.drop(columns=[target_col])
        y = df_encoded[target_col]
        
        self.feature_columns = X.columns.tolist()
        self.target_column = target_col
        
        # Scale features
        if scale:
            X = self.scale_features(X, scaler_type=scaler_type, fit=True)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42
        )
        
        return X_train, X_test, y_train, y_test, df_eng
    
    def transform_new_data(self, df, scale=True):
        """Transform new data using fitted preprocessors"""
        df_clean = self.handle_missing_values(df)
        df_eng = self.engineer_features(df_clean)
        df_encoded = self.encode_categorical(df_eng, fit=False)
        
        # Ensure all feature columns are present
        for col in self.feature_columns:
            if col not in df_encoded.columns:
                df_encoded[col] = 0
        
        X = df_encoded[self.feature_columns]
        
        if scale and self.scaler is not None:
            X = self.scale_features(X, fit=False)
        
        return X
