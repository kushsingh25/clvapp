import pandas as pd
from datetime import datetime

def prepare_purchase_data(purchases):
    """
    Convert purchase data to pandas DataFrame
    
    Args:
        purchases: List of purchase dictionaries
        
    Returns:
        DataFrame with columns: customer_id, purchase_date, amount
    """
    if not purchases:
        return pd.DataFrame()
    
    df = pd.DataFrame(purchases)
    df['purchase_date'] = pd.to_datetime(df['purchase_date'])
    df['amount'] = pd.to_numeric(df['amount'])
    
    return df

def create_rfm_dataframe(purchases_df, analysis_date=None):
    """
    Create RFM dataframe from purchase data
    
    Args:
        purchases_df: DataFrame with purchase history
        analysis_date: Reference date for recency calculation (default: today)
        
    Returns:
        DataFrame with RFM metrics per customer
    """
    if purchases_df.empty:
        return pd.DataFrame()
    
    if analysis_date is None:
        analysis_date = datetime.now()
    
    # Calculate RFM metrics
    rfm = purchases_df.groupby('customer_id').agg({
        'purchase_date': lambda x: (analysis_date - x.max()).days,  # Recency
        'customer_id': 'count',  # Frequency
        'amount': 'mean'  # Monetary (average order value)
    })
    
    rfm.columns = ['recency', 'frequency', 'monetary']
    rfm = rfm.reset_index()
    
    return rfm

def create_lifetimes_dataframe(purchases_df, analysis_date=None):
    """
    Create summary dataframe for lifetimes library
    
    Args:
        purchases_df: DataFrame with purchase history
        analysis_date: Reference date (default: today)
        
    Returns:
        DataFrame with columns: frequency, recency, T, monetary_value
        - frequency: number of repeat purchases (total purchases - 1)
        - recency: time between first and last purchase (in days)
        - T: time between first purchase and analysis date (in days)
        - monetary_value: average order value (excluding first purchase)
    """
    if purchases_df.empty:
        return pd.DataFrame()
    
    if analysis_date is None:
        analysis_date = datetime.now()
    
    # Group by customer
    summary = purchases_df.groupby('customer_id').agg({
        'purchase_date': ['min', 'max', 'count'],
        'amount': ['sum', 'mean']
    })
    
    summary.columns = ['first_purchase', 'last_purchase', 'purchase_count', 'total_amount', 'avg_amount']
    summary = summary.reset_index()
    
    # Calculate lifetimes metrics
    summary['frequency'] = summary['purchase_count'] - 1  # Repeat purchases
    summary['recency'] = (summary['last_purchase'] - summary['first_purchase']).dt.days
    summary['T'] = (analysis_date - summary['first_purchase']).dt.days
    summary['monetary_value'] = summary['avg_amount']
    
    # Filter customers with at least one purchase
    summary = summary[summary['T'] > 0]
    
    return summary[['customer_id', 'frequency', 'recency', 'T', 'monetary_value']]

def calculate_rfm_scores(rfm_df):
    """
    Calculate RFM scores (1-5 scale) and segments
    
    Args:
        rfm_df: DataFrame with recency, frequency, monetary columns
        
    Returns:
        DataFrame with added score columns
    """
    if rfm_df.empty:
        return rfm_df
    
    df = rfm_df.copy()
    
    # For small datasets (less than 5 customers), use simpler scoring
    if len(df) < 5:
        # Simple percentile-based scoring for small datasets
        df['r_score'] = score_column(df['recency'], ascending=False)  # Lower recency is better
        df['f_score'] = score_column(df['frequency'], ascending=True)  # Higher frequency is better
        df['m_score'] = score_column(df['monetary'], ascending=True)  # Higher monetary is better
    else:
        # Use quintiles for larger datasets with duplicate handling
        try:
            df['r_score'] = pd.qcut(df['recency'], q=5, labels=[5, 4, 3, 2, 1], duplicates='drop')
            df['r_score'] = df['r_score'].astype(int)
        except ValueError:
            # Fallback if qcut fails
            df['r_score'] = score_column(df['recency'], ascending=False)
        
        try:
            df['f_score'] = pd.qcut(df['frequency'].rank(method='first'), q=5, labels=[1, 2, 3, 4, 5], duplicates='drop')
            df['f_score'] = df['f_score'].astype(int)
        except ValueError:
            df['f_score'] = score_column(df['frequency'], ascending=True)
        
        try:
            df['m_score'] = pd.qcut(df['monetary'].rank(method='first'), q=5, labels=[1, 2, 3, 4, 5], duplicates='drop')
            df['m_score'] = df['m_score'].astype(int)
        except ValueError:
            df['m_score'] = score_column(df['monetary'], ascending=True)
    
    # Create RFM score string
    df['rfm_score'] = df['r_score'].astype(str) + df['f_score'].astype(str) + df['m_score'].astype(str)
    
    # Assign segments
    df['segment'] = df.apply(assign_segment, axis=1)
    
    return df

def score_column(series, ascending=True):
    """
    Score a column on a 1-5 scale using percentile-based method
    
    Args:
        series: pandas Series to score
        ascending: If True, higher values get higher scores. If False, lower values get higher scores.
        
    Returns:
        pandas Series with scores from 1-5
    """
    if len(series.unique()) == 1:
        # All values are the same
        return pd.Series([3] * len(series), index=series.index)
    
    # Calculate percentile ranks
    if ascending:
        percentiles = series.rank(pct=True)
    else:
        percentiles = (1 - series.rank(pct=True))
    
    # Convert percentiles to 1-5 scores
    scores = pd.cut(
        percentiles,
        bins=[0, 0.2, 0.4, 0.6, 0.8, 1.0],
        labels=[1, 2, 3, 4, 5],
        include_lowest=True
    )
    
    return scores.astype(int)

def assign_segment(row):
    """Assign customer segment based on RFM scores"""
    r, f, m = row['r_score'], row['f_score'], row['m_score']
    
    if r >= 4 and f >= 4 and m >= 4:
        return 'Champions'
    elif r >= 3 and f >= 3 and m >= 3:
        return 'Loyal Customers'
    elif r >= 4 and f <= 2:
        return 'Potential Loyalists'
    elif r >= 3 and f <= 2 and m >= 3:
        return 'New Customers'
    elif r <= 2 and f >= 4:
        return 'At Risk'
    elif r <= 2 and f <= 2 and m <= 2:
        return 'Hibernating'
    elif r <= 2 and m >= 4:
        return 'Cant Lose Them'
    else:
        return 'Need Attention'
