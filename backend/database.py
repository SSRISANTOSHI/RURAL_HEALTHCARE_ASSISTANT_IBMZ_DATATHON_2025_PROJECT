import mysql.connector
import bcrypt
from mysql.connector import Error

class DatabaseManager:
    def __init__(self):
        self.connection = None
        self.connect()
        self.create_tables()
    
    def connect(self):
        try:
            self.connection = mysql.connector.connect(
                host='localhost',
                database='rural_healthcare',
                user='root',
                password='',  # Empty password for default MySQL setup
                auth_plugin='mysql_native_password'
            )
            print("✅ Connected to MySQL database")
        except Error as e:
            print(f"❌ Error connecting to MySQL: {e}")
            print("💡 Please ensure MySQL is running and credentials are correct")
            self.connection = None
    
    def create_tables(self):
        if not self.connection:
            return
        
        cursor = self.connection.cursor()
        create_users_table = """
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
        
        create_feedback_table = """
        CREATE TABLE IF NOT EXISTS feedback (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            subject VARCHAR(500) NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
        
        try:
            cursor.execute(create_users_table)
            cursor.execute(create_feedback_table)
            self.connection.commit()
        except Error as e:
            print(f"Error creating table: {e}")
        finally:
            cursor.close()
    
    def register_user(self, name, email, password):
        if not self.connection:
            return {"success": False, "message": "Database connection failed"}
        
        cursor = self.connection.cursor()
        
        # Check if user already exists
        check_query = "SELECT id FROM users WHERE email = %s"
        cursor.execute(check_query, (email,))
        
        if cursor.fetchone():
            cursor.close()
            return {"success": False, "message": "User already exists with this email"}
        
        # Hash password
        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        
        # Insert new user
        insert_query = "INSERT INTO users (name, email, password_hash) VALUES (%s, %s, %s)"
        
        try:
            cursor.execute(insert_query, (name, email, password_hash))
            self.connection.commit()
            cursor.close()
            return {"success": True, "message": "User registered successfully"}
        except Error as e:
            cursor.close()
            return {"success": False, "message": f"Registration failed: {str(e)}"}
    
    def login_user(self, email, password):
        if not self.connection:
            return {"success": False, "message": "Database connection failed"}
        
        cursor = self.connection.cursor()
        query = "SELECT id, name, password_hash FROM users WHERE email = %s"
        
        try:
            cursor.execute(query, (email,))
            user = cursor.fetchone()
            cursor.close()
            
            if user and bcrypt.checkpw(password.encode('utf-8'), user[2].encode('utf-8')):
                return {"success": True, "message": "Login successful", "user": {"id": user[0], "name": user[1], "email": email}}
            else:
                return {"success": False, "message": "Invalid email or password"}
        except Error as e:
            cursor.close()
            return {"success": False, "message": f"Login failed: {str(e)}"}
    
    def save_feedback(self, name, email, subject, message):
        if not self.connection:
            return {"success": False, "message": "Database connection failed"}
        
        cursor = self.connection.cursor()
        insert_query = "INSERT INTO feedback (name, email, subject, message) VALUES (%s, %s, %s, %s)"
        
        try:
            cursor.execute(insert_query, (name, email, subject, message))
            self.connection.commit()
            cursor.close()
            return {"success": True, "message": "Feedback saved successfully"}
        except Error as e:
            cursor.close()
            return {"success": False, "message": f"Failed to save feedback: {str(e)}"}