import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Divider
} from '@mui/material';
import { 
  BookOutlined, 
  CloudUploadOutlined, 
  AccessTimeOutlined, 
  DescriptionOutlined 
} from '@mui/icons-material';
import API from '../../services/api';

const FacultyDashboard = () => {
  const [stats, setStats] = useState({
    courses: 0,
    uploads: 0
  });
  const [recentUploads, setRecentUploads] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const coursesRes = await API.get('/courses/my-courses');
      const uploadsRes = await API.get('/content/my-uploads');
      
      setStats({
        courses: coursesRes.data.length,
        uploads: uploadsRes.data.length
      });

      setRecentUploads(uploadsRes.data.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    }
  };

  return (
    <DashboardLayout>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" color="text.primary">
          Faculty Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Welcome to your teaching portal
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card 
            elevation={0} 
            sx={{ 
              borderLeft: '4px solid #3b82f6',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
              borderRadius: 2,
              height: '100%'
            }}
          >
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
              <Box>
                <Typography variant="overline" fontWeight="bold" sx={{ color: '#3b82f6', letterSpacing: 1 }}>
                  My Assigned Courses
                </Typography>
                <Typography variant="h4" fontWeight="bold" color="text.primary">
                  {stats.courses}
                </Typography>
              </Box>
              <Box sx={{ color: 'rgba(59, 130, 246, 0.1)' }}>
                <BookOutlined sx={{ fontSize: 48, color: '#3b82f6', opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card 
            elevation={0} 
            sx={{ 
              borderLeft: '4px solid #10b981',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
              borderRadius: 2,
              height: '100%'
            }}
          >
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
              <Box>
                <Typography variant="overline" fontWeight="bold" sx={{ color: '#10b981', letterSpacing: 1 }}>
                  Total Uploads
                </Typography>
                <Typography variant="h4" fontWeight="bold" color="text.primary">
                  {stats.uploads}
                </Typography>
              </Box>
              <Box sx={{ color: 'rgba(16, 185, 129, 0.1)' }}>
                <CloudUploadOutlined sx={{ fontSize: 48, color: '#10b981', opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper 
        elevation={0} 
        sx={{ 
          borderRadius: 2, 
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
        }}
      >
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 1 }}>
          <AccessTimeOutlined color="primary" />
          <Typography variant="h6" fontWeight="bold" color="primary.main">
            Recent Uploads
          </Typography>
        </Box>
        
        {recentUploads.length > 0 ? (
          <List disablePadding>
            {recentUploads.map((upload, index) => (
              <React.Fragment key={upload._id}>
                <ListItem sx={{ py: 2, px: 3 }}>
                  <ListItemIcon>
                    <Box sx={{ bgcolor: 'rgba(59, 130, 246, 0.1)', p: 1, borderRadius: 1 }}>
                      <DescriptionOutlined sx={{ color: '#3b82f6' }} />
                    </Box>
                  </ListItemIcon>
                  <ListItemText 
                    primary={<Typography fontWeight="bold">{upload.title}</Typography>}
                    secondary={<Typography variant="body2" color="text.secondary">{upload.courseId?.title}</Typography>}
                  />
                  <Chip label={upload.fileType} size="small" sx={{ bgcolor: '#e2e8f0', fontWeight: 'bold' }} />
                </ListItem>
                {index < recentUploads.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        ) : (
          <Box sx={{ p: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', color: 'text.secondary' }}>
            <CloudUploadOutlined sx={{ fontSize: 64, color: '#cbd5e1', mb: 2 }} />
            <Typography variant="h6" color="text.primary" gutterBottom>
              You haven't uploaded any content yet.
            </Typography>
            <Typography variant="body2">
              Start sharing resources with your students using the Upload Content tab.
            </Typography>
          </Box>
        )}
      </Paper>
    </DashboardLayout>
  );
};

export default FacultyDashboard;
