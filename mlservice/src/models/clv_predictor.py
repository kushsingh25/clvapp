import pandas as pd
import numpy as np
from lifetimes import BetaGeoFitter, GammaGammaFitter
from lifetimes.utils import summary_data_from_transaction_data
from datetime import datetime
import os

from utils.data_processor import prepare_purchase_data, create_lifetimes_dataframe
from models.rfm_calculator import RFMCalculator

MIN_PURCHASES = int(os.getenv('MIN_PURCHASES_FOR_PREDICTION', 3))

"""get the value and in case of failuer value is 3"""

class CLVPredictor:
    """Predict Customer Lifetime Value using BG/NBD and Gamma-Gamma models"""
    
    def __init__(self, prediction_period_months=None):
        # Read from environment variable or use default
        if prediction_period_months is None:
            prediction_period_months = int(os.getenv('PREDICTION_PERIOD_MONTHS', 12))
        
        self.prediction_period_months = prediction_period_months
        self.bgf_model = None
        self.ggf_model = None
        self.rfm_calculator = RFMCalculator()
    
    def predict_clv(self, customer_id, purchases):
        """
        Predict CLV for a single customer
        
        Args:
            customer_id: Customer identifier
            purchases: List of purchase dictionaries
            
        Returns:
            dict: CLV prediction with RFM scores and confidence
        """
        if not purchases or len(purchases) < MIN_PURCHASES:
            return self._insufficient_data_result(customer_id, len(purchases) if purchases else 0)
        
        # Prepare data
        purchases_df = prepare_purchase_data(purchases)
        
        if purchases_df.empty or len(purchases_df) < MIN_PURCHASES:
            return self._insufficient_data_result(customer_id, len(purchases_df))
        
        # Calculate RFM
        rfm_result = self.rfm_calculator.calculate_for_customer(customer_id, purchases_df)
        
        try:
            # Prepare data for lifetimes models
            lifetimes_df = create_lifetimes_dataframe(purchases_df)
            
            if lifetimes_df.empty:
                return self._insufficient_data_result(customer_id, len(purchases_df))
            
            customer_data = lifetimes_df[lifetimes_df['customer_id'] == customer_id].iloc[0]
            
            # Fit BG/NBD model (predicts transaction frequency)
            bgf = BetaGeoFitter(penalizer_coef=0.01)
            
            # Need multiple customers for fitting, use all available data
            if len(lifetimes_df) < 10:
                # Not enough data for reliable model fitting
                # Use simplified prediction
                predicted_purchases = self._simple_frequency_prediction(customer_data)
                predicted_avg_value = customer_data['monetary_value']
            else:
                bgf.fit(
                    lifetimes_df['frequency'],
                    lifetimes_df['recency'],
                    lifetimes_df['T']
                )
                
                # Predict expected purchases in next period
                t = self.prediction_period_months * 30  # Convert to days
                predicted_purchases = bgf.conditional_expected_number_of_purchases_up_to_time(
                    t,
                    customer_data['frequency'],
                    customer_data['recency'],
                    customer_data['T']
                )
                
                # Fit Gamma-Gamma model (predicts monetary value)
                # Only for customers with repeat purchases
                if customer_data['frequency'] > 0:
                    ggf = GammaGammaFitter(penalizer_coef=0.01)
                    repeat_customers = lifetimes_df[lifetimes_df['frequency'] > 0]
                    
                    if len(repeat_customers) >= 5:
                        ggf.fit(
                            repeat_customers['frequency'],
                            repeat_customers['monetary_value']
                        )
                        
                        predicted_avg_value = ggf.conditional_expected_average_profit(
                            customer_data['frequency'],
                            customer_data['monetary_value']
                        )
                    else:
                        predicted_avg_value = customer_data['monetary_value']
                else:
                    predicted_avg_value = customer_data['monetary_value']
            
            # Calculate CLV
            predicted_clv = predicted_purchases * predicted_avg_value
            
            # Determine confidence level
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
                'message': self._get_message(is_reliable, len(purchases_df))
            }
            
        except Exception as e:
            print(f"Error predicting CLV for customer {customer_id}: {str(e)}")
            return self._error_result(customer_id, rfm_result, str(e))
    
    def _simple_frequency_prediction(self, customer_data):
        """Simple prediction when not enough data for model"""
        if customer_data['T'] > 0:
            # Calculate purchase rate per day
            purchase_rate = customer_data['frequency'] / customer_data['T']
            # Predict for the period
            days = self.prediction_period_months * 30
            return purchase_rate * days
        return customer_data['frequency']
    
    def _assess_confidence(self, purchase_count, customer_data):
        """Assess prediction confidence based on data quality"""
        if purchase_count < MIN_PURCHASES:
            return 'Very Low', False
        elif purchase_count < 5:
            return 'Low', False
        elif purchase_count < 10:
            return 'Medium', True
        elif purchase_count < 20:
            return 'High', True
        else:
            return 'Very High', True
    
    def _get_message(self, is_reliable, purchase_count):
        """Get user-friendly message about prediction reliability"""
        if not is_reliable:
            return f"Insufficient data. Values are not reliable yet. ({purchase_count} purchases, need at least {MIN_PURCHASES})"
        elif purchase_count < 10:
            return f"Prediction based on limited data ({purchase_count} purchases). Accuracy will improve with more purchases."
        else:
            return f"Reliable prediction based on {purchase_count} purchases."
    
    def _insufficient_data_result(self, customer_id, purchase_count):
        """Return result for insufficient data"""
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
            'message': f'Insufficient data. Need at least {MIN_PURCHASES} purchases for prediction. Currently: {purchase_count}'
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
            'message': f'Error calculating prediction: {error_msg}'
        }

