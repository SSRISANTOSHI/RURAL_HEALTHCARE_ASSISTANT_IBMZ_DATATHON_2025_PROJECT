"""
Rural Healthcare Voice Assistant
A voice-first chatbot for rural healthcare using IBM Watson services
"""

import json
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from train_models import HeartDiseasePredictor
from google_translate_integration import GoogleTranslateIntegration
from database import DatabaseManager
import re

class RuralHealthcareAssistant:
    def __init__(self):
        self.predictor = HeartDiseasePredictor()
        self.translator = GoogleTranslateIntegration()
        self.symptom_keywords = {
            'chest_pain': ['chest pain', 'chest hurt', 'chest ache', 'heart pain', 'chest pressure', 'chest heaviness', 'chest tightness'],
            'shortness_of_breath': ['shortness of breath', 'breathing problem', 'hard to breathe', 'breathless', 'short breath'],
            'fatigue': ['tired', 'fatigue', 'exhausted', 'weak', 'no energy', 'rapid fatigue'],
            'dizziness': ['dizzy', 'lightheaded', 'faint', 'spinning'],
            'palpitations': ['palpitations', 'heart racing', 'rapid heartbeat', 'irregular pulse'],
            'nausea': ['nausea', 'sick', 'vomit', 'throw up'],
            'sweating_without_reason': ['sweating', 'cold sweat', 'perspiring'],
            'pain_spreading_to_arm': ['arm pain', 'left arm hurt', 'arm ache', 'pain spreading to arm'],
            'back_pain_with_chest_pressure': ['back pain', 'upper back hurt'],
            'jaw_pain_with_chest_pain': ['jaw pain', 'jaw hurt'],
            'swelling_in_legs': ['swelling in legs', 'leg swelling', 'swollen legs'],
            'fainting': ['fainting', 'faint', 'passed out'],
            'rapid_breathing': ['rapid breathing', 'breathing fast'],
            'sudden_weakness': ['sudden weakness', 'weakness'],
            'persistent_cough': ['persistent cough', 'cough']
        }
        
        # Load model if available
        try:
            self.predictor.load_model()
            print("✅ Pre-trained model loaded successfully")
        except:
            print("⚠️ No pre-trained model found. Training new model...")
            self.predictor.train_model()
            self.predictor.save_model()
    
    def extract_symptoms_from_text(self, text):
        """Extract symptoms from user's text input"""
        text = text.lower()
        detected_symptoms = {}
        
        # Extract age if mentioned
        age_match = re.search(r'(\d+)\s*years?\s*old|age\s*(\d+)', text)
        if age_match:
            age = int(age_match.group(1) or age_match.group(2))
            detected_symptoms['age'] = age
        
        # Extract gender if mentioned
        if any(word in text for word in ['man', 'male', 'boy', 'he', 'his']):
            detected_symptoms['sex'] = 1
        elif any(word in text for word in ['woman', 'female', 'girl', 'she', 'her']):
            detected_symptoms['sex'] = 0
        
        # Extract symptoms with severity
        for symptom, keywords in self.symptom_keywords.items():
            for keyword in keywords:
                if keyword in text:
                    # Determine severity based on descriptive words
                    if any(word in text for word in ['severe', 'very', 'extreme', 'terrible']):
                        severity = 3
                    elif any(word in text for word in ['moderate', 'medium', 'some']):
                        severity = 2
                    elif any(word in text for word in ['mild', 'little', 'slight']):
                        severity = 1
                    else:
                        severity = 2  # default moderate
                    
                    detected_symptoms[symptom] = severity
                    break
        
        return detected_symptoms
    
    def get_csv_recommendations(self, symptoms):
        """Get specific recommendations from CSV dataset based on detected symptoms"""
        import pandas as pd
        
        try:
            # Load the recommendation dataset
            rec_df = pd.read_csv('heart_disease_recommendation_dataset.csv')
            
            recommendations = []
            
            # Map detected symptoms to CSV recommendations
            symptom_mapping = {
                'chest_pain': 'Chest Pain',
                'shortness_of_breath': 'Shortness of Breath', 
                'dizziness': 'Dizziness',
                'palpitations': 'Palpitations',
                'fatigue': 'Fatigue',
                'swelling_in_legs': 'Swelling in Legs',
                'nausea': 'Nausea with Chest Discomfort',
                'sweating_without_reason': 'Sweating without Reason',
                'pain_spreading_to_arm': 'Pain Spreading to Arm',
                'back_pain_with_chest_pressure': 'Back Pain with Chest Pressure',
                'jaw_pain_with_chest_pain': 'Jaw Pain with Chest Pain',
                'fainting': 'Fainting',
                'rapid_breathing': 'Rapid Breathing',
                'sudden_weakness': 'Sudden Weakness',
                'persistent_cough': 'Persistent Cough'
            }
            
            for symptom in symptoms:
                if symptom in symptom_mapping:
                    csv_symptom = symptom_mapping[symptom]
                    match = rec_df[rec_df['Symptom'] == csv_symptom]
                    if not match.empty:
                        row = match.iloc[0]
                        recommendation_data = {
                            'recommendation': row['Recommendation'],
                            'severity_level': row['Severity Level'],
                            'urgency': row['Urgency'],
                            'condition': row['Possible Condition']
                        }
                        recommendations.append(recommendation_data)
            
            return recommendations if recommendations else None
            
        except Exception as e:
            print(f"Error loading CSV recommendations: {e}")
            return None
    
    def process_voice_input(self, text_input):
        """Process voice input and provide healthcare recommendations"""
        # Extract symptoms from text
        symptoms = self.extract_symptoms_from_text(text_input)
        
        if not symptoms:
            return {
                'response': "I didn't detect any specific symptoms. Could you please describe what you're feeling? For example, 'I have chest pain and shortness of breath'",
                'risk_level': 'UNKNOWN',
                'recommendations': []
            }
        
        # Map symptoms to model features
        model_symptoms = {}
        if 'chest_pain' in symptoms:
            model_symptoms['chest_pain'] = symptoms['chest_pain']
        if 'shortness_breath' in symptoms:
            model_symptoms['shortness_breath'] = 1
        if 'age' in symptoms:
            model_symptoms['age'] = symptoms['age']
        if 'sex' in symptoms:
            model_symptoms['sex'] = symptoms['sex']
        
        # Get risk prediction
        try:
            risk_prob = self.predictor.predict_risk(model_symptoms)
            recommendations = self.predictor.get_recommendation(risk_prob, symptoms)
            
            # Get specific recommendations from CSV dataset
            csv_recommendations = self.get_csv_recommendations(symptoms)
            if csv_recommendations:
                recommendations['csv_recommendations'] = csv_recommendations
                # Extract just the recommendation text for self_care
                recommendations['self_care'] = [rec['recommendation'] for rec in csv_recommendations]
            
            # Generate response
            response = self.generate_voice_response(symptoms, recommendations, risk_prob)
            
            return {
                'response': response,
                'risk_level': recommendations['risk_level'],
                'risk_probability': f"{risk_prob:.2%}",
                'recommendations': recommendations,
                'detected_symptoms': symptoms
            }
        
        except Exception as e:
            return {
                'response': "I'm having trouble analyzing your symptoms right now. Please seek medical attention if you're experiencing severe symptoms.",
                'risk_level': 'ERROR',
                'error': str(e)
            }
    
    def generate_voice_response(self, symptoms, recommendations, risk_prob):
        """Generate natural language response for voice output using CSV recommendations"""
        
        # Acknowledge symptoms
        symptom_list = []
        for symptom, severity in symptoms.items():
            if symptom not in ['age', 'sex']:
                if isinstance(severity, int) and severity > 0:
                    severity_text = ['mild', 'moderate', 'severe'][min(severity-1, 2)]
                    symptom_text = symptom.replace('_', ' ')
                    symptom_list.append(f"{severity_text} {symptom_text}")
        
        if symptom_list:
            symptom_acknowledgment = f"I understand you're experiencing {', '.join(symptom_list)}. "
        else:
            symptom_acknowledgment = "Based on the symptoms you described, "
        
        # Use specific recommendations from CSV if available
        if 'specific_recommendations' in recommendations and recommendations['specific_recommendations']:
            csv_rec = recommendations['specific_recommendations'][0]
            condition_text = f"This could indicate {csv_rec['condition'].lower()}. "
            action_text = f"{csv_rec['recommendation']}. "
        else:
            # Fallback to general recommendations
            condition_text = f"Your risk assessment shows a {recommendations['risk_level'].lower()} risk level. "
            action_text = f"{recommendations['action']}. "
        
        # Self-care or immediate actions
        if recommendations['risk_level'] == 'HIGH':
            care_text = "Please call emergency services immediately. Do not drive yourself to the hospital. "
        elif recommendations['risk_level'] == 'MODERATE':
            care_text = f"In the meantime, {', '.join(recommendations['self_care'][:2])}. "
        else:
            care_text = f"Continue with healthy habits like {', '.join(recommendations['self_care'][:2])}. "
        
        # When to seek help
        help_text = f"Seek medical help {recommendations['when_to_seek_help'].lower()}."
        
        full_response = symptom_acknowledgment + condition_text + action_text + care_text + help_text
        
        return full_response
    
    def get_emergency_contacts(self, location=None):
        """Provide emergency contacts and nearest hospitals"""
        emergency_info = {
            'emergency_number': '911',
            'poison_control': '1-800-222-1222',
            'mental_health_crisis': '988',
            'general_advice': [
                'For life-threatening emergencies, call 911 immediately',
                'For poison emergencies, call Poison Control at 1-800-222-1222',
                'For mental health crisis, call or text 988',
                'If you cannot speak, try to text 911 if available in your area'
            ]
        }
        
        if location:
            # In a real implementation, this would use location services
            # to find nearest hospitals
            emergency_info['nearest_hospitals'] = [
                'Contact your local hospital or clinic',
                'Use GPS or maps to find nearest emergency room',
                'Ask neighbors or community members for directions'
            ]
        
        return emergency_info

