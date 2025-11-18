import psycopg2
from psycopg2.extras import RealDictCursor
import os
from dotenv import load_dotenv

load_dotenv()

def get_db_connection():
    """Create and return a database connection"""
    return psycopg2.connect(
        host=os.getenv('DB_HOST', 'localhost'),
        port=os.getenv('DB_PORT', 5432),
        database=os.getenv('DB_NAME', 'clv_shopping_db'),
        user=os.getenv('DB_USER'),
        password=os.getenv('DB_PASSWORD')
    )

def fetch_customer_purchases(customer_id, conn=None):
    """Fetch all purchases for a specific customer"""
    should_close = False
    if conn is None:
        conn = get_db_connection()
        should_close = True
    
    try:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute("""
            SELECT customer_id, purchase_date, amount
            FROM purchases
            WHERE customer_id = %s
            ORDER BY purchase_date ASC
        """, (customer_id,))
        
        purchases = cursor.fetchall()
        cursor.close()
        return purchases
    finally:
        if should_close:
            conn.close()

def fetch_all_purchases(conn=None):
    """Fetch all purchases from database"""
    should_close = False
    if conn is None:
        conn = get_db_connection()
        should_close = True
    
    try:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        cursor.execute("""
            SELECT customer_id, purchase_date, amount
            FROM purchases
            ORDER BY customer_id, purchase_date ASC
        """)
        
        purchases = cursor.fetchall()
        cursor.close()
        return purchases
    finally:
        if should_close:
            conn.close()

def save_clv_prediction(prediction_data, conn=None):
    """Save CLV prediction to database"""
    should_close = False
    if conn is None:
        conn = get_db_connection()
        should_close = True
    
    try:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO clv_predictions (
                customer_id, recency, frequency, monetary, rfm_score,
                r_score, f_score, m_score,
                predicted_transactions, predicted_avg_value, predicted_clv,
                confidence, is_reliable, last_updated
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
            ON CONFLICT (customer_id) 
            DO UPDATE SET
                recency = EXCLUDED.recency,
                frequency = EXCLUDED.frequency,
                monetary = EXCLUDED.monetary,
                rfm_score = EXCLUDED.rfm_score,
                r_score = EXCLUDED.r_score,
                f_score = EXCLUDED.f_score,
                m_score = EXCLUDED.m_score,
                predicted_transactions = EXCLUDED.predicted_transactions,
                predicted_avg_value = EXCLUDED.predicted_avg_value,
                predicted_clv = EXCLUDED.predicted_clv,
                confidence = EXCLUDED.confidence,
                is_reliable = EXCLUDED.is_reliable,
                last_updated = NOW()
        """, (
            prediction_data['customer_id'],
            prediction_data['recency'],
            prediction_data['frequency'],
            prediction_data['monetary'],
            prediction_data['rfm_score'],
            prediction_data['r_score'],
            prediction_data['f_score'],
            prediction_data['m_score'],
            prediction_data['predicted_transactions'],
            prediction_data['predicted_avg_value'],
            prediction_data['predicted_clv'],
            prediction_data['confidence'],
            prediction_data['is_reliable']
        ))
        
        conn.commit()
        cursor.close()
    finally:
        if should_close:
            conn.close()

def get_all_customer_ids(conn=None):
    """Get all customer IDs"""
    should_close = False
    if conn is None:
        conn = get_db_connection()
        should_close = True
    
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT DISTINCT customer_id FROM purchases")
        customer_ids = [row[0] for row in cursor.fetchall()]
        cursor.close()
        return customer_ids
    finally:
        if should_close:
            conn.close()

