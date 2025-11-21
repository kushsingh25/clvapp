# Customer Lifetime Value (CLV) Prediction App
# this version has working custom trained models
#this has seprate login and register a users 
#this is clear data button on admin panel
A full-stack web application that predicts customer lifetime value using RFM analysis with BG/NBD and Gamma-Gamma models.

## 📁 Project Structure

```
clv-shopping-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── models/
│   │   │   ├── Customer.js
│   │   │   ├── Product.js
│   │   │   ├── Purchase.js
│   │   │   └── CLVPrediction.js
│   │   ├── routes/
│   │   │   ├── customers.js
│   │   │   ├── products.js
│   │   │   ├── purchases.js
│   │   │   └── analytics.js
│   │   ├── controllers/
│   │   │   ├── customerController.js
│   │   │   ├── productController.js
│   │   │   ├── purchaseController.js
│   │   │   └── analyticsController.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js
│   │   └── server.js
│   ├── package.json
│   └── .env
│
├── mlservice/
│   ├── online_retail.csv                 
│   ├── pretrained_models/                
│   │   ├── bgf_model.pkl
│   │   ├── ggf_model.pkl
│   │   └── model_stats.pkl
│   ├── src/
│   │   ├── models/
│   │   │   ├── rfm_calculator.py
│   │   │   ├── clv_predictor.py
│   │   │   ├── model_trainer.py
│   │   │   └── pretrained_clv_predictor.py   
│   │   ├── utils/
│   │   │   ├── data_processor.py
│   │   │   └── database.py
│   │   ├── scripts/                      
│   │   │   └── train_pretrained_model.py
│   │   ├── app.py
│   │   └── scheduler.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Loading.jsx
│   │   │   ├── shop/
│   │   │   │   ├── ProductList.jsx
│   │   │   │   ├── ProductCard.jsx
│   │   │   │   └── Cart.jsx
│   │   │   ├── customer/
│   │   │   │   ├── CustomerProfile.jsx
│   │   │   │   ├── PurchaseHistory.jsx
│   │   │   │   └── CLVInsights.jsx
│   │   │   └── admin/
│   │   │       ├── Dashboard.jsx
│   │   │       ├── CustomerList.jsx
│   │   │       └── Analytics.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.js
│   ├── package.json
│   └── .env
│
├── database/
│   └── schema.sql
│
├── docker-compose.yml
└── README.md

```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- Python (v3.8+)
- PostgreSQL (v12+)
- npm or yarn

### 1. Database Setup

```bash
# Create PostgreSQL database
createdb clv_shopping_db

# Run schema
psql -d clv_shopping_db -f database/schema.sql
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file
cat > .env << EOF
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=clv_shopping_db
DB_USER=your_username
DB_PASSWORD=your_password
ML_SERVICE_URL=http://localhost:5001
NODE_ENV=development
EOF

# Start backend
npm run dev
```

### 3. ML Service Setup

```bash
cd ml-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

pip install -r requirements.txt

# Create .env file
cat > .env << EOF
DB_HOST=localhost
DB_PORT=5432
DB_NAME=clv_shopping_db
DB_USER=your_username
DB_PASSWORD=your_password
FLASK_PORT=5001
BATCH_SCHEDULE_HOURS=24
MIN_PURCHASES_FOR_PREDICTION=3
EOF

# Start ML service
python src/app.py

# In another terminal, start scheduler
python src/scheduler.py
```

### 4. Frontend Setup

```bash
cd frontend
npm install

# Create .env file
cat > .env << EOF
REACT_APP_API_URL=http://localhost:5000/api
EOF

# Start frontend
npm start
```

The app will be available at `http://localhost:3000`

## 📊 Features

### Customer Features
- Browse products and add to cart
- Make purchases
- View purchase history
- See personalized CLV predictions and RFM scores
- Receive insights on shopping behavior

### Admin Features
- View all customers with RFM segmentation
- Analyze CLV predictions across customer base
- Monitor high-value customers
- Track customer segments (Champions, Loyal, At Risk, etc.)

### ML Features
- **BG/NBD Model**: Predicts expected number of future transactions
- **Gamma-Gamma Model**: Predicts average transaction value
- **CLV Calculation**: Combines both models for lifetime value prediction
- **RFM Scoring**: Recency, Frequency, Monetary analysis (1-5 scale)
- **Batch Processing**: Automatic daily recalculation of predictions
- **Data Quality Checks**: Shows reliability warnings for insufficient data

