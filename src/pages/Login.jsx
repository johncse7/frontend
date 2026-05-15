import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  TextField, 
  Button, 
  Alert, 
  CircularProgress, 
  InputAdornment, 
  Paper,
  Tabs,
  Tab
} from '@mui/material';
import { EmailOutlined, LockOutlined, SchoolOutlined, AdminPanelSettingsOutlined } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [tabIndex, setTabIndex] = useState(0); // 0 = Faculty, 1 = Admin
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, facultyLogin } = useAuth();
  const navigate = useNavigate();

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
    setError('');
    setEmail('');
    setPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (tabIndex === 0) {
        // Faculty Login
        const response = await facultyLogin(email, password);
        if (response.success) {
          navigate('/faculty/dashboard');
        } else {
          setError(response.message);
        }
      } else {
        // Admin Login
        const response = await login(email, password);
        if (response.success) {
          navigate('/dashboard');
        } else {
          setError(response.message);
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box 
      sx={{ 
        width: '100vw', 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundImage: `linear-gradient(rgba(10, 25, 41, 0.6), rgba(10, 25, 41, 0.8)), url('/images/faculty-bg.png')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        m: 0, 
        p: 2 
      }}
    >
      <Paper 
        elevation={24} 
        sx={{ 
          width: '100%', 
          maxWidth: 480, 
          borderRadius: 4,
          overflow: 'hidden',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)'
        }}
      >
        <Box sx={{ bgcolor: 'primary.main', p: 3, textAlign: 'center', color: 'white' }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
            {tabIndex === 0 ? <SchoolOutlined sx={{ fontSize: 40 }} /> : <AdminPanelSettingsOutlined sx={{ fontSize: 40 }} />}
          </Box>
          <Typography variant="h5" fontWeight="bold">
            {tabIndex === 0 ? 'Faculty Portal' : 'Admin Portal'}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8, mt: 0.5 }}>
            Course File Management System
          </Typography>
        </Box>

        <Box sx={{ px: 4, pt: 3, pb: 4 }}>
          {/* Tabs for switching between Faculty and Admin */}
          <Tabs 
            value={tabIndex} 
            onChange={handleTabChange} 
            variant="fullWidth" 
            sx={{ mb: 4, borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab 
              icon={<SchoolOutlined />} 
              iconPosition="start" 
              label="Faculty" 
              sx={{ fontWeight: 'bold', textTransform: 'none' }}
            />
            <Tab 
              icon={<AdminPanelSettingsOutlined />} 
              iconPosition="start" 
              label="Admin" 
              sx={{ fontWeight: 'bold', textTransform: 'none' }} 
            />
          </Tabs>

          <Box sx={{ mb: 3, textAlign: 'center' }}>
            <Typography variant="h6" fontWeight="bold" color="text.primary">
              Sign In
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              variant="outlined"
              sx={{ mb: 2 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlined color="action" />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2 }
                }
              }}
            />
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              variant="outlined"
              sx={{ mb: 4 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined color="action" />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2 }
                }
              }}
            />
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              disabled={loading}
              sx={{ 
                py: 1.5, 
                borderRadius: 2,
                fontSize: '1rem',
                fontWeight: 'bold',
                textTransform: 'none',
                boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)',
                '&:hover': {
                  boxShadow: '0 6px 20px rgba(0,118,255,0.23)'
                }
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Secure Login'}
            </Button>
            
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default Login;
