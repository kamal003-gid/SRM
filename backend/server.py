from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import pandas as pd
import io
import json

# Import custom modules
from preprocessing import DataPreprocessor
from eda import EDAAnalyzer
from ml_models import MLModelTrainer
from insights import BusinessInsightsEngine

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Global variables to store data and models
current_dataset = None
current_preprocessor = None
current_trainer = None
X_train_global = None
X_test_global = None
y_train_global = None
y_test_global = None
df_engineered = None

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Define Models
class TrainRequest(BaseModel):
    model_type: str  # regression, classification, clustering
    algorithm: str
    target_column: Optional[str] = None
    n_clusters: Optional[int] = 3

class PredictRequest(BaseModel):
    features: Dict[str, Any]

# Routes
@api_router.get("/")
async def root():
    return {"message": "Marketing Campaign Analytics API"}

@api_router.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):
    """Upload and store dataset"""
    global current_dataset
    
    try:
        # Read file
        contents = await file.read()
        
        # Try to read as CSV
        try:
            df = pd.read_csv(io.BytesIO(contents))
        except:
            # Try Excel
            df = pd.read_excel(io.BytesIO(contents))
        
        # Store dataset
        current_dataset = df
        
        # Store in MongoDB
        dataset_dict = {
            'id': str(uuid.uuid4()),
            'filename': file.filename,
            'upload_time': datetime.now(timezone.utc).isoformat(),
            'rows': len(df),
            'columns': len(df.columns),
            'column_names': df.columns.tolist()
        }
        
        await db.datasets.insert_one(dataset_dict)
        
        logger.info(f"Dataset uploaded: {file.filename} with {len(df)} rows and {len(df.columns)} columns")
        
        return {
            'message': 'Dataset uploaded successfully',
            'rows': len(df),
            'columns': len(df.columns),
            'column_names': df.columns.tolist(),
            'sample_data': df.head(5).to_dict('records')
        }
    
    except Exception as e:
        logger.error(f"Error uploading dataset: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@api_router.get("/eda")
async def get_eda():
    """Get exploratory data analysis results"""
    global current_dataset
    
    if current_dataset is None:
        raise HTTPException(status_code=400, detail="No dataset uploaded")
    
    try:
        analyzer = EDAAnalyzer(current_dataset)
        eda_results = analyzer.get_complete_eda()
        
        return eda_results
    
    except Exception as e:
        logger.error(f"Error in EDA: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/train")
async def train_model(request: TrainRequest):
    """Train ML model"""
    global current_dataset, current_preprocessor, current_trainer
    global X_train_global, X_test_global, y_train_global, y_test_global, df_engineered
    
    if current_dataset is None:
        raise HTTPException(status_code=400, detail="No dataset uploaded")
    
    try:
        current_preprocessor = DataPreprocessor()
        current_trainer = MLModelTrainer()
        
        if request.model_type in ['regression', 'classification']:
            if not request.target_column:
                # Default target columns
                if request.model_type == 'regression':
                    target_col = 'ROI' if 'ROI' in current_dataset.columns else 'Revenue'
                else:
                    # Create binary target for classification
                    if 'ROI' in current_dataset.columns:
                        current_dataset['High_Performance'] = (current_dataset['ROI'] > current_dataset['ROI'].median()).astype(int)
                        target_col = 'High_Performance'
                    else:
                        raise HTTPException(status_code=400, detail="Please specify target_column for classification")
            else:
                target_col = request.target_column
            
            # Prepare data
            X_train_global, X_test_global, y_train_global, y_test_global, df_engineered = current_preprocessor.prepare_data(
                current_dataset, 
                target_col,
                test_size=0.2,
                scale=True
            )
            
            # Train model
            if request.model_type == 'regression':
                metrics = current_trainer.train_regression(
                    X_train_global, X_test_global, y_train_global, y_test_global, request.algorithm
                )
            else:
                metrics = current_trainer.train_classification(
                    X_train_global, X_test_global, y_train_global, y_test_global, request.algorithm
                )
            
            return {
                'message': f'{request.model_type} model trained successfully',
                'algorithm': request.algorithm,
                'metrics': metrics,
                'feature_importance': current_trainer.feature_importance[:10] if current_trainer.feature_importance else []
            }
        
        elif request.model_type == 'clustering':
            # Prepare data without target
            df_clean = current_preprocessor.handle_missing_values(current_dataset)
            df_eng = current_preprocessor.engineer_features(df_clean)
            df_encoded = current_preprocessor.encode_categorical(df_eng, fit=True)
            
            # Select only numerical features for clustering
            X = df_encoded.select_dtypes(include=[float, int])
            X = current_preprocessor.scale_features(X, fit=True)
            
            # Train clustering model
            metrics, labels = current_trainer.train_clustering(X, request.algorithm, request.n_clusters)
            
            return {
                'message': f'Clustering model trained successfully',
                'algorithm': request.algorithm,
                'metrics': metrics,
                'labels': labels.tolist()
            }
        
        else:
            raise HTTPException(status_code=400, detail="Invalid model_type. Choose: regression, classification, or clustering")
    
    except Exception as e:
        logger.error(f"Error training model: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/predict")
async def predict(request: PredictRequest):
    """Make prediction with trained model"""
    global current_trainer, current_preprocessor
    
    if current_trainer is None or current_trainer.model is None:
        raise HTTPException(status_code=400, detail="No model trained yet")
    
    try:
        # Convert features to DataFrame
        df_input = pd.DataFrame([request.features])
        
        # Preprocess
        X_processed = current_preprocessor.transform_new_data(df_input, scale=True)
        
        # Predict
        prediction = current_trainer.predict(X_processed)
        
        return {
            'prediction': float(prediction[0]) if len(prediction) > 0 else None
        }
    
    except Exception as e:
        logger.error(f"Error making prediction: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/feature-importance")
async def get_feature_importance():
    """Get feature importance from trained model"""
    global current_trainer, X_test_global
    
    if current_trainer is None or current_trainer.model is None:
        raise HTTPException(status_code=400, detail="No model trained yet")
    
    try:
        feature_importance = current_trainer.feature_importance if current_trainer.feature_importance else []
        
        # Try to get SHAP values if available
        shap_values = []
        if X_test_global is not None and len(X_test_global) > 0:
            try:
                shap_values = current_trainer.get_shap_values(X_test_global)
            except Exception as e:
                logger.warning(f"Could not calculate SHAP values: {e}")
        
        return {
            'feature_importance': feature_importance,
            'shap_values': shap_values
        }
    
    except Exception as e:
        logger.error(f"Error getting feature importance: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/insights")
async def get_insights():
    """Get business insights"""
    global df_engineered
    
    if df_engineered is None:
        if current_dataset is None:
            raise HTTPException(status_code=400, detail="No dataset uploaded")
        df_to_analyze = current_dataset
    else:
        df_to_analyze = df_engineered
    
    try:
        insights_engine = BusinessInsightsEngine(df_to_analyze)
        insights = insights_engine.generate_all_insights()
        
        return {'insights': insights}
    
    except Exception as e:
        logger.error(f"Error generating insights: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/metrics")
async def get_metrics():
    """Get model metrics"""
    global current_trainer
    
    if current_trainer is None or current_trainer.model is None:
        raise HTTPException(status_code=400, detail="No model trained yet")
    
    return {
        'model_type': current_trainer.model_type,
        'algorithm': current_trainer.algorithm,
        'metrics': current_trainer.metrics
    }

@api_router.get("/dataset-info")
async def get_dataset_info():
    """Get current dataset information"""
    global current_dataset
    
    if current_dataset is None:
        raise HTTPException(status_code=400, detail="No dataset uploaded")
    
    return {
        'rows': len(current_dataset),
        'columns': len(current_dataset.columns),
        'column_names': current_dataset.columns.tolist(),
        'dtypes': current_dataset.dtypes.astype(str).to_dict(),
        'missing_values': current_dataset.isnull().sum().to_dict()
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
