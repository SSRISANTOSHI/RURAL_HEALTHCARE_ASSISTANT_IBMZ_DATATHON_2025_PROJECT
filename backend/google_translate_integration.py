"""
Google Translate Integration for Rural Healthcare Voice Assistant
Provides translation services and speech processing capabilities
"""

import os
from googletrans import Translator
import json

class GoogleTranslateIntegration:
    def __init__(self):
        # Initialize Google Translator
        self.translator = Translator()
        
        # Language mappings - English only
        self.supported_languages = {
            'en': {'name': 'English', 'code': 'en'}
        }
    
    def translate_text(self, text, target_language='es', source_language='en'):
        """Translate text using Google Translate API"""
        try:
            if target_language == source_language:
                return text
            
            # Get language codes
            target_code = self.supported_languages.get(target_language, {}).get('code', target_language)
            source_code = self.supported_languages.get(source_language, {}).get('code', source_language)
            
            # Perform translation
            result = self.translator.translate(
                text, 
                src=source_code, 
                dest=target_code
            )
            
            return result.text
            
        except Exception as e:
            print(f"Translation error: {e}")
            return text  # Return original text if translation fails
    
    def translate_medical_response(self, response_data, target_language='es'):
        """Translate healthcare response with medical context"""
        if target_language == 'en':
            return response_data
        
        try:
            translated_response = response_data.copy()
            
            # Translate main response text
            if 'response' in response_data:
                translated_response['response'] = self.translate_text(
                    response_data['response'], 
                    target_language
                )
            
            # Translate recommendations
            if 'recommendations' in response_data:
                recommendations = response_data['recommendations']
                translated_recommendations = {}
                
                for key, value in recommendations.items():
                    if isinstance(value, str):
                        translated_recommendations[key] = self.translate_text(value, target_language)
                    elif isinstance(value, list):
                        translated_recommendations[key] = [
                            self.translate_text(item, target_language) if isinstance(item, str) else item
                            for item in value
                        ]
                    else:
                        translated_recommendations[key] = value
                
                translated_response['recommendations'] = translated_recommendations
            
            # Add language metadata
            translated_response['language'] = target_language
            translated_response['original_language'] = 'en'
            
            return translated_response
            
        except Exception as e:
            print(f"Medical translation error: {e}")
            return response_data
    
    def detect_language(self, text):
        """Detect the language of input text"""
        try:
            detection = self.translator.detect(text)
            detected_lang = detection.lang
            confidence = detection.confidence
            
            # Map to our supported languages
            for lang_code, lang_info in self.supported_languages.items():
                if lang_info['code'] == detected_lang:
                    return {
                        'language': lang_code,
                        'confidence': confidence,
                        'detected_code': detected_lang
                    }
            
            return {
                'language': 'en',  # Default to English
                'confidence': 0.5,
                'detected_code': detected_lang
            }
            
        except Exception as e:
            print(f"Language detection error: {e}")
            return {
                'language': 'en',
                'confidence': 0.0,
                'detected_code': 'unknown'
            }
    
    def get_emergency_phrases(self, language='es'):
        """Get emergency phrases in specified language"""
        emergency_phrases = {
            'call_911': 'Call 911 immediately',
            'chest_pain_emergency': 'Severe chest pain - call emergency services',
            'breathing_emergency': 'Difficulty breathing - seek immediate help',
            'unconscious': 'Person is unconscious - call 911',
            'severe_bleeding': 'Severe bleeding - apply pressure and call 911'
        }
        
        if language == 'en':
            return emergency_phrases
        
        translated_phrases = {}
        for key, phrase in emergency_phrases.items():
            translated_phrases[key] = self.translate_text(phrase, language)
        
        return translated_phrases
    
    def get_supported_languages(self):
        """Get list of supported languages"""
        return self.supported_languages

# Demo function
def demo_google_translate_integration():
    """Demonstrate Google Translate integration capabilities"""
    print("🌍 Google Translate Integration Demo")
    print("=" * 40)
    
    translator = GoogleTranslateIntegration()
    
    # Test text translation
    test_text = "I have chest pain and shortness of breath"
    print(f"\n📝 Original text: {test_text}")
    
    # Test translations to different languages
    for lang_code, lang_info in translator.get_supported_languages().items():
        if lang_code != 'en':
            translated = translator.translate_text(test_text, lang_code)
            print(f"🌍 {lang_info['name']}: {translated}")
    
    print("\n✅ Demo completed")

if __name__ == '__main__':
    demo_google_translate_integration()