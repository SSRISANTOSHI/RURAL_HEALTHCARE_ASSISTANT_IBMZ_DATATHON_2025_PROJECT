import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Alert,
  Grid,
  Chip,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import {
  PlayArrow,
  ExpandMore,
  Home,
  Science,
  Assessment,
  Timeline
} from '@mui/icons-material';
import { healthcareAPI } from '../services/api';

const Demo = () => {
  const [demoData, setDemoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [runningDemo, setRunningDemo] = useState(null);

  useEffect(() => {
    fetchDemoData();
  }, []);

  const fetchDemoData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await healthcareAPI.getDemo();
      setDemoData(data);
    } catch (error) {
      setError('Failed to load demo data. Please try again.');
      console.error('Error fetching demo data:', error);
    } finally {
      setLoading(false);
    }
  };

  const runIndividualDemo = async (demoInput, index) => {
    setRunningDemo(index);
    
    try {
      const result = await healthcareAPI.analyzeSymptoms({
        text: demoInput,
        language: 'en'
      });
      
      // Update the demo data with the new result
      const updatedDemoData = { ...demoData };
      if (updatedDemoData.demo_results) {
        updatedDemoData.demo_results[index] = {
          input: demoInput,
          analysis: result
        };
        setDemoData(updatedDemoData);
      }
      
      // Speak the response
      await healthcareAPI.textToSpeech(result.response, 'en');
      
    } catch (error) {
      setError(`Failed to run demo ${index + 1}: ${error.message}`);
    } finally {
      setRunningDemo(null);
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

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading demo...
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Paper 
        elevation={3} 
        sx={{ 
          p: 4, 
          mb: 4, 
          textAlign: 'center', 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
          color: 'white' 
        }}
      >
        <Science sx={{ fontSize: 48, mb: 2 }} />
        <Typography variant="h1" gutterBottom>
          System Demo
        </Typography>
        <Typography variant="h6">
          Interactive demonstration of the Rural Healthcare Voice Assistant
        </Typography>
      </Paper>

      {/* Navigation */}
      <Box sx={{ mb: 3, textAlign: 'center' }}>
        <Button
          variant="outlined"
          startIcon={<Home />}
          href="/"
          sx={{ mr: 2 }}
        >
          Back to Assistant
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* System Overview */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Assessment />
            System Overview
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                <Typography variant="h6" gutterBottom>
                  Machine Learning Model
                </Typography>
                <Typography variant="body2">
                  Random Forest Classifier trained on heart disease datasets with ~85% accuracy
                </Typography>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'secondary.light', color: 'secondary.contrastText' }}>
                <Typography variant="h6" gutterBottom>
                  Voice Processing
                </Typography>
                <Typography variant="body2">
                  Speech-to-Text and Text-to-Speech integration for voice-first interaction
                </Typography>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.light', color: 'success.contrastText' }}>
                <Typography variant="h6" gutterBottom>
                  Risk Assessment
                </Typography>
                <Typography variant="body2">
                  Three-tier risk classification: HIGH, MODERATE, and LOW with recommendations
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Demo Results */}
      {demoData?.demo_results && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Timeline />
              Demo Scenarios
            </Typography>
            
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              These scenarios demonstrate how the system analyzes different symptom presentations and provides appropriate recommendations.
            </Typography>

            {demoData.demo_results.map((demo, index) => (
              <Accordion key={index} sx={{ mb: 2 }}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                    <Typography variant="h6">
                      Scenario {index + 1}
                    </Typography>
                    {demo.analysis && (
                      <Chip
                        label={demo.analysis.risk_level}
                        color={getRiskLevelColor(demo.analysis.risk_level)}
                        size="small"
                      />
                    )}
                    <Box sx={{ flexGrow: 1 }} />
                    <Button
                      size="small"
                      startIcon={runningDemo === index ? <CircularProgress size={16} /> : <PlayArrow />}
                      onClick={(e) => {
                        e.stopPropagation();
                        runIndividualDemo(demo.input, index);
                      }}
                      disabled={runningDemo === index}
                    >
                      {runningDemo === index ? 'Running...' : 'Run Demo'}
                    </Button>
                  </Box>
                </AccordionSummary>
                
                <AccordionDetails>
                  <Grid container spacing={3}>
                    {/* Input */}
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                        Patient Input:
                      </Typography>
                      <Paper sx={{ p: 2, bgcolor: 'grey.100' }}>
                        <Typography variant="body1">
                          "{demo.input}"
                        </Typography>
                      </Paper>
                    </Grid>
                    
                    {/* Analysis Results */}
                    <Grid item xs={12} md={6}>
                      {demo.analysis ? (
                        <>
                          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                            System Analysis:
                          </Typography>
                          
                          {/* Risk Level */}
                          <Box sx={{ mb: 2 }}>
                            <Chip
                              label={`Risk Level: ${demo.analysis.risk_level}`}
                              color={getRiskLevelColor(demo.analysis.risk_level)}
                              sx={{ mb: 1 }}
                            />
                            {demo.analysis.risk_probability && (
                              <Typography variant="body2" color="text.secondary">
                                Probability: {demo.analysis.risk_probability}
                              </Typography>
                            )}
                          </Box>
                          
                          {/* Response */}
                          <Alert severity={getRiskLevelColor(demo.analysis.risk_level)} sx={{ mb: 2 }}>
                            {demo.analysis.response}
                          </Alert>
                          
                          {/* Recommendations */}
                          {demo.analysis.recommendations?.self_care && (
                            <Box>
                              <Typography variant="subtitle2" gutterBottom>
                                Recommendations:
                              </Typography>
                              <List dense>
                                {demo.analysis.recommendations.self_care.map((care, careIndex) => (
                                  <ListItem key={careIndex} sx={{ py: 0 }}>
                                    <ListItemText 
                                      primary={`• ${care}`}
                                      primaryTypographyProps={{ variant: 'body2' }}
                                    />
                                  </ListItem>
                                ))}
                              </List>
                            </Box>
                          )}
                          
                          {/* Detected Symptoms */}
                          {demo.analysis.detected_symptoms && Object.keys(demo.analysis.detected_symptoms).length > 0 && (
                            <Box sx={{ mt: 2 }}>
                              <Typography variant="subtitle2" gutterBottom>
                                Detected Symptoms:
                              </Typography>
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {Object.entries(demo.analysis.detected_symptoms).map(([symptom, value]) => (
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
                        </>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Click "Run Demo" to see the analysis results
                        </Typography>
                      )}
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Technical Details */}
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Technical Implementation
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Machine Learning Pipeline
              </Typography>
              <List>
                <ListItem>
                  <ListItemText 
                    primary="Data Processing"
                    secondary="Heart disease datasets with clinical features"
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Feature Engineering"
                    secondary="Symptom mapping and clinical indicator extraction"
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Model Training"
                    secondary="Random Forest with balanced class weights"
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Risk Calculation"
                    secondary="Probability-based three-tier classification"
                  />
                </ListItem>
              </List>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                System Architecture
              </Typography>
              <List>
                <ListItem>
                  <ListItemText 
                    primary="Frontend"
                    secondary="React.js with Material-UI and speech recognition"
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Backend"
                    secondary="Flask API with ML model integration"
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Voice Processing"
                    secondary="Web Speech API and IBM Watson integration"
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Deployment"
                    secondary="Containerized for rural healthcare environments"
                  />
                </ListItem>
              </List>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Demo;