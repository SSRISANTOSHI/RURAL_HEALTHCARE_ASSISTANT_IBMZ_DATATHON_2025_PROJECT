import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  TextField,
  CircularProgress
} from '@mui/material';
import {
  LocalHospital as Emergency,
  Phone,
  LocationOn,
  Warning,
  Info,
  Home,
  Healing
} from '@mui/icons-material';
import { healthcareAPI } from '../services/api';

const EmergencyContacts = () => {
  const [emergencyData, setEmergencyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userLocation, setUserLocation] = useState('');

  useEffect(() => {
    fetchEmergencyContacts();
  }, []);

  const fetchEmergencyContacts = async (location = null) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await healthcareAPI.getEmergencyContacts(location);
      setEmergencyData(data);
    } catch (error) {
      setError('Failed to load emergency contacts. Please try again.');
      console.error('Error fetching emergency contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLocationSubmit = () => {
    if (userLocation.trim()) {
      fetchEmergencyContacts(userLocation.trim());
    }
  };

  const handleCallEmergency = (number) => {
    if (window.confirm(`Call ${number}?`)) {
      window.location.href = `tel:${number}`;
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading emergency contacts...
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper 
        elevation={3} 
        sx={{ 
          p: 4, 
          mb: 4, 
          textAlign: 'center', 
          background: 'linear-gradient(135deg, #ff4757 0%, #c44569 100%)', 
          color: 'white' 
        }}
      >
        <Emergency sx={{ fontSize: 48, mb: 2 }} />
        <Typography variant="h4" gutterBottom>
          Emergency Contacts
        </Typography>
        <Typography variant="h6">
          Important numbers for rural healthcare emergencies
        </Typography>
      </Paper>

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

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Find Local Resources
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              fullWidth
              label="Enter your location (city, state)"
              value={userLocation}
              onChange={(e) => setUserLocation(e.target.value)}
              placeholder="e.g., Rural County, State"
              variant="outlined"
            />
            <Button
              variant="contained"
              onClick={handleLocationSubmit}
              startIcon={<LocationOn />}
            >
              Search
            </Button>
          </Box>
        </CardContent>
      </Card>

      {emergencyData && (
        <>
          <Card sx={{ mb: 3, bgcolor: 'error.light' }}>
            <CardContent>
              <Typography variant="h5" gutterBottom sx={{ color: 'error.contrastText', fontWeight: 'bold' }}>
                🚨 IMMEDIATE EMERGENCY
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h2" sx={{ color: 'error.contrastText', fontWeight: 'bold' }}>
                      911
                    </Typography>
                    <Typography variant="h6" sx={{ color: 'error.contrastText' }}>
                      Emergency Services
                    </Typography>
                    <Button
                      variant="contained"
                      color="error"
                      size="large"
                      startIcon={<Phone />}
                      onClick={() => handleCallEmergency('911')}
                      sx={{ mt: 1, bgcolor: 'white', color: 'error.main' }}
                    >
                      CALL NOW
                    </Button>
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={8}>
                  <Typography variant="body1" sx={{ color: 'error.contrastText', mb: 2 }}>
                    <strong>Call 911 immediately if you experience:</strong>
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon>
                        <Warning sx={{ color: 'error.contrastText' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Severe chest pain or pressure"
                        sx={{ color: 'error.contrastText' }}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <Warning sx={{ color: 'error.contrastText' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Difficulty breathing or shortness of breath"
                        sx={{ color: 'error.contrastText' }}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <Warning sx={{ color: 'error.contrastText' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Loss of consciousness or severe dizziness"
                        sx={{ color: 'error.contrastText' }}
                      />
                    </ListItem>
                  </List>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Phone sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h4" color="primary" gutterBottom>
                    {emergencyData.poison_control}
                  </Typography>
                  <Typography variant="h6" gutterBottom>
                    Poison Control Center
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    24/7 emergency poison information
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<Phone />}
                    onClick={() => handleCallEmergency(emergencyData.poison_control)}
                  >
                    Call Poison Control
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Healing sx={{ fontSize: 40, color: 'secondary.main', mb: 1 }} />
                  <Typography variant="h4" color="secondary" gutterBottom>
                    {emergencyData.mental_health_crisis}
                  </Typography>
                  <Typography variant="h6" gutterBottom>
                    Mental Health Crisis
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    24/7 crisis counseling support
                  </Typography>
                  <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<Phone />}
                    onClick={() => handleCallEmergency(emergencyData.mental_health_crisis)}
                  >
                    Call Crisis Line
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Info sx={{ mr: 1, verticalAlign: 'middle' }} />
                General Emergency Advice
              </Typography>
              <List>
                {emergencyData.general_advice?.map((advice, index) => (
                  <ListItem key={index}>
                    <ListItemText primary={advice} />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </>
      )}
    </Container>
  );
};

export default EmergencyContacts;