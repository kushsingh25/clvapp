import pandas as pd
from datetime import datetime
from utils.data_processor import prepare_purchase_data, create_rfm_dataframe, calculate_rfm_scores

class RFMCalculator:
    """Calculate RFM scores for customers"""
    
    def __init__(self, analysis_date=None):
        self.analysis_date = analysis_date or datetime.now()
    
    def calculate_rfm(self, purchases):
        """
        Calculate RFM scores from purchase data
        
        Args:
            purchases: List of purchase dictionaries or DataFrame
            
        Returns:
            dict: RFM metrics and scores
        """
        if isinstance(purchases, list):
            if len(purchases) == 0:
                return self._empty_result()
            purchases_df = prepare_purchase_data(purchases)
        else:
            purchases_df = purchases
        
        if purchases_df.empty:
            return self._empty_result()
        
        # Create RFM dataframe
        rfm_df = create_rfm_dataframe(purchases_df, self.analysis_date)
        
        if rfm_df.empty:
            return self._empty_result()
        
        # Calculate scores
        rfm_scored = calculate_rfm_scores(rfm_df)
        
        # Get first customer (when calculating for single customer)
        if len(rfm_scored) == 1:
            customer_rfm = rfm_scored.iloc[0]
            
            return {
                'customer_id': int(customer_rfm['customer_id']),
                'recency': float(customer_rfm['recency']),
                'frequency': int(customer_rfm['frequency']),
                'monetary': float(customer_rfm['monetary']),
                'r_score': int(customer_rfm['r_score']),
                'f_score': int(customer_rfm['f_score']),
                'm_score': int(customer_rfm['m_score']),
                'rfm_score': str(customer_rfm['rfm_score']),
                'segment': str(customer_rfm['segment'])
            }
        
        # Return all customers
        return rfm_scored.to_dict('records')
    
    def calculate_for_customer(self, customer_id, purchases):
        """Calculate RFM for a single customer"""
        result = self.calculate_rfm(purchases)
        
        if isinstance(result, list):
            for r in result:
                if r['customer_id'] == customer_id:
                    return r
            return self._empty_result()
        
        return result
    
    def _empty_result(self):
        """Return empty result structure"""
        return {
            'recency': None,
            'frequency': 0,
            'monetary': 0,
            'r_score': None,
            'f_score': None,
            'm_score': None,
            'rfm_score': None,
            'segment': 'Insufficient Data'
        }