# Flask web application
app = Flask(__name__, template_folder='../templates')
CORS(app)  # Enable CORS for React frontend
assistant = RuralHealthcareAssistant()

# Simple in-memory user storage for development
users_storage = {}

# Initialize database with fallback
try:
    db = DatabaseManager()
    DB_AVAILABLE = db.connection is not None
except Exception as e:
    print(f"⚠️ Database initialization failed: {e}")
    print("📝 Using in-memory user storage for development")
    DB_AVAILABLE = False

@app.route('/', methods=['GET'])
def index():
    """Serve the main web interface"""
    from flask import render_template
    return render_template('index.html')

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'service': 'Rural Healthcare Assistant'})

@app.route('/analyze_symptoms', methods=['POST'])
def analyze_symptoms():
    """API endpoint for symptom analysis"""
    try:
        data = request.get_json()
        text_input = data.get('text', '')
        
        if not text_input:
            return jsonify({'error': 'No text input provided'}), 400
        
        result = assistant.process_voice_input(text_input)
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/emergency_contacts', methods=['GET'])
def emergency_contacts():
    """API endpoint for emergency contacts"""
    location = request.args.get('location')
    contacts = assistant.get_emergency_contacts(location)
    return jsonify(contacts)

@app.route('/register', methods=['POST'])
def register():
    """User registration endpoint"""
    try:
        data = request.get_json()
        name = data.get('name')
        email = data.get('email')
        password = data.get('password')
        
        if not all([name, email, password]):
            return jsonify({'error': 'All fields are required'}), 400
        
        if DB_AVAILABLE:
            result = db.register_user(name, email, password)
        else:
            # Fallback in-memory storage
            if email in users_storage:
                result = {'success': False, 'message': 'User already exists with this email'}
            else:
                users_storage[email] = {'name': name, 'password': password}
                result = {'success': True, 'message': 'User registered successfully'}
        
        if result['success']:
            return jsonify({'message': result['message']}), 201
        else:
            return jsonify({'error': result['message']}), 400
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/login', methods=['POST'])
def login():
    """User login endpoint"""
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        if not all([email, password]):
            return jsonify({'error': 'Email and password are required'}), 400
        
        if DB_AVAILABLE:
            result = db.login_user(email, password)
        else:
            # Fallback in-memory storage
            if email in users_storage and users_storage[email]['password'] == password:
                result = {
                    'success': True, 
                    'message': 'Login successful',
                    'user': {'name': users_storage[email]['name'], 'email': email}
                }
            else:
                result = {'success': False, 'message': 'Invalid email or password'}
        
        if result['success']:
            return jsonify({'message': result['message'], 'user': result['user']}), 200
        else:
            return jsonify({'error': result['message']}), 401
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/feedback', methods=['POST'])
def submit_feedback():
    """Submit feedback endpoint"""
    try:
        data = request.get_json()
        name = data.get('name')
        email = data.get('email')
        subject = data.get('subject')
        message = data.get('message')
        
        if not all([name, email, subject, message]):
            return jsonify({'error': 'All fields are required'}), 400
        
        if DB_AVAILABLE:
            result = db.save_feedback(name, email, subject, message)
        else:
            # Fallback - just return success for development
            result = {'success': True, 'message': 'Feedback received (stored in memory)'}
        
        if result['success']:
            return jsonify({'message': result['message']}), 201
        else:
            return jsonify({'error': result['message']}), 400
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/demo', methods=['GET'])
def demo():
    """Demo endpoint to test the system"""
    demo_inputs = [
        "I'm a 45 year old man with severe chest pain and shortness of breath",
        "I'm feeling tired and have mild chest discomfort",
        "I'm a 30 year old woman with some dizziness and nausea"
    ]
    
    results = []
    for demo_input in demo_inputs:
        result = assistant.process_voice_input(demo_input)
        results.append({
            'input': demo_input,
            'analysis': result
        })
    
    return jsonify({'demo_results': results})

if __name__ == '__main__':
    print("🏥 Starting Rural Healthcare Voice Assistant...")
    print("📊 Training/Loading ML model...")
    
    # Test the system
    print("\n" + "="*60)
    print("SYSTEM TEST")
    print("="*60)
    
    test_input = "I'm a 55 year old man with chest pain and trouble breathing"
    result = assistant.process_voice_input(test_input)
    
    print(f"Input: {test_input}")
    print(f"Response: {result['response']}")
    print(f"Risk Level: {result['risk_level']}")
    
    print("\n🚀 Starting web server...")
    print("📱 Access the API at:")
    print("   - Health check: http://localhost:5005/health")
    print("   - Analyze symptoms: POST http://localhost:5005/analyze_symptoms")
    print("   - Emergency contacts: http://localhost:5005/emergency_contacts")
    print("   - Demo: http://localhost:5005/demo")
    
    app.run(debug=True, host='0.0.0.0', port=5005)