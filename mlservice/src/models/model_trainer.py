import pandas as pd
from models.clv_predictor import CLVPredictor
from utils.database import fetch_all_purchases, get_all_customer_ids, save_clv_prediction

from .pretrained_clv_predictor import PretrainedCLVPredictor

class ModelTrainer:
    """Batch process CLV predictions for all customers"""
    
    def __init__(self):
        self.predictor = PretrainedCLVPredictor(use_pretrained=True)
    
    def batch_update_predictions(self):
        """Update CLV predictions for all customers"""
        print("Starting batch CLV prediction update...")
        
        try:
            # Get all customer IDs
            customer_ids = get_all_customer_ids()
            print(f"Found {len(customer_ids)} customers with purchase history")
            
            # Fetch all purchases
            all_purchases = fetch_all_purchases()
            purchases_df = pd.DataFrame(all_purchases)
            
            updated_count = 0
            skipped_count = 0
            
            for customer_id in customer_ids:
                # Get customer purchases
                customer_purchases = purchases_df[purchases_df['customer_id'] == customer_id]
                purchase_list = customer_purchases.to_dict('records')
                
                # Predict CLV
                prediction = self.predictor.predict_clv(customer_id, purchase_list)
                
                if prediction['is_reliable'] or prediction['purchase_count'] > 0:
                    # Save to database
                    save_clv_prediction(prediction)
                    updated_count += 1
                else:
                    skipped_count += 1
            
            result = {
                'status': 'success',
                'total_customers': len(customer_ids),
                'updated': updated_count,
                'skipped': skipped_count,
                'message': f'Successfully updated {updated_count} predictions, skipped {skipped_count}'
            }
            
            print(f"Batch update complete: {result['message']}")
            return result
            
        except Exception as e:
            error_msg = f"Error during batch update: {str(e)}"
            print(error_msg)
            return {
                'status': 'error',
                'message': error_msg
            }

