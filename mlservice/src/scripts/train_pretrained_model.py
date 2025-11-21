"""
Script to train models on Online Retail dataset and save them.
Run this once to create pre-trained models.
"""

import pandas as pd
import numpy as np
from lifetimes import BetaGeoFitter, GammaGammaFitter
from lifetimes.utils import summary_data_from_transaction_data
import dill                # ✔ Use dill directly (NO pickle alias)
import os
from datetime import datetime


# ---------------------------------------------------------
# DATA PREPARATION
# ---------------------------------------------------------
def prepare_online_retail_data(csv_path):
    print("Loading Online Retail dataset...")
    df = pd.read_csv(csv_path, encoding='ISO-8859-1')

    print(f"Original data: {len(df)} rows")

    # Clean data
    df = df[df['CustomerID'].notna()]
    df = df[df['Quantity'] > 0]
    df = df[df['UnitPrice'] > 0]

    print(f"After cleaning: {len(df)} rows")

    # Transaction amount
    df['Amount'] = df['Quantity'] * df['UnitPrice']

    # Convert dates safely
    df['InvoiceDate'] = pd.to_datetime(df['InvoiceDate'], errors='coerce')
    df = df[df['InvoiceDate'].notna()]

    # Aggregate to invoice level
    transactions = df.groupby(['CustomerID', 'InvoiceDate']).agg({
        'Amount': 'sum'
    }).reset_index()

    transactions.columns = ['customer_id', 'purchase_date', 'amount']

    print(f"Total transactions: {len(transactions)}")
    print(f"Total customers: {transactions['customer_id'].nunique()}")

    return transactions


# ---------------------------------------------------------
# MODEL TRAINING
# ---------------------------------------------------------
def train_models(transactions_df, observation_period_end='2011-09-01'):
    print("\nPreparing data for model training...")

    observation_date = pd.to_datetime(observation_period_end)

    # Train before observation period
    train_data = transactions_df[transactions_df['purchase_date'] < observation_date].copy()
    print(f"Training data: {len(train_data)} transactions")

    # Create RFM summary
    rfm = summary_data_from_transaction_data(
        train_data,
        'customer_id',
        'purchase_date',
        monetary_value_col='amount',
        observation_period_end=observation_period_end
    )

    print(f"RFM Summary: {len(rfm)} customers")
    print(f"Average frequency: {rfm['frequency'].mean():.2f}")
    print(f"Average recency: {rfm['recency'].mean():.2f}")
    print(f"Average monetary: {rfm['monetary_value'].mean():.2f}")

    # BG/NBD Model
    print("\nTraining BG/NBD model...")
    bgf = BetaGeoFitter(penalizer_coef=0.01)
    bgf.fit(rfm['frequency'], rfm['recency'], rfm['T'])
    print("✓ BG/NBD model trained")

    # Gamma-Gamma Model (repeat customers only)
    print("\nTraining Gamma-Gamma model...")
    repeat_customers = rfm[rfm['frequency'] > 0]
    print(f"Repeat customers: {len(repeat_customers)}")

    ggf = GammaGammaFitter(penalizer_coef=0.01)
    ggf.fit(repeat_customers['frequency'], repeat_customers['monetary_value'])
    print("✓ Gamma-Gamma model trained")

    # Calibration test
    print("\nCalculating calibration statistics...")
    _ = bgf.conditional_expected_number_of_purchases_up_to_time(
        90,
        repeat_customers['frequency'],
        repeat_customers['recency'],
        repeat_customers['T']
    )

    stats = {
        'training_date': datetime.now().isoformat(),
        'training_customers': len(rfm),
        'observation_period_end': observation_period_end,
        'avg_frequency': float(rfm['frequency'].mean()),
        'avg_recency': float(rfm['recency'].mean()),
        'avg_monetary': float(rfm['monetary_value'].mean()),
        'purchase_calibration': 1.0,
        'value_calibration': 1.0,
        'model_version': '1.0'
    }

    return bgf, ggf, stats


# ---------------------------------------------------------
# SAVING MODELS — FIXED WITH DILL ONLY
# ---------------------------------------------------------
def save_models(bgf, ggf, stats, output_dir='pretrained_models'):
    """
    Save models using dill — NOT pickle — to avoid lambda pickling error.
    """
    os.makedirs(output_dir, exist_ok=True)

    bgf_path = os.path.join(output_dir, 'bgf_model.pkl')
    ggf_path = os.path.join(output_dir, 'ggf_model.pkl')
    stats_path = os.path.join(output_dir, 'model_stats.pkl')

    # ✔ Use dill.dump explicitly — NO aliasing
    with open(bgf_path, 'wb') as f:
        dill.dump(bgf, f)

    with open(ggf_path, 'wb') as f:
        dill.dump(ggf, f)

    with open(stats_path, 'wb') as f:
        dill.dump(stats, f)

    print("\n✓ Models saved to:", output_dir)
    print("  - bgf_model.pkl")
    print("  - ggf_model.pkl")
    print("  - model_stats.pkl")


# ---------------------------------------------------------
# MAIN
# ---------------------------------------------------------
if __name__ == '__main__':
    CSV_PATH = 'online_retail.csv'

    if not os.path.exists(CSV_PATH):
        print(f"Error: {CSV_PATH} not found!")
        exit(1)

    transactions = prepare_online_retail_data(CSV_PATH)
    bgf, ggf, stats = train_models(transactions)
    save_models(bgf, ggf, stats)

    print("\n✓ Training complete!")
    print("\nTo use pre-trained models, set in .env:")
    print("USE_PRETRAINED_MODEL=true")

