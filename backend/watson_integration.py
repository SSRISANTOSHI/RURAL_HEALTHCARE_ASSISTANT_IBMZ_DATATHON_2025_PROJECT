"""
IBM Watson Integration for Rural Healthcare Voice Assistant
Handles Speech-to-Text, Text-to-Speech, and Watson Assistant integration
"""

import json
import os
from typing import Dict, Any, Optional

class WatsonIntegration:
    """
    Integration with IBM Watson services for voice processing
    Note: This is a template implementation. In production, you would need:
    1. IBM Watson Speech to Text API credentials
    2. IBM Watson Text to Speech API credentials  
    3. IBM Watson Assistant API credentials
    """
    
    def __init__(self):
        self.stt_config = {
            'model': 'en-US_BroadbandModel',
            'language_customization_id': None,
            'acoustic_customization_id': None,
            'base_model_version': None
        }
        
        self.tts_config = {
            'voice': 'en-US_AllisonV3Voice',  # Female voice
            'accept': 'audio/wav'
        }
        
        # Language support for rural areas
        self.supported_languages = {
            'en': 'English',
            'es': 'Spanish', 
            'fr': 'French',
            # Add more languages as needed for rural communities
        }
    
    def speech_to_text(self, audio_file_path: str, language: str = 'en') -> Dict[str, Any]:
        """
        Convert speech audio to text using IBM Watson Speech to Text
        
        Args:
            audio_file_path: Path to audio file
            language: Language code (en, es, fr, etc.)
            
        Returns:
            Dictionary with transcription results
        """
        
        # In a real implementation, this would use IBM Watson STT API
        # For demo purposes, we'll simulate the response
        
        try:
            # Simulated Watson STT response
            mock_response = {
                'results': [
                    {
                        'alternatives': [
                            {
                                'transcript': 'I have chest pain and shortness of breath',
                                'confidence': 0.95
                            }
                        ],
                        'final': True
                    }
                ],
                'result_index': 0
            }
            
            # Extract the best transcript
            if mock_response['results']:
                best_alternative = mock_response['results'][0]['alternatives'][0]
                return {
                    'success': True,
                    'transcript': best_alternative['transcript'],
                    'confidence': best_alternative['confidence'],
                    'language': language
                }
            else:
                return {
                    'success': False,
                    'error': 'No speech detected',
                    'transcript': '',
                    'confidence': 0.0
                }
                
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'transcript': '',
                'confidence': 0.0
            }
    
    def text_to_speech(self, text: str, language: str = 'en', voice: Optional[str] = None) -> Dict[str, Any]:
        """
        Convert text to speech using IBM Watson Text to Speech
        
        Args:
            text: Text to convert to speech
            language: Language code
            voice: Specific voice to use (optional)
            
        Returns:
            Dictionary with audio generation results
        """
        
        try:
            # Select appropriate voice based on language
            voice_mapping = {
                'en': 'en-US_AllisonV3Voice',
                'es': 'es-ES_LauraV3Voice', 
                'fr': 'fr-FR_ReneeV3Voice'
            }
            
            selected_voice = voice or voice_mapping.get(language, 'en-US_AllisonV3Voice')
            
            # In a real implementation, this would call Watson TTS API
            # For demo purposes, we'll return a mock response
            
            return {
                'success': True,
                'audio_file': f'generated_audio_{hash(text)}.wav',
                'voice_used': selected_voice,
                'language': language,
                'text_length': len(text),
                'estimated_duration': len(text) * 0.1  # Rough estimate: 0.1 seconds per character
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'audio_file': None
            }
    
    def watson_assistant_message(self, message: str, session_id: str = None) -> Dict[str, Any]:
        """
        Send message to Watson Assistant for natural language understanding
        
        Args:
            message: User's message
            session_id: Session identifier for conversation context
            
        Returns:
            Watson Assistant response
        """
        
        try:
            # In a real implementation, this would use Watson Assistant API
            # For demo purposes, we'll create a rule-based response
            
            message_lower = message.lower()
            
            # Intent detection based on keywords
            if any(word in message_lower for word in ['emergency', 'urgent', 'severe', 'help']):
                intent = 'emergency'
                confidence = 0.9
            elif any(word in message_lower for word in ['chest pain', 'heart', 'breathing']):
                intent = 'cardiac_symptoms'
                confidence = 0.85
            elif any(word in message_lower for word in ['dizzy', 'nausea', 'headache']):
                intent = 'general_symptoms'
                confidence = 0.8
            else:
                intent = 'general_inquiry'
                confidence = 0.6
            
            # Entity extraction (simplified)
            entities = []
            
            # Extract age
            import re
            age_match = re.search(r'(\d+)\s*years?\s*old', message_lower)
            if age_match:
                entities.append({
                    'entity': 'age',
                    'value': int(age_match.group(1)),
                    'confidence': 0.95
                })
            
            # Extract gender
            if any(word in message_lower for word in ['man', 'male']):
                entities.append({
                    'entity': 'gender',
                    'value': 'male',
                    'confidence': 0.9
                })
            elif any(word in message_lower for word in ['woman', 'female']):
                entities.append({
                    'entity': 'gender', 
                    'value': 'female',
                    'confidence': 0.9
                })
            
            return {
                'success': True,
                'intent': {
                    'intent': intent,
                    'confidence': confidence
                },
                'entities': entities,
                'output': {
                    'text': ['I understand your concern. Let me analyze your symptoms.'],
                    'generic': []
                },
                'session_id': session_id or 'demo_session_123'
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'intent': None,
                'entities': []
            }
    
    def create_multilingual_response(self, response_text: str, target_language: str = 'en') -> str:
        """
        Create response in local language for rural communities
        
        Args:
            response_text: Original response in English
            target_language: Target language code
            
        Returns:
            Translated response text
        """
        
        # In a real implementation, this would use Watson Language Translator
        # For demo purposes, we'll provide basic translations for common phrases
        
        translations = {
            'es': {  # Spanish
                'HIGH': 'ALTO',
                'MODERATE': 'MODERADO', 
                'LOW': 'BAJO',
                'URGENT MEDICAL ATTENTION REQUIRED': 'SE REQUIERE ATENCIÓN MÉDICA URGENTE',
                'Call emergency services': 'Llame a los servicios de emergencia',
                'chest pain': 'dolor en el pecho',
                'shortness of breath': 'falta de aire'
            },
            'fr': {  # French
                'HIGH': 'ÉLEVÉ',
                'MODERATE': 'MODÉRÉ',
                'LOW': 'FAIBLE', 
                'URGENT MEDICAL ATTENTION REQUIRED': 'ATTENTION MÉDICALE URGENTE REQUISE',
                'Call emergency services': 'Appelez les services d\'urgence',
                'chest pain': 'douleur thoracique',
                'shortness of breath': 'essoufflement'
            }
        }
        
        if target_language == 'en' or target_language not in translations:
            return response_text
        
        # Simple word replacement (in production, use proper translation service)
        translated_text = response_text
        for english_phrase, translated_phrase in translations[target_language].items():
            translated_text = translated_text.replace(english_phrase, translated_phrase)
        
        return translated_text
    
    def get_voice_options(self, language: str = 'en') -> Dict[str, list]:
        """
        Get available voice options for different languages
        
        Args:
            language: Language code
            
        Returns:
            Dictionary of available voices
        """
        
        voice_options = {
            'en': [
                {'name': 'Allison', 'voice_id': 'en-US_AllisonV3Voice', 'gender': 'female'},
                {'name': 'Michael', 'voice_id': 'en-US_MichaelV3Voice', 'gender': 'male'},
                {'name': 'Lisa', 'voice_id': 'en-US_LisaV3Voice', 'gender': 'female'}
            ],
            'es': [
                {'name': 'Laura', 'voice_id': 'es-ES_LauraV3Voice', 'gender': 'female'},
                {'name': 'Enrique', 'voice_id': 'es-ES_EnriqueV3Voice', 'gender': 'male'}
            ],
            'fr': [
                {'name': 'Renee', 'voice_id': 'fr-FR_ReneeV3Voice', 'gender': 'female'},
                {'name': 'Nicolas', 'voice_id': 'fr-FR_NicolasV3Voice', 'gender': 'male'}
            ]
        }
        
        return {
            'language': language,
            'voices': voice_options.get(language, voice_options['en'])
        }

