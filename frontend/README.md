# Rural Healthcare Voice Assistant - Frontend

React.js frontend for the Rural Healthcare Voice Assistant, providing a modern, accessible, and voice-first user interface for rural healthcare guidance.

## 🚀 Features

- **Voice Recognition**: Browser-based speech-to-text using Web Speech API
- **Text-to-Speech**: Audio responses for accessibility
- **Responsive Design**: Mobile-first design optimized for rural devices
- **Multilingual Support**: English, Spanish, and French language options
- **Real-time Analysis**: Live symptom analysis with ML backend
- **Emergency Contacts**: Quick access to emergency services
- **Demo Mode**: Interactive demonstration of system capabilities

## 🛠️ Technology Stack

- **React 18**: Modern React with hooks and functional components
- **Material-UI**: Professional UI components and theming
- **Axios**: HTTP client for API communication
- **React Speech Recognition**: Browser speech recognition integration
- **React Router**: Client-side routing for SPA navigation

## 📦 Installation

### Prerequisites
- Node.js 16+ and npm
- Backend server running on http://localhost:5000

### Setup Steps

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Start development server**
   ```bash
   npm start
   ```

3. **Access the application**
   - Open http://localhost:3000 in your browser
   - Ensure backend is running on http://localhost:5000

## 🏗️ Project Structure

```
frontend/
├── public/
│   ├── index.html          # Main HTML template
│   └── manifest.json       # PWA manifest
├── src/
│   ├── components/
│   │   ├── VoiceAssistant.js    # Main voice interface
│   │   ├── EmergencyContacts.js # Emergency information
│   │   └── Demo.js              # System demonstration
│   ├── services/
│   │   └── api.js               # Backend API integration
│   ├── styles/
│   │   ├── index.css            # Global styles
│   │   └── App.css              # Component styles
│   ├── App.js              # Main application component
│   └── index.js            # React entry point
└── package.json            # Dependencies and scripts
```

## 🎤 Voice Features

### Speech Recognition
- **Browser Support**: Chrome, Edge, Safari (latest versions)
- **Languages**: English (en-US), Spanish (es-ES), French (fr-FR)
- **Continuous**: Single utterance mode for symptom description
- **Fallback**: Text input when speech recognition unavailable

### Text-to-Speech
- **Browser API**: Uses Web Speech Synthesis API
- **Voice Selection**: Automatic language-appropriate voice selection
- **Rate Control**: Optimized speaking rate for clarity
- **Accessibility**: Screen reader compatible

## 🌐 API Integration

### Backend Communication
```javascript
// Example API call
const result = await healthcareAPI.analyzeSymptoms({
  text: "I have chest pain and shortness of breath",
  language: "en"
});
```

### Error Handling
- Network error detection and user feedback
- Graceful degradation when backend unavailable
- Retry mechanisms for failed requests
- User-friendly error messages

## 📱 Responsive Design

### Mobile Optimization
- **Touch Targets**: Large buttons for easy interaction
- **Voice-First**: Microphone prominently featured
- **Readable Text**: Optimized font sizes and contrast
- **Offline Indicators**: Clear connection status

### Accessibility Features
- **ARIA Labels**: Screen reader support
- **Keyboard Navigation**: Full keyboard accessibility
- **High Contrast**: Support for high contrast mode
- **Reduced Motion**: Respects user motion preferences

## 🎨 Theming and Styling

### Material-UI Theme
```javascript
const theme = createTheme({
  palette: {
    primary: { main: '#667eea' },
    secondary: { main: '#764ba2' },
    error: { main: '#ff4757' },
    warning: { main: '#ff9800' },
    success: { main: '#4caf50' }
  }
});
```

### Custom Components
- **Risk Level Indicators**: Color-coded severity levels
- **Voice Recording Animation**: Visual feedback during recording
- **Emergency Alerts**: Prominent emergency contact display
- **Loading States**: Smooth loading animations

## 🔧 Configuration

### Environment Variables
Create `.env` file in frontend directory:
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ENVIRONMENT=development
```

### Build Configuration
```bash
# Development build
npm start

# Production build
npm run build

# Test suite
npm test
```

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Deployment Options
- **Static Hosting**: Netlify, Vercel, GitHub Pages
- **CDN**: CloudFront, CloudFlare
- **Container**: Docker with nginx
- **Mobile**: Cordova/PhoneGap wrapper for mobile apps

## 🧪 Testing

### Component Testing
```bash
npm test
```

### Manual Testing Checklist
- [ ] Voice recognition works in supported browsers
- [ ] Text input accepts symptom descriptions
- [ ] API communication functions properly
- [ ] Emergency contacts display correctly
- [ ] Responsive design works on mobile devices
- [ ] Accessibility features function properly

## 🔍 Troubleshooting

### Common Issues

**Voice Recognition Not Working**
- Check browser compatibility (Chrome/Edge recommended)
- Ensure microphone permissions granted
- Verify HTTPS connection (required for speech API)

**API Connection Errors**
- Verify backend server is running on port 5000
- Check CORS configuration in backend
- Confirm network connectivity

**Mobile Display Issues**
- Test on actual devices, not just browser dev tools
- Verify touch targets are appropriately sized
- Check viewport meta tag configuration

## 📊 Performance

### Optimization Features
- **Code Splitting**: Lazy loading of components
- **Bundle Analysis**: Webpack bundle analyzer
- **Caching**: Service worker for offline capability
- **Compression**: Gzip compression for production

### Performance Metrics
- **First Contentful Paint**: < 2 seconds
- **Time to Interactive**: < 3 seconds
- **Bundle Size**: < 500KB gzipped
- **Lighthouse Score**: > 90

## 🔐 Security

### Security Measures
- **Input Validation**: Client-side input sanitization
- **HTTPS Only**: Secure communication required
- **No Data Storage**: No persistent user data storage
- **CSP Headers**: Content Security Policy implementation

## 🌍 Internationalization

### Language Support
- **English**: Primary language with full features
- **Spanish**: Translated UI and voice support
- **French**: Translated UI and voice support

### Adding New Languages
1. Add language option to language selector
2. Update speech recognition language codes
3. Add translations for UI text
4. Test voice recognition in new language

## 📈 Analytics and Monitoring

### Usage Analytics
- **Error Tracking**: Client-side error reporting
- **Performance Monitoring**: Core Web Vitals tracking
- **User Interactions**: Voice vs text input usage
- **Accessibility Metrics**: Screen reader usage

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create feature branch
3. Implement changes with tests
4. Ensure accessibility compliance
5. Submit pull request

### Code Standards
- **ESLint**: JavaScript linting
- **Prettier**: Code formatting
- **Accessibility**: WCAG 2.1 AA compliance
- **Testing**: Component and integration tests

---

**Built for rural communities with ❤️**