## 🏗️ Architecture

### Data Flow

1. **Purchase Flow**:
   - Customer makes purchase → Node.js backend → PostgreSQL
   - Purchase data stored with timestamp and amount

2. **Prediction Flow** (On-Demand):
   - User requests CLV → Node.js → Python ML Service
   - ML Service fetches purchase history → Calculates RFM → Runs BG/NBD & Gamma-Gamma
   - Returns prediction with confidence level → Cached in database

3. **Batch Processing**:
   - Scheduler runs every 24 hours
   - Recalculates predictions for all customers with sufficient data
   - Updates CLV predictions table

### Database Schema

**customers**: id, name, email, created_at  
**products**: id, name, description, price, stock  
**purchases**: id, customer_id, product_id, amount, purchase_date  
**clv_predictions**: id, customer_id, recency, frequency, monetary, rfm_score, predicted_transactions, predicted_avg_value, predicted_clv, confidence, last_updated

## 🔧 API Endpoints

### Customers
- `POST /api/customers` - Create customer
- `GET /api/customers/:id` - Get customer details
- `GET /api/customers` - List all customers

### Products
- `GET /api/products` - List all products
- `POST /api/products` - Create product (admin)

### Purchases
- `POST /api/purchases` - Record purchase
- `GET /api/purchases/customer/:id` - Get customer purchase history

### Analytics
- `GET /api/analytics/clv/:customerId` - Get CLV prediction for customer
- `GET /api/analytics/rfm/:customerId` - Get RFM scores
- `GET /api/analytics/dashboard` - Get admin dashboard data

### ML Service (Internal)
- `POST /predict/clv` - Calculate CLV for customer
- `POST /calculate/rfm` - Calculate RFM scores
- `POST /batch/update` - Trigger batch prediction update

## 📈 ML Models Explained

### RFM Analysis
- **Recency (R)**: Days since last purchase (lower = better)
- **Frequency (F)**: Number of purchases (higher = better)
- **Monetary (M)**: Average order value (higher = better)
- Each scored 1-5, combined into segments

### BG/NBD Model
- Predicts future purchase frequency
- Accounts for customer "death" (churning)
- Outputs: Expected transactions in next period

### Gamma-Gamma Model
- Predicts average transaction value
- Assumes monetary value varies around customer's average
- Outputs: Expected average order value

### CLV Formula
```
CLV = (Expected Transactions) × (Expected Avg Order Value) × (Profit Margin)
```

## ⚙️ Configuration

### Minimum Data Requirements
- Default: 3 purchases minimum for reliable predictions
- Configurable in ML service `.env` as `MIN_PURCHASES_FOR_PREDICTION`
- Shows warning if below threshold

### Batch Processing
- Default: Runs every 24 hours
- Configurable in ML service `.env` as `BATCH_SCHEDULE_HOURS`

### Model Parameters
Edit `ml-service/src/models/clv_predictor.py` to adjust:
- Prediction time period (default: 12 months)
- Discount rate
- Profit margin assumptions

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# ML Service tests
cd ml-service
pytest

# Frontend tests
cd frontend
npm test
```

## 📦 Docker Deployment (Optional)

```bash
# Build and run all services
docker-compose up -d

# Check logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🔐 Security Considerations

- Add authentication (JWT) for production
- Implement rate limiting
- Use environment variables for secrets
- Enable CORS properly for production domains
- Hash sensitive data
- Implement input validation

## 📝 Next Steps

1. Add authentication system
2. Implement product recommendations based on CLV
3. Add email notifications for high-value customers
4. Create automated marketing campaigns for different segments
5. Add A/B testing framework
6. Implement real-time analytics dashboard
7. Add export functionality for reports

## 🐛 Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `pg_isready`
- Check credentials in `.env` files
- Ensure database exists: `psql -l`

### ML Service Issues
- Verify Python version: `python --version`
- Check if lifetimes package installed: `pip show lifetimes`
- Review logs for model fitting errors

### Frontend Issues
- Clear browser cache
- Check console for API errors
- Verify backend URL in `.env`

## 📚 Resources

- [Lifetimes Package Documentation](https://lifetimes.readthedocs.io/)
- [BG/NBD Model Paper](http://www.brucehardie.com/papers/018/fader_et_al_mksc_05.pdf)
- [RFM Analysis Guide](https://www.kaggle.com/code/jihyeseo/rfm-analysis-and-customer-segmentation)

---
