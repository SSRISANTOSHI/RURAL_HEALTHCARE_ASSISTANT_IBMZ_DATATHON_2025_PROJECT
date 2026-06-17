import mysql.connector
from mysql.connector import Error

def setup_database():
    try:
        # Connect to MySQL server (without specifying database)
        connection = mysql.connector.connect(
            host='localhost',
            user='root',
            password='sathvika$5'  # Change this to your MySQL password
        )
        
        cursor = connection.cursor()
        
        # Create database if it doesn't exist
        cursor.execute("CREATE DATABASE IF NOT EXISTS rural_healthcare")
        print("✅ Database 'rural_healthcare' created successfully")
        
        cursor.close()
        connection.close()
        
    except Error as e:
        print(f"❌ Error setting up database: {e}")
        print("Please make sure MySQL is running and credentials are correct")

if __name__ == "__main__":
    setup_database()