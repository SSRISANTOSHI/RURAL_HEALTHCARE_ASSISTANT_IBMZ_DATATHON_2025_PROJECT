import React from 'react';
import { Container, Typography, Paper, Box, Grid } from '@mui/material';
import { Visibility, Flag, Favorite } from '@mui/icons-material';

const MissionVision = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4, mb: 4, textAlign: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Typography variant="h3" gutterBottom>
          Mission & Vision
        </Typography>
        <Typography variant="h6">
          Empowering rural communities with accessible healthcare technology
        </Typography>
      </Paper>

      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 4, height: '100%', textAlign: 'center' }}>
            <Flag sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
            <Typography variant="h4" gutterBottom color="primary">
              Our Mission
            </Typography>
            <Typography variant="body1" paragraph>
              To provide immediate, accessible, and reliable healthcare guidance to rural communities through innovative AI technology and voice-first interfaces.
            </Typography>
            <Typography variant="body1" paragraph>
              We strive to bridge the healthcare gap by offering 24/7 symptom analysis and risk assessment, helping users make informed decisions about their health and when to seek medical attention.
            </Typography>
            <Typography variant="body1">
              Our mission is to save lives by ensuring that distance and resource limitations never prevent someone from receiving critical health guidance.
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 4, height: '100%', textAlign: 'center' }}>
            <Visibility sx={{ fontSize: 64, color: 'secondary.main', mb: 2 }} />
            <Typography variant="h4" gutterBottom color="secondary">
              Our Vision
            </Typography>
            <Typography variant="body1" paragraph>
              A world where every person, regardless of their geographic location, has access to intelligent healthcare guidance and support.
            </Typography>
            <Typography variant="body1" paragraph>
              We envision rural communities empowered with technology that understands their unique challenges and provides culturally sensitive, linguistically appropriate healthcare assistance.
            </Typography>
            <Typography variant="body1">
              Our vision extends to creating a global network of AI-powered healthcare assistants that work seamlessly with local healthcare systems to improve health outcomes worldwide.
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'primary.light', color: 'white' }}>
            <Favorite sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="h4" gutterBottom>
              Our Values
            </Typography>
            <Grid container spacing={3} sx={{ mt: 2 }}>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>Accessibility</Typography>
                <Typography variant="body2">Healthcare guidance should be available to everyone, everywhere</Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>Reliability</Typography>
                <Typography variant="body2">Accurate, evidence-based recommendations you can trust</Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>Empowerment</Typography>
                <Typography variant="body2">Enabling informed healthcare decisions in rural communities</Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default MissionVision;