#!/bin/bash

OUTPUT="output.txt"
> "$OUTPUT"

append_file() {
  FILE="$1"
  if [[ -f "$FILE" ]]; then
    echo "---------------------" >> "$OUTPUT"
    echo "FILE: $FILE" >> "$OUTPUT"
    echo "---------------------" >> "$OUTPUT"
    cat "$FILE" >> "$OUTPUT"
    echo -e "\n\n" >> "$OUTPUT"
  fi
}

##############
# BACKEND
##############

append_file "backend/src/config/database.js"

append_file "backend/src/models/Customer.js"
append_file "backend/src/models/Product.js"
append_file "backend/src/models/Purchase.js"
append_file "backend/src/models/CLVPrediction.js"

append_file "backend/src/routes/customers.js"
append_file "backend/src/routes/products.js"
append_file "backend/src/routes/purchases.js"
append_file "backend/src/routes/analytics.js"

append_file "backend/src/controllers/customerController.js"
append_file "backend/src/controllers/productController.js"
append_file "backend/src/controllers/purchaseController.js"
append_file "backend/src/controllers/analyticsController.js"

append_file "backend/src/middleware/errorHandler.js"
append_file "backend/src/server.js"

append_file "backend/package.json"
append_file "backend/.env"

##############
# MLSERVICE
##############

# Skipping online_retail.csv + .pkl files

append_file "mlservice/src/models/rfm_calculator.py"
append_file "mlservice/src/models/clv_predictor.py"
append_file "mlservice/src/models/model_trainer.py"
append_file "mlservice/src/models/pretrained_clv_predictor.py"

append_file "mlservice/src/utils/data_processor.py"
append_file "mlservice/src/utils/database.py"

append_file "mlservice/src/scripts/train_pretrained_model.py"

append_file "mlservice/src/app.py"
append_file "mlservice/src/scheduler.py"

append_file "mlservice/requirements.txt"
append_file "mlservice/.env"

##############
# FRONTEND
##############

append_file "frontend/public/index.html"

append_file "frontend/src/components/common/Navbar.jsx"
append_file "frontend/src/components/common/Loading.jsx"

append_file "frontend/src/components/shop/ProductList.jsx"
append_file "frontend/src/components/shop/ProductCard.jsx"
append_file "frontend/src/components/shop/Cart.jsx"

append_file "frontend/src/components/customer/CustomerProfile.jsx"
append_file "frontend/src/components/customer/PurchaseHistory.jsx"
append_file "frontend/src/components/customer/CLVInsights.jsx"

append_file "frontend/src/components/admin/Dashboard.jsx"
append_file "frontend/src/components/admin/CustomerList.jsx"
append_file "frontend/src/components/admin/Analytics.jsx"

append_file "frontend/src/services/api.js"

append_file "frontend/src/App.jsx"
append_file "frontend/src/App.css"
append_file "frontend/src/index.js"

append_file "frontend/package.json"
append_file "frontend/.env"

##############
# DATABASE
##############

append_file "database/schema.sql"

##############
# ROOT FILES
##############

append_file "docker-compose.yml"
append_file "README.md"

echo "Done! All content written to $OUTPUT"

