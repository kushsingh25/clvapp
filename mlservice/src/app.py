from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
import sys

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.pretrained_clv_predictor import PretrainedCLVPredictor
from models.rfm_calculator import RFMCalculator
from models.model_trainer import ModelTrainer
from utils.database import fetch_customer_purchases

load_dotenv()

app = Flask(__name__)
CORS(app)

predictor = PretrainedCLVPredictor(use_pretrained=True)
rfm_calculator = RFMCalculator()
trainer = ModelTrainer()

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'OK', 'service': 'ML Service'}), 200

@app.route('/predict/clv', methods=['POST'])
def predict_clv():
    """
    Predict CLV for a customer
    
    Request body:
    {
        "customer_id": 123,
        "purchases": [{"customer_id": 123, "purchase_date": "2024-01-01", "amount": 100.0}, ...]
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'customer_id' not in data:
            return jsonify({'error': 'customer_id is required'}), 400
        
        customer_id = data['customer_id']
        purchases = data.get('purchases', [])
        
        # If no purchases provided, fetch from database
        if not purchases:
            purchases = fetch_customer_purchases(customer_id)
        
        result = predictor.predict_clv(customer_id, purchases)
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/calculate/rfm', methods=['POST'])
def calculate_rfm():
    """
    Calculate RFM scores
    
    Request body:
    {
        "customer_id": 123,
        "purchases": [{"customer_id": 123, "purchase_date": "2024-01-01", "amount": 100.0}, ...]
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'customer_id' not in data:
            return jsonify({'error': 'customer_id is required'}), 400
        
        customer_id = data['customer_id']
        purchases = data.get('purchases', [])
        
        if not purchases:
            purchases = fetch_customer_purchases(customer_id)
        
        result = rfm_calculator.calculate_for_customer(customer_id, purchases)
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/batch/update', methods=['POST'])
def batch_update():
    """Trigger batch update of all CLV predictions"""
    try:
        result = trainer.batch_update_predictions()
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv('FLASK_PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
