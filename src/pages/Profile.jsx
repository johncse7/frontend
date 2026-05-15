import React, { useState, useRef } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { 
  Box, 
  Button, 
  Typography, 
  Paper, 
  Grid,
  TextField,
  Alert,
  Avatar,
  IconButton,
  CircularProgress,
  Chip,
  Divider
} from '@mui/material';
import { 
  SaveOutlined, 
  PhotoCamera, 
  CheckCircleOutlined,
  LockOutlined,
  PersonOutlined
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import API, { uploadImage } from '../services/api';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setStatus({ type: 'error', msg: 'New passwords do not match' });
      return;
    }

    setLoading(true);
    setStatus({ type: '', msg: '' });

    try {
      await API.put(`/users/profile/password`, passwords);
      setStatus({ type: 'success', msg: 'Password updated successfully' });
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (error) {
      setStatus({ type: 'error', msg: error.response?.data?.message || 'Update failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleProfilePicChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    setStatus({ type: '', msg: '' });

    try {
      const { secure_url } = await uploadImage(formData);
      const { data } = await API.put('/users/profile', { profilePic: secure_url });
      updateUser(data);
      setStatus({ type: 'success', msg: 'Profile picture updated successfully!' });
    } catch (error) {
      setStatus({ type: 'error', msg: error.response?.data?.message || 'Upload failed' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <DashboardLayout>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" color="text.primary">
          My Profile
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your account settings and preferences
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {/* Left Side: Avatar & Basic Info */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: 2, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
            <Box sx={{ position: 'relative', display: 'inline-block', mb: 3 }}>
              <Avatar 
                src={user?.profilePic} 
                sx={{ width: 140, height: 140, border: '4px solid #e2e8f0', bgcolor: '#f1f5f9' }}
              >
                {!user?.profilePic && <PersonOutlined sx={{ fontSize: 80, color: '#94a3b8' }} />}
              </Avatar>
              <IconButton
                color="primary"
                aria-label="upload picture"
                component="span"
                onClick={() => fileInputRef.current.click()}
                disabled={uploading}
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  bgcolor: 'white',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  '&:hover': { bgcolor: '#f8fafc' }
                }}
              >
                {uploading ? <CircularProgress size={24} /> : <PhotoCamera />}
              </IconButton>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleProfilePicChange} 
                style={{ display: 'none' }} 
                accept="image/*"
              />
            </Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              {user?.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {user?.email}
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Chip label={user?.role?.toUpperCase()} color="primary" sx={{ fontWeight: 'bold', letterSpacing: 1 }} />
            </Box>
          </Paper>
        </Grid>

        {/* Right Side: Password Change Form */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper elevation={0} sx={{ p: 4, borderRadius: 2, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <LockOutlined color="primary" />
              <Typography variant="h6" fontWeight="bold">
                Account Settings
              </Typography>
            </Box>
            <Divider sx={{ mb: 4 }} />

            <Box component="form" onSubmit={handlePasswordChange}>
              <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 3, color: 'text.secondary', textTransform: 'uppercase' }}>
                Change Password
              </Typography>

              {status.msg && (
                <Alert 
                  severity={status.type} 
                  icon={status.type === 'success' ? <CheckCircleOutlined /> : undefined}
                  sx={{ mb: 4, borderRadius: 2 }}
                >
                  {status.msg}
                </Alert>
              )}

              <TextField
                label="Current Password"
                type="password"
                fullWidth
                variant="outlined"
                value={passwords.current}
                onChange={e => setPasswords({...passwords, current: e.target.value})}
                required
                sx={{ mb: 3 }}
              />

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="New Password"
                    type="password"
                    fullWidth
                    variant="outlined"
                    value={passwords.new}
                    onChange={e => setPasswords({...passwords, new: e.target.value})}
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Confirm New Password"
                    type="password"
                    fullWidth
                    variant="outlined"
                    value={passwords.confirm}
                    onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                    required
                  />
                </Grid>
              </Grid>

              <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
                <Button 
                  type="submit" 
                  variant="contained" 
                  color="primary"
                  disabled={loading}
                  startIcon={!loading && <SaveOutlined />}
                  sx={{ py: 1.5, px: 4, borderRadius: 2, fontWeight: 'bold', textTransform: 'none' }}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Update Password'}
                </Button>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </DashboardLayout>
  );
};

export default Profile;