# Example usage and testing
if __name__ == '__main__':
    watson = WatsonIntegration()
    
    print("🔊 Testing Watson Integration")
    print("=" * 40)
    
    # Test Speech to Text
    print("1. Speech to Text Test:")
    stt_result = watson.speech_to_text('dummy_audio.wav')
    print(f"   Transcript: {stt_result['transcript']}")
    print(f"   Confidence: {stt_result['confidence']}")
    
    # Test Watson Assistant
    print("\n2. Watson Assistant Test:")
    message = "I'm a 45 year old man with severe chest pain"
    assistant_result = watson.watson_assistant_message(message)
    print(f"   Intent: {assistant_result['intent']['intent']}")
    print(f"   Entities: {assistant_result['entities']}")
    
    # Test Text to Speech
    print("\n3. Text to Speech Test:")
    response_text = "Based on your symptoms, you should seek medical attention immediately."
    tts_result = watson.text_to_speech(response_text)
    print(f"   Audio file: {tts_result['audio_file']}")
    print(f"   Voice: {tts_result['voice_used']}")
    
    # Test Multilingual Support
    print("\n4. Multilingual Support Test:")
    spanish_response = watson.create_multilingual_response(
        "HIGH risk - URGENT MEDICAL ATTENTION REQUIRED", 
        'es'
    )
    print(f"   Spanish: {spanish_response}")
    
    # Test Voice Options
    print("\n5. Available Voices:")
    voices = watson.get_voice_options('en')
    for voice in voices['voices']:
        print(f"   {voice['name']} ({voice['gender']}) - {voice['voice_id']}")