import axios from 'axios';

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5005';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('Response error:', error);
    
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      console.error(`API Error ${status}:`, data);
      
      if (status === 500) {
        throw new Error('Server error. Please try again later.');
      } else if (status === 404) {
        throw new Error('Service not found. Please check your connection.');
      } else if (status === 400) {
        throw new Error(data.error || 'Invalid request. Please check your input.');
      }
    } else if (error.request) {
      // Network error
      throw new Error('Network error. Please check your internet connection.');
    } else {
      // Other error
      throw new Error('An unexpected error occurred.');
    }
    
    return Promise.reject(error);
  }
);

// API service functions
export const healthcareAPI = {
  // Health check
  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Analyze symptoms
  analyzeSymptoms: async (symptomData) => {
    try {
      const response = await api.post('/analyze_symptoms', {
        text: symptomData.text,
        language: symptomData.language || 'en',
        additional_info: symptomData.additionalInfo || {}
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get emergency contacts
  getEmergencyContacts: async (location = null) => {
    try {
      const params = location ? { location } : {};
      const response = await api.get('/emergency_contacts', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get demo data
  getDemo: async () => {
    try {
      const response = await api.get('/demo');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Watson Speech-to-Text simulation (for demo)
  speechToText: async (audioBlob) => {
    try {
      // In a real implementation, this would send audio to Watson STT
      // For demo purposes, we'll simulate the response
      return {
        success: true,
        transcript: 'I have chest pain and shortness of breath',
        confidence: 0.95
      };
    } catch (error) {
      throw error;
    }
  },

  // Watson Text-to-Speech simulation (for demo)
  textToSpeech: async (text, language = 'en') => {
    try {
      // In a real implementation, this would use Watson TTS
      // For demo purposes, we'll use browser's speech synthesis
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Set language-specific voice
        const voices = speechSynthesis.getVoices();
        const languageVoices = {
          'en': voices.find(voice => voice.lang.startsWith('en')),
          'es': voices.find(voice => voice.lang.startsWith('es')),
          'fr': voices.find(voice => voice.lang.startsWith('fr'))
        };
        
        if (languageVoices[language]) {
          utterance.voice = languageVoices[language];
        }
        
        utterance.rate = 0.8;
        utterance.pitch = 1;
        
        speechSynthesis.speak(utterance);
        
        return {
          success: true,
          message: 'Speech synthesis started'
        };
      } else {
        throw new Error('Speech synthesis not supported');
      }
    } catch (error) {
      throw error;
    }
  }
};

// Utility functions
export const apiUtils = {
  // Check if API is available
  isApiAvailable: async () => {
    try {
      await healthcareAPI.healthCheck();
      return true;
    } catch (error) {
      return false;
    }
  },

  // Format error message for user display
  formatErrorMessage: (error) => {
    if (error.message) {
      return error.message;
    } else if (error.response?.data?.error) {
      return error.response.data.error;
    } else {
      return 'An unexpected error occurred. Please try again.';
    }
  },

  // Validate symptom input
  validateSymptomInput: (text) => {
    if (!text || text.trim().length === 0) {
      return { valid: false, message: 'Please describe your symptoms.' };
    }
    
    if (text.trim().length < 10) {
      return { 
        valid: false, 
        message: 'Please provide more details about your symptoms.' 
      };
    }
    
    if (text.length > 1000) {
      return { 
        valid: false, 
        message: 'Please keep your symptom description under 1000 characters.' 
      };
    }
    
    return { valid: true };
  }
};

export default api;