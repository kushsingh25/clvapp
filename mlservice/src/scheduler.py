import schedule
import time
import os
from dotenv import load_dotenv
from models.model_trainer import ModelTrainer

load_dotenv()

def run_batch_update():
    """Run batch CLV prediction update"""
    print("\n" + "="*50)
    print("Running scheduled batch CLV update...")
    print("="*50)
    
    trainer = ModelTrainer()
    result = trainer.batch_update_predictions()
    
    print("\n" + "="*50)
    print(f"Batch update completed: {result['message']}")
    print("="*50 + "\n")

def main():
    """Main scheduler loop"""
    # Get schedule interval from environment (in hours)
    schedule_hours = int(os.getenv('BATCH_SCHEDULE_HOURS', 24))
    
    print(f"CLV Batch Prediction Scheduler Started")
    print(f"Will run every {schedule_hours} hours")
    print("-"*50)
    
    # Schedule the job
    schedule.every(schedule_hours).hours.do(run_batch_update)
    
    # Run immediately on start
    run_batch_update()
    
    # Keep running
    while True:
        schedule.run_pending()
        time.sleep(60)  # Check every minute

if __name__ == '__main__':
    main()

