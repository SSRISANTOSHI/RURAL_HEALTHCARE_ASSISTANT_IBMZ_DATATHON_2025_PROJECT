import React from 'react';
import { Container, Typography, Paper, Box, Grid, Card, CardContent } from '@mui/material';
import { LocalHospital, Psychology, VolumeUp } from '@mui/icons-material';

const About = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4, mb: 4, textAlign: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <LocalHospital sx={{ fontSize: 48, mb: 2 }} />
        <Typography variant="h3" gutterBottom>
          About Our Platform
        </Typography>
        <Typography variant="h6">
          Bridging healthcare gaps in rural communities through AI-powered voice assistance
        </Typography>
      </Paper>

      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Psychology sx={{ fontSize: 32, color: 'primary.main', mr: 2 }} />
                <Typography variant="h5">AI-Powered Analysis</Typography>
              </Box>
              <Typography variant="body1">
                Our platform uses advanced machine learning models trained on heart disease datasets to analyze symptoms and provide risk assessments. The system can identify potential cardiovascular issues and recommend appropriate actions.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <VolumeUp sx={{ fontSize: 32, color: 'primary.main', mr: 2 }} />
                <Typography variant="h5">Voice-First Design</Typography>
              </Box>
              <Typography variant="body1">
                Designed for accessibility, our voice-first interface allows users to describe symptoms naturally using speech. This is especially important for rural communities where literacy levels may vary.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
              Our Story
            </Typography>
            <Typography variant="body1" paragraph>
              Rural communities often face significant challenges in accessing quality healthcare. Limited medical facilities, long distances to hospitals, and shortage of healthcare professionals create barriers to timely medical intervention.
            </Typography>
            <Typography variant="body1" paragraph>
              Our Rural Healthcare Assistant was developed to address these challenges by providing immediate, AI-powered health guidance that can help users understand their symptoms and determine the urgency of their condition.
            </Typography>
            <Typography variant="body1">
              By combining machine learning with voice technology, we've created a tool that's accessible, easy to use, and potentially life-saving for rural communities worldwide.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default About;