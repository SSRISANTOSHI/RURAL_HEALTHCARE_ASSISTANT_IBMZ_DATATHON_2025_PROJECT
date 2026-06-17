import React, { useState, useEffect, useRef } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  TextField,
  Box,
  Card,
  CardContent,
  Alert,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Fab,
  Tooltip,
  Divider
} from '@mui/material';
import {
  Mic,
  MicOff,
  Send,
  VolumeUp,
  LocalHospital as Emergency,
  LocalHospital,
  Warning,
  CheckCircle,
  Info
} from '@mui/icons-material';
import { healthcareAPI, apiUtils } from '../services/api';
// Using browser Web Speech API instead of react-speech-recognition

const VoiceAssistant = () => {
  const [symptomText, setSymptomText] = useState('');
  const [language, setLanguage] = useState('en');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [apiStatus, setApiStatus] = useState('checking');
  
  const [transcript, setTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [browserSupportsSpeechRecognition, setBrowserSupportsSpeechRecognition] = useState(false);

  const textFieldRef = useRef(null);

  // Check API availability and initialize speech recognition on component mount
  useEffect(() => {
    checkApiStatus();
    
    // Initialize Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onresult = (event) => {
        const result = event.results[0][0].transcript;
        setTranscript(result);
      };
      
      recognitionInstance.onstart = () => setListening(true);
      recognitionInstance.onend = () => setListening(false);
      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setListening(false);
        
        let errorMessage = 'Speech recognition error occurred.';
        switch (event.error) {
          case 'no-speech':
            errorMessage = 'No speech detected. Please try again.';
            break;
          case 'audio-capture':
            errorMessage = 'Microphone not accessible. Please check your microphone.';
            break;
          case 'not-allowed':
            errorMessage = 'Microphone access denied. Please allow microphone access.';
            break;
          case 'network':
            errorMessage = 'Network error. Please check your internet connection.';
            break;
          default:
            errorMessage = `Speech recognition error: ${event.error}`;
        }
        setError(errorMessage);
      };
      
      setRecognition(recognitionInstance);
      setBrowserSupportsSpeechRecognition(true);
    } else {
      setBrowserSupportsSpeechRecognition(false);
    }
  }, []);

  // Update symptom text when speech recognition provides transcript
  useEffect(() => {
    if (transcript) {
      setSymptomText(transcript);
    }
  }, [transcript]);

  // Update listening state
  useEffect(() => {
    setIsListening(listening);
  }, [listening]);

  const checkApiStatus = async () => {
    try {
      const isAvailable = await apiUtils.isApiAvailable();
      setApiStatus(isAvailable ? 'connected' : 'disconnected');
    } catch (error) {
      setApiStatus('disconnected');
    }
  };

  const handleVoiceToggle = async () => {
    if (!recognition) return;
    
    if (listening) {
      recognition.stop();
    } else {
      // Check if current language is supported
      if (!isLanguageSupported(language)) {
        setError(`Voice recognition for ${language} is not supported. Please use text input or switch to a supported language.`);
        return;
      }
      
      try {
        // Request microphone permission
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setTranscript('');
        setError(null);
        
        // Set language for speech recognition
        recognition.lang = getLanguageCode(language);
        
        recognition.start();
      } catch (error) {
        console.error('Microphone permission error:', error);
        setError('Microphone access denied. Please allow microphone access and try again.');
      }
    }
  };
  
  const resetTranscript = () => {
    setTranscript('');
  };

  const getLanguageCode = (lang) => {
    return 'en-US';
  };

  const isLanguageSupported = (lang) => {
    // Check if browser supports speech recognition
    return ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
  };

  const handleAnalyzeSymptoms = async () => {
    const validation = apiUtils.validateSymptomInput(symptomText);
    if (!validation.valid) {
      setError(validation.message);
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResults(null);

    try {
      const result = await healthcareAPI.analyzeSymptoms({
        text: symptomText,
        language: language
      });

      setResults(result);
      
    } catch (error) {
      setError(apiUtils.formatErrorMessage(error));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExampleClick = (exampleText) => {
    setSymptomText(exampleText);
    setError(null);
  };

  const handleSpeakResponse = () => {
    if (results?.response) {
      try {
        // Use browser's built-in speech synthesis
        const utterance = new SpeechSynthesisUtterance(results.response);
        utterance.lang = getLanguageCode(language);
        utterance.rate = 0.8;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);
      } catch (error) {
        console.error('Text-to-speech error:', error);
      }
    }
  };

  const getRiskLevelColor = (riskLevel) => {
    switch (riskLevel) {
      case 'HIGH':
        return 'error';
      case 'MODERATE':
        return 'warning';
      case 'LOW':
        return 'success';
      default:
        return 'info';
    }
  };

  const getRiskLevelIcon = (riskLevel) => {
    switch (riskLevel) {
      case 'HIGH':
        return <Emergency />;
      case 'MODERATE':
        return <Warning />;
      case 'LOW':
        return <CheckCircle />;
      default:
        return <Info />;
    }
  };

  const allExampleSymptoms = [
    "I am a 55 year old man with severe chest pain and trouble breathing",
    "I am a 30 year old woman feeling dizzy and nauseous",
    "I am tired and have mild chest discomfort",
    "I have been experiencing irregular heartbeat and fatigue",
    "I am a 45 year old with shortness of breath during exercise",
    "I feel pressure in my chest and my left arm hurts",
    "I have been having heart palpitations and sweating",
    "I am experiencing chest tightness and back pain",
    "I feel weak and have been having chest discomfort for days",
    "I am a 60 year old with jaw pain and nausea",
    "I have sharp pain in my chest when I cough or breathe deeply",
    "I am a 40 year old experiencing sudden onset of chest pain",
    "I feel lightheaded and my heart is racing after climbing stairs",
    "I have burning sensation in my chest and difficulty swallowing",
    "I am a 65 year old woman with chest pain radiating to my shoulder",
    "I feel like there's a heavy weight on my chest",
    "I have been having episodes of rapid heartbeat and anxiety",
    "I am experiencing chest pain that gets worse when I lie down",
    "I have numbness in my fingers and chest tightness",
    "I am a 50 year old with chest pain that comes and goes"
  ];
  
  // Get 3 random examples on each render
  const [exampleSymptoms] = useState(() => {
    const shuffled = [...allExampleSymptoms].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
  });

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Header */}
      <Paper elevation={3} sx={{ p: 4, mb: 4, textAlign: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <LocalHospital sx={{ fontSize: 48, mb: 2 }} />
        <Typography variant="h1" gutterBottom>
          Rural Healthcare Assistant for Heart Disease Prediction
        </Typography>
        <Typography variant="h6">
          Voice healthcare guidance for rural communities
        </Typography>
        
        {/* API Status Indicator */}
        <Box sx={{ mt: 2 }}>
          <Chip
            label={apiStatus === 'connected' ? 'Connected' : apiStatus === 'disconnected' ? 'Disconnected' : 'Checking...'}
            color={apiStatus === 'connected' ? 'success' : 'error'}
            size="small"
          />
        </Box>
      </Paper>

      {/* Language Selector */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <FormControl fullWidth>
            <InputLabel>Language</InputLabel>
            <Select
              value={language}
              label="Language"
              onChange={(e) => setLanguage(e.target.value)}
            >
              <MenuItem value="en">English</MenuItem>
            </Select>
          </FormControl>
        </CardContent>
      </Card>





      {/* Voice Interface */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            Voice Input
          </Typography>
          
          {!browserSupportsSpeechRecognition && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Your browser doesn't support speech recognition. Please use text input instead.
            </Alert>
          )}
          
          <Box sx={{ mb: 2 }}>
            <Tooltip title={listening ? "Stop listening" : "Start voice input"}>
              <Fab
                color={listening ? "secondary" : "primary"}
                size="large"
                onClick={handleVoiceToggle}
                disabled={!browserSupportsSpeechRecognition || !isLanguageSupported(language)}
                sx={{
                  width: 80,
                  height: 80,
                  animation: listening ? 'pulse 1.5s infinite' : 'none',
                  '@keyframes pulse': {
                    '0%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.1)' },
                    '100%': { transform: 'scale(1)' }
                  }
                }}
              >
                {listening ? <MicOff sx={{ fontSize: 32 }} /> : <Mic sx={{ fontSize: 32 }} />}
              </Fab>
            </Tooltip>
          </Box>
          
          <Typography variant="body2" color="text.secondary">
            {listening ? 'Listening... Please describe your symptoms' : 'Click the microphone to describe your symptoms'}
          </Typography>
          

        </CardContent>
      </Card>

      {/* Text Input */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Text Input
          </Typography>
          
          <TextField
            ref={textFieldRef}
            fullWidth
            multiline
            rows={4}
            value={symptomText}
            onChange={(e) => setSymptomText(e.target.value)}
            placeholder="Describe your symptoms here... (e.g., 'I'm a 45 year old man with chest pain and shortness of breath')"
            variant="outlined"
            sx={{ mb: 2 }}
          />
          
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={isAnalyzing ? <CircularProgress size={20} /> : <Send />}
              onClick={handleAnalyzeSymptoms}
              disabled={isAnalyzing || !symptomText.trim()}
            >
              {isAnalyzing ? 'Analyzing...' : 'Analyze Symptoms'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Example Symptoms */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Try these examples:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {exampleSymptoms.map((example, index) => (
              <Chip
                key={index}
                label={example.length > 50 ? example.substring(0, 50) + '...' : example}
                onClick={() => handleExampleClick(example)}
                variant="outlined"
                clickable
                sx={{ mb: 1 }}
              />
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Results Display */}
      {results && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">
                Analysis Results
              </Typography>
              <Button
                startIcon={<VolumeUp />}
                onClick={handleSpeakResponse}
                size="small"
              >
                Speak Response
              </Button>
            </Box>

            {/* Risk Level */}
            <Box sx={{ mb: 3, textAlign: 'center' }}>
              <Chip
                icon={getRiskLevelIcon(results.risk_level)}
                label={`Risk Level: ${results.risk_level}`}
                color={getRiskLevelColor(results.risk_level)}
                size="large"
                sx={{ fontSize: '1.1rem', py: 2, px: 3 }}
              />
              {results.risk_probability && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Probability: {results.risk_probability}
                </Typography>
              )}
            </Box>

            {/* Response */}
            <Alert 
              severity={getRiskLevelColor(results.risk_level)} 
              sx={{ mb: 3, fontSize: '1.1rem' }}
            >
              {results.response}
            </Alert>

            {/* Recommendations */}
            {results.recommendations && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Recommendations:
                </Typography>
                
                <Grid container spacing={2}>
                  {results.recommendations.csv_recommendations && results.recommendations.csv_recommendations.length > 0 && (
                    <Grid item xs={12}>
                      <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                        <Typography variant="subtitle1" gutterBottom>
                          Medical Recommendations:
                        </Typography>
                        {results.recommendations.csv_recommendations.map((rec, index) => (
                          <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                              <Chip 
                                label={`Severity: ${rec.severity_level}`} 
                                color={rec.severity_level === 'High' ? 'error' : rec.severity_level === 'Medium' ? 'warning' : 'success'}
                                size="small"
                              />
                              <Chip 
                                label={`Urgency: ${rec.urgency}`} 
                                color={rec.urgency === 'Emergency' ? 'error' : 'info'}
                                size="small"
                              />
                            </Box>
                            <Typography variant="body2" sx={{ mb: 1, fontWeight: 'bold' }}>
                              Condition: {rec.condition}
                            </Typography>
                            <Typography variant="body2">
                              • {rec.recommendation}
                            </Typography>
                          </Box>
                        ))}
                      </Paper>
                    </Grid>
                  )}
                  
                  {results.recommendations.when_to_seek_help && (
                    <Grid item xs={12}>
                      <Paper sx={{ p: 2, bgcolor: 'warning.light', color: 'warning.contrastText' }}>
                        <Typography variant="subtitle1" gutterBottom>
                          When to Seek Help:
                        </Typography>
                        <Typography variant="body2">
                          {results.recommendations.when_to_seek_help}
                        </Typography>
                      </Paper>
                    </Grid>
                  )}
                </Grid>
              </Box>
            )}

            {/* Detected Symptoms */}
            {results.detected_symptoms && Object.keys(results.detected_symptoms).length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="subtitle2" gutterBottom>
                  Detected Symptoms:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {Object.entries(results.detected_symptoms).map(([symptom, value]) => (
                    <Chip
                      key={symptom}
                      label={`${symptom.replace('_', ' ')}: ${value}`}
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Emergency Contacts */}
      <Card sx={{ bgcolor: 'error.light', color: 'error.contrastText' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Emergency /> Emergency Contacts
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <Typography variant="h4" sx={{ textAlign: 'center', fontWeight: 'bold' }}>
                911
              </Typography>
              <Typography variant="body2" sx={{ textAlign: 'center' }}>
                Emergency Services
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="h6" sx={{ textAlign: 'center' }}>
                1-800-222-1222
              </Typography>
              <Typography variant="body2" sx={{ textAlign: 'center' }}>
                Poison Control
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="h6" sx={{ textAlign: 'center' }}>
                988
              </Typography>
              <Typography variant="body2" sx={{ textAlign: 'center' }}>
                Mental Health Crisis
              </Typography>
            </Grid>
          </Grid>
          
          <Typography variant="body2" sx={{ mt: 2, textAlign: 'center', fontWeight: 'bold' }}>
            For life-threatening emergencies, call 911 immediately
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
};

export default VoiceAssistant;