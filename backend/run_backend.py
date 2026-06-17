#!/usr/bin/env python3
"""
Simple backend runner for Rural Healthcare Voice Assistant
"""

import sys
import subprocess
import os

def install_requirements():
    """Install required packages"""
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✅ Dependencies installed successfully")
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install dependencies: {e}")
        return False
    return True

def check_data_files():
    """Check if required data files exist"""
    required_files = ["heart.csv", "heart_disease_prevention.csv"]
    missing_files = []
    
    for file in required_files:
        if not os.path.exists(file):
            missing_files.append(file)
    
    if missing_files:
        print(f"❌ Missing required data files: {missing_files}")
        return False
    
    print("✅ All required data files found")
    return True

def main():
    print("🏥 Rural Healthcare Voice Assistant - Backend Setup")
    print("=" * 50)
    
    # Check data files
    if not check_data_files():
        print("Please ensure heart.csv and heart_disease_prevention.csv are in the backend directory")
        sys.exit(1)
    
    # Install dependencies
    if not install_requirements():
        sys.exit(1)
    
    # Start the application
    print("\n🚀 Starting Rural Healthcare Assistant...")
    try:
        from rural_healthcare_assistant import app
        app.run(debug=True, host='0.0.0.0', port=5002)
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("Please check that all dependencies are installed correctly")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Error starting application: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()