import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import joblib
import os

class HeartDiseasePredictor:
    def __init__(self):
        self.model = None
        self.scaler = None
        self.feature_names = None
        
    def load_and_prepare_data(self):
        """Load and prepare heart disease datasets for rural healthcare prediction"""
        # Load datasets from backend folder
        heart_df = pd.read_csv("heart.csv")
        prevention_df = pd.read_csv("heart_disease_prevention.csv")
        recommendation_df = pd.read_csv("heart_disease_recommendation_dataset.csv")
        
        print(f"Heart dataset shape: {heart_df.shape}")
        print(f"Prevention dataset shape: {prevention_df.shape}")
        print(f"Recommendation dataset shape: {recommendation_df.shape}")
        
        # Clean heart dataset
        heart_df.dropna(inplace=True)
        
        # Process recommendation dataset for symptom mapping
        self.recommendation_data = recommendation_df
        self.create_symptom_severity_mapping(recommendation_df)
        
        return heart_df
    
    def create_symptom_severity_mapping(self, rec_df):
        """Create symptom to severity mapping from recommendation dataset"""
        severity_map = {'Low': 1, 'Medium': 2, 'High': 3}
        urgency_map = {'Consult Doctor': 1, 'Emergency': 3}
        
        self.symptom_severity = {}
        for _, row in rec_df.iterrows():
            symptom = row['Symptom'].lower().replace(' ', '_')
            severity = severity_map.get(row['Severity Level'], 2)
            urgency = urgency_map.get(row['Urgency'], 1)
            
            self.symptom_severity[symptom] = {
                'severity': severity,
                'urgency': urgency,
                'condition': row['Possible Condition'],
                'recommendation': row['Recommendation']
            }
    
    def create_symptom_features(self, df):
        """Create symptom-based features for rural healthcare assessment"""
        # Map existing features to common symptoms
        symptom_mapping = {
            'chest_pain_severity': 'cp',  # 0-3 scale
            'shortness_of_breath': 'exang',  # exercise induced angina
            'fatigue_level': lambda x: (x['thalach'] < 150).astype(int),  # low max heart rate
            'dizziness': lambda x: (x['trestbps'] > 140).astype(int),  # high blood pressure
            'irregular_heartbeat': 'restecg',  # resting ECG results
            'chest_discomfort': lambda x: (x['oldpeak'] > 1.0).astype(int),  # ST depression
        }
        
        # Create symptom features
        for symptom, feature in symptom_mapping.items():
            if callable(feature):
                df[symptom] = feature(df)
            else:
                df[symptom] = df[feature]
        
        return df
    
    def train_model(self):
        """Train heart disease prediction model for rural healthcare"""
        # Load and prepare data
        df = self.load_and_prepare_data()
        
        # Create symptom features
        df = self.create_symptom_features(df)
        
        # Define target
        target_column = 'target'
        X = df.drop(columns=[target_column])
        y = df[target_column]
        
        # Store feature names for later use
        self.feature_names = X.columns.tolist()
        
        # Encode categorical variables
        for col in X.select_dtypes(include=['object']).columns:
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col])
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        # Scale features
        self.scaler = StandardScaler()
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train model
        self.model = RandomForestClassifier(n_estimators=100, random_state=42, class_weight='balanced')
        self.model.fit(X_train_scaled, y_train)
        
        # Evaluate model
        y_pred = self.model.predict(X_test_scaled)
        accuracy = accuracy_score(y_test, y_pred)
        
        print(f"Model Accuracy: {accuracy:.3f}")
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred))
        
        # Feature importance for symptom analysis
        feature_importance = pd.DataFrame({
            'feature': self.feature_names,
            'importance': self.model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        print("\nTop 10 Most Important Features for Prediction:")
        print(feature_importance.head(10))
        
        return accuracy
    
    def predict_risk(self, symptoms_dict):
        """Predict heart disease risk based on symptoms"""
        if self.model is None or self.scaler is None:
            raise ValueError("Model not trained. Call train_model() first.")
        
        # Create feature vector from symptoms
        features = np.zeros(len(self.feature_names))
        
        # Map symptoms to features (simplified mapping)
        symptom_to_feature = {
            'chest_pain': 'cp',
            'shortness_breath': 'exang', 
            'fatigue': 'thalach',
            'dizziness': 'trestbps',
            'age': 'age',
            'sex': 'sex'
        }
        
        for symptom, value in symptoms_dict.items():
            if symptom in symptom_to_feature:
                feature_name = symptom_to_feature[symptom]
                if feature_name in self.feature_names:
                    idx = self.feature_names.index(feature_name)
                    features[idx] = value
        
        # Scale and predict
        features_scaled = self.scaler.transform([features])
        risk_prob = self.model.predict_proba(features_scaled)[0][1]
        
        return risk_prob
    
    def get_recommendation(self, risk_prob, symptoms):
        """Generate healthcare recommendations based on risk assessment and symptom dataset"""
        recommendations = {
            'risk_level': '',
            'action': '',
            'urgency': '',
            'self_care': [],
            'when_to_seek_help': '',
            'specific_recommendations': []
        }
        
        # Get specific recommendations from symptom dataset
        if hasattr(self, 'symptom_severity'):
            for symptom_key in self.symptom_severity.keys():
                if any(symptom_key in str(symptoms).lower() for symptoms in [symptoms]):
                    symptom_data = self.symptom_severity[symptom_key]
                    recommendations['specific_recommendations'].append({
                        'condition': symptom_data['condition'],
                        'recommendation': symptom_data['recommendation'],
                        'severity': symptom_data['severity']
                    })
        
        # Determine overall risk level
        if risk_prob >= 0.7:
            recommendations.update({
                'risk_level': 'HIGH',
                'action': 'URGENT MEDICAL ATTENTION REQUIRED',
                'urgency': 'Seek emergency care immediately',
                'self_care': ['Call emergency services', 'Do not drive yourself', 'Take prescribed medications if available'],
                'when_to_seek_help': 'IMMEDIATELY - Go to nearest hospital emergency room'
            })
        elif risk_prob >= 0.4:
            recommendations.update({
                'risk_level': 'MODERATE',
                'action': 'Schedule doctor visit within 24-48 hours',
                'urgency': 'Consult healthcare provider soon',
                'self_care': ['Monitor symptoms', 'Rest', 'Avoid strenuous activity', 'Take medications as prescribed'],
                'when_to_seek_help': 'If symptoms worsen or new symptoms appear'
            })
        else:
            recommendations.update({
                'risk_level': 'LOW',
                'action': 'Continue monitoring and maintain healthy lifestyle',
                'urgency': 'Routine follow-up recommended',
                'self_care': ['Regular exercise', 'Healthy diet', 'Stress management', 'Regular check-ups'],
                'when_to_seek_help': 'If symptoms persist or worsen over time'
            })
        
        return recommendations
    
    def save_model(self, model_path="models/"):
        """Save trained model and scaler"""
        os.makedirs(model_path, exist_ok=True)
        
        joblib.dump(self.model, f"{model_path}heart_disease_model.pkl")
        joblib.dump(self.scaler, f"{model_path}scaler.pkl")
        joblib.dump(self.feature_names, f"{model_path}feature_names.pkl")
        
        print(f"✅ Model saved to {model_path}")
    
    def load_model(self, model_path="models/"):
        """Load pre-trained model and scaler"""
        self.model = joblib.load(f"{model_path}heart_disease_model.pkl")
        self.scaler = joblib.load(f"{model_path}scaler.pkl")
        self.feature_names = joblib.load(f"{model_path}feature_names.pkl")
        
        print(f"✅ Model loaded from {model_path}")

if __name__ == "__main__":
    # Initialize and train the model
    predictor = HeartDiseasePredictor()
    accuracy = predictor.train_model()
    predictor.save_model()
    
    # Example usage for rural healthcare
    print("\n" + "="*50)
    print("RURAL HEALTHCARE VOICE ASSISTANT - DEMO")
    print("="*50)
    
    # Simulate symptom input from voice assistant
    example_symptoms = {
        'chest_pain': 2,  # moderate chest pain
        'shortness_breath': 1,  # some shortness of breath
        'age': 55,
        'sex': 1  # male
    }
    
    risk = predictor.predict_risk(example_symptoms)
    recommendations = predictor.get_recommendation(risk, example_symptoms)
    
    print(f"\nSymptom Analysis Results:")
    print(f"Risk Probability: {risk:.2%}")
    print(f"Risk Level: {recommendations['risk_level']}")
    print(f"Recommended Action: {recommendations['action']}")
    print(f"Urgency: {recommendations['urgency']}")
    print(f"Self-care: {', '.join(recommendations['self_care'])}")
    print(f"When to seek help: {recommendations['when_to_seek_help']}")
