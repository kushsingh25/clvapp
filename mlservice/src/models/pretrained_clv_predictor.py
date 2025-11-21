# mlservice/src/models/pretrained_clv_predictor.py
import pandas as pd
import numpy as np
from lifetimes import BetaGeoFitter, GammaGammaFitter
from datetime import datetime
import pickle
import os
import sys

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.data_processor import prepare_purchase_data, create_lifetimes_dataframe
from models.rfm_calculator import RFMCalculator

class PretrainedCLVPredictor:
    """
    CLV Predictor using pre-trained models on Online Retail dataset
    This provides more stable predictions for new businesses
    """
    
    def __init__(self, prediction_period_months=None, use_pretrained=True):
        if prediction_period_months is None:
            prediction_period_months = int(os.getenv('PREDICTION_PERIOD_MONTHS', 3))
        
        self.prediction_period_months = prediction_period_months
        self.use_pretrained = use_pretrained and os.getenv('USE_PRETRAINED_MODEL', 'true').lower() == 'true'
        self.rfm_calculator = RFMCalculator()
        
        # Initialize or load models
        self.bgf_model = None
        self.ggf_model = None
        self.model_stats = None
        
        if self.use_pretrained:
            self._load_pretrained_models()
    
    def _load_pretrained_models(self):
        """Load pre-trained models from disk"""
        current_dir = os.path.dirname(os.path.abspath(__file__))
        mlservice_dir = os.path.dirname(os.path.dirname(current_dir))
        model_dir = os.path.join(mlservice_dir, 'pretrained_models')
        
        bgf_path = os.path.join(model_dir, 'bgf_model.pkl')
        ggf_path = os.path.join(model_dir, 'ggf_model.pkl')
        stats_path = os.path.join(model_dir, 'model_stats.pkl')
        
        try:
            if os.path.exists(bgf_path) and os.path.exists(ggf_path):
                with open(bgf_path, 'rb') as f:
                    self.bgf_model = pickle.load(f)
                with open(ggf_path, 'rb') as f:
                    self.ggf_model = pickle.load(f)
                if os.path.exists(stats_path):
                    with open(stats_path, 'rb') as f:
                        self.model_stats = pickle.load(f)
                print("✓ Loaded pre-trained models successfully")
            else:
                print(f"⚠ Pre-trained models not found at {model_dir}")
                self.use_pretrained = False
        except Exception as e:
            print(f"⚠ Error loading pre-trained models: {e}")
            self.use_pretrained = False
    
    def predict_clv(self, customer_id, purchases):
        """
        Predict CLV for a single customer using pre-trained or adaptive models
        """
        min_purchases = int(os.getenv('MIN_PURCHASES_FOR_PREDICTION', 1))
        
        if not purchases or len(purchases) < min_purchases:
            return self._insufficient_data_result(customer_id, len(purchases) if purchases else 0)
        
        # Prepare data
        purchases_df = prepare_purchase_data(purchases)
        
        if purchases_df.empty or len(purchases_df) < min_purchases:
            return self._insufficient_data_result(customer_id, len(purchases_df))
        
        # Calculate RFM
        rfm_result = self.rfm_calculator.calculate_for_customer(customer_id, purchases_df)
        
        try:
            # Prepare data for prediction
            lifetimes_df = create_lifetimes_dataframe(purchases_df)
            
            # Handle case where lifetimes_df is empty or customer not found
            if lifetimes_df.empty:
                # All purchases on same day - use simple prediction
                return self._same_day_prediction(customer_id, purchases_df, rfm_result)
            
            customer_rows = lifetimes_df[lifetimes_df['customer_id'] == customer_id]
            if customer_rows.empty:
                # Customer filtered out (e.g., T=0) - use simple prediction
                return self._same_day_prediction(customer_id, purchases_df, rfm_result)
            
            customer_data = customer_rows.iloc[0]
            
            # Check if T is too small for meaningful prediction
            if customer_data['T'] < 1:
                return self._same_day_prediction(customer_id, purchases_df, rfm_result)
            
            # Use pre-trained models if available, otherwise simple prediction
            if self.use_pretrained and self.bgf_model and self.ggf_model:
                predicted_purchases = self._predict_with_pretrained_bgf(customer_data)
                predicted_avg_value = self._predict_with_pretrained_ggf(customer_data)
            else:
                # Fallback to simple prediction
                predicted_purchases = self._simple_frequency_prediction(customer_data)
                predicted_avg_value = customer_data['monetary_value']
            
            # Apply calibration if available
            if self.model_stats:
                predicted_purchases *= self.model_stats.get('purchase_calibration', 1.0)
                predicted_avg_value *= self.model_stats.get('value_calibration', 1.0)
            
            # Calculate CLV
            predicted_clv = predicted_purchases * predicted_avg_value
            
            # Determine confidence
            confidence, is_reliable = self._assess_confidence(len(purchases_df), customer_data)
            
            return {
                'customer_id': customer_id,
                'recency': rfm_result['recency'],
                'frequency': rfm_result['frequency'],
                'monetary': rfm_result['monetary'],
                'r_score': rfm_result['r_score'],
                'f_score': rfm_result['f_score'],
                'm_score': rfm_result['m_score'],
                'rfm_score': rfm_result['rfm_score'],
                'segment': rfm_result['segment'],
                'predicted_transactions': float(predicted_purchases),
                'predicted_avg_value': float(predicted_avg_value),
                'predicted_clv': float(predicted_clv),
                'prediction_period_months': self.prediction_period_months,
                'confidence': confidence,
                'is_reliable': is_reliable,
                'purchase_count': len(purchases_df),
                'model_type': 'pretrained' if self.use_pretrained else 'adaptive',
                'message': self._get_message(is_reliable, len(purchases_df))
            }
            
        except Exception as e:
            print(f"Error predicting CLV for customer {customer_id}: {str(e)}")
            return self._error_result(customer_id, rfm_result, str(e))
    
    def _same_day_prediction(self, customer_id, purchases_df, rfm_result):
        """
        Handle prediction when all purchases are on the same day.
        Uses simple heuristics since temporal models can't work.
        """
        total_amount = purchases_df['amount'].sum()
        avg_amount = purchases_df['amount'].mean()
        purchase_count = len(purchases_df)
        
        # Simple prediction: assume similar behavior continues
        # Estimate 1 purchase per month based on current activity
        predicted_purchases = self.prediction_period_months * 0.5  # Conservative estimate
        predicted_avg_value = float(avg_amount)
        predicted_clv = predicted_purchases * predicted_avg_value
        
        return {
            'customer_id': customer_id,
            'recency': 0,  # Just purchased
            'frequency': purchase_count,
            'monetary': float(avg_amount),
            'r_score': rfm_result.get('r_score', 5),  # Recent = high score
            'f_score': rfm_result.get('f_score', min(purchase_count, 5)),
            'm_score': rfm_result.get('m_score', 3),
            'rfm_score': rfm_result.get('rfm_score', f"5{min(purchase_count, 5)}3"),
            'segment': 'New Customers',
            'predicted_transactions': float(predicted_purchases),
            'predicted_avg_value': float(predicted_avg_value),
            'predicted_clv': float(predicted_clv),
            'prediction_period_months': self.prediction_period_months,
            'confidence': 'Low',
            'is_reliable': False,
            'purchase_count': purchase_count,
            'model_type': 'simple',
            'message': f'New customer with {purchase_count} purchase(s). Prediction will improve with more purchase history over time.'
        }
    
    def _predict_with_pretrained_bgf(self, customer_data):
        """Use pre-trained BG/NBD model for prediction"""
        t = self.prediction_period_months * 30  # Convert to days
        
        predicted = self.bgf_model.conditional_expected_number_of_purchases_up_to_time(
            t,
            customer_data['frequency'],
            customer_data['recency'],
            customer_data['T']
        )
        
        return max(0, predicted)
    
    def _predict_with_pretrained_ggf(self, customer_data):
        """Use pre-trained Gamma-Gamma model for prediction"""
        if customer_data['frequency'] > 0:
            predicted = self.ggf_model.conditional_expected_average_profit(
                customer_data['frequency'],
                customer_data['monetary_value']
            )
            return max(0, predicted)
        else:
            return customer_data['monetary_value']
    
    def _simple_frequency_prediction(self, customer_data):
        """Simple prediction fallback"""
        if customer_data['T'] > 0:
            purchase_rate = customer_data['frequency'] / customer_data['T']
            days = self.prediction_period_months * 30
            return purchase_rate * days
        return customer_data['frequency']
    
    def _assess_confidence(self, purchase_count, customer_data):
        """Assess prediction confidence"""
        min_purchases = int(os.getenv('MIN_PURCHASES_FOR_PREDICTION', 1))
        
        if purchase_count < min_purchases:
            return 'Very Low', False
        elif purchase_count < 3:
            return 'Low', False
        elif purchase_count < 5:
            return 'Medium', True
        elif purchase_count < 10:
            return 'High', True
        else:
            return 'Very High', True
    
    def _get_message(self, is_reliable, purchase_count):
        """Generate user-friendly message"""
        min_purchases = int(os.getenv('MIN_PURCHASES_FOR_PREDICTION', 1))
        model_info = "using pre-trained industry model" if self.use_pretrained else "using adaptive model"
        
        if not is_reliable:
            return f"Early prediction {model_info} ({purchase_count} purchases). Accuracy improves with more data."
        elif purchase_count < 5:
            return f"Prediction {model_info} based on {purchase_count} purchases."
        else:
            return f"Reliable prediction {model_info} based on {purchase_count} purchases."
    
    def _insufficient_data_result(self, customer_id, purchase_count):
        """Return result for insufficient data"""
        min_purchases = int(os.getenv('MIN_PURCHASES_FOR_PREDICTION', 1))
        
        return {
            'customer_id': customer_id,
            'recency': None,
            'frequency': purchase_count,
            'monetary': None,
            'r_score': None,
            'f_score': None,
            'm_score': None,
            'rfm_score': None,
            'segment': 'Insufficient Data',
            'predicted_transactions': None,
            'predicted_avg_value': None,
            'predicted_clv': None,
            'prediction_period_months': self.prediction_period_months,
            'confidence': 'Very Low',
            'is_reliable': False,
            'purchase_count': purchase_count,
            'message': f'Need at least {min_purchases} purchase(s) for prediction. Current: {purchase_count}'
        }
    
    def _error_result(self, customer_id, rfm_result, error_msg):
        """Return result when error occurs"""
        return {
            'customer_id': customer_id,
            'recency': rfm_result.get('recency'),
            'frequency': rfm_result.get('frequency', 0),
            'monetary': rfm_result.get('monetary'),
            'r_score': rfm_result.get('r_score'),
            'f_score': rfm_result.get('f_score'),
            'm_score': rfm_result.get('m_score'),
            'rfm_score': rfm_result.get('rfm_score'),
            'segment': rfm_result.get('segment', 'Error'),
            'predicted_transactions': None,
            'predicted_avg_value': None,
            'predicted_clv': None,
            'confidence': 'Error',
            'is_reliable': False,
            'error': error_msg,
            'message': f'Error: {error_msg}'
        }
