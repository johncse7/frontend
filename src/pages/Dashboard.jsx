import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  LinearProgress,
  Paper,
  Divider
} from '@mui/material';
import { 
  DescriptionOutlined, 
  BookOutlined, 
  PeopleOutlined, 
  BusinessOutlined, 
  CloudUploadOutlined 
} from '@mui/icons-material';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [stats, setStats] = useState({
    files: 0,
    courses: 0,
    users: 0,
    departments: 0
  });

  const { user } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const promises = [API.get('/files'), API.get('/courses')];
        
        if (user?.role === 'admin') {
          promises.push(API.get('/users'));
          promises.push(API.get('/departments'));
        }

        const results = await Promise.all(promises);
        
        setStats({
          files: results[0]?.data?.length || 0,
          courses: results[1]?.data?.length || 0,
          users: user?.role === 'admin' ? results[2]?.data?.length : 0,
          departments: user?.role === 'admin' ? results[3]?.data?.length : 0
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    if (user) fetchStats();
  }, [user]);

  const statCards = [
    { title: 'Total Files', count: stats.files, icon: <DescriptionOutlined sx={{ fontSize: 40 }} />, color: '#3b82f6' },
    { title: 'Courses', count: stats.courses, icon: <BookOutlined sx={{ fontSize: 40 }} />, color: '#10b981' },
    { title: 'Users', count: stats.users, icon: <PeopleOutlined sx={{ fontSize: 40 }} />, color: '#0ea5e9' },
    { title: 'Departments', count: stats.departments, icon: <BusinessOutlined sx={{ fontSize: 40 }} />, color: '#f59e0b' },
  ];

  return (
    <DashboardLayout>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" color="text.primary">
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Overview of your system metrics
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
            <Card 
              elevation={0} 
              sx={{ 
                borderLeft: `4px solid ${stat.color}`,
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                borderRadius: 2,
                height: '100%'
              }}
            >
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
                <Box>
                  <Typography variant="overline" fontWeight="bold" sx={{ color: stat.color, letterSpacing: 1 }}>
                    {stat.title}
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="text.primary">
                    {stat.count}
                  </Typography>
                </Box>
                <Box sx={{ color: 'rgba(0,0,0,0.1)' }}>
                  {React.cloneElement(stat.icon, { sx: { fontSize: 48, color: stat.color, opacity: 0.8 } })}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper 
            elevation={0} 
            sx={{ 
              borderRadius: 2, 
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
              height: '100%'
            }}
          >
            <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #e2e8f0' }}>
              <Typography variant="h6" fontWeight="bold" color="primary.main">
                Recent Uploads
              </Typography>
            </Box>
            <Box sx={{ p: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', color: 'text.secondary' }}>
              <CloudUploadOutlined sx={{ fontSize: 64, color: '#cbd5e1', mb: 2 }} />
              <Typography variant="h6" color="text.primary" gutterBottom>
                Welcome to Course File Management System!
              </Typography>
              <Typography variant="body2">
                Use the navigation menu to manage files and courses.
              </Typography>
            </Box>
          </Paper>
        </Grid>
        
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper 
            elevation={0} 
            sx={{ 
              borderRadius: 2, 
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
              height: '100%'
            }}
          >
            <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #e2e8f0' }}>
              <Typography variant="h6" fontWeight="bold" color="primary.main">
                System Status
              </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" fontWeight="bold">Server Status</Typography>
                  <Typography variant="body2" fontWeight="bold" color="success.main">Online</Typography>
                </Box>
                <LinearProgress variant="determinate" value={100} color="success" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" fontWeight="bold">Storage</Typography>
                  <Typography variant="body2" fontWeight="bold" color="primary.main">Healthy (45%)</Typography>
                </Box>
                <LinearProgress variant="determinate" value={45} color="primary" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </DashboardLayout>
  );
};

export default Dashboard;
