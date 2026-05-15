import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  CardActions,
  Typography, 
  Button,
  Chip,
  CircularProgress
} from '@mui/material';
import { 
  BookOutlined, 
  CloudUploadOutlined, 
  ArrowForwardOutlined,
  RemoveRedEyeOutlined
} from '@mui/icons-material';
import API from '../../services/api';

const FacultyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    try {
      const { data } = await API.get('/courses/my-courses');
      setCourses(data);
    } catch (error) {
      console.error('Failed to fetch assigned courses', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" color="text.primary">
            My Assigned Courses
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Select a course to view or upload content.
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<CloudUploadOutlined />}
          onClick={() => navigate('/faculty/upload')}
          sx={{ borderRadius: 2, textTransform: 'none', px: 3, py: 1 }}
        >
          Upload New Content
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
          <CircularProgress />
        </Box>
      ) : courses.length === 0 ? (
        <Card elevation={0} sx={{ textAlign: 'center', p: 8, borderRadius: 2, border: '1px dashed #cbd5e1' }}>
          <Box sx={{ bgcolor: '#f1f5f9', borderRadius: '50%', display: 'inline-flex', p: 3, mb: 3 }}>
            <BookOutlined sx={{ fontSize: 64, color: '#94a3b8' }} />
          </Box>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            No Courses Assigned
          </Typography>
          <Typography color="text.secondary">
            You haven't been assigned to any courses yet. Please contact the administrator.
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {courses.map(course => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={course._id}>
              <Card 
                elevation={0}
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  borderRadius: 3,
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1, p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                    <Box sx={{ bgcolor: 'rgba(59, 130, 246, 0.1)', p: 1.5, borderRadius: 2 }}>
                      <BookOutlined sx={{ color: '#3b82f6', fontSize: 28 }} />
                    </Box>
                    <Chip 
                      label={course.code} 
                      size="small" 
                      sx={{ bgcolor: '#f1f5f9', fontWeight: 'bold', color: '#475569', letterSpacing: 1 }} 
                    />
                  </Box>
                  
                  <Typography 
                    variant="h6" 
                    fontWeight="bold" 
                    sx={{ 
                      mb: 1, 
                      display: '-webkit-box', 
                      WebkitLineClamp: 2, 
                      WebkitBoxOrient: 'vertical', 
                      overflow: 'hidden',
                      height: 56
                    }}
                  >
                    {course.title}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary">
                    Semester {course.semester} • {course.department?.name || 'Department N/A'}
                  </Typography>
                </CardContent>
                
                <CardActions sx={{ p: 2, pt: 0, borderTop: '1px solid #f1f5f9', display: 'flex', gap: 1 }}>
                  <Button 
                    variant="text" 
                    color="primary" 
                    fullWidth 
                    startIcon={<RemoveRedEyeOutlined />}
                    onClick={() => navigate(`/courses/${course._id}`)}
                    sx={{ textTransform: 'none', fontWeight: 'bold' }}
                  >
                    Details
                  </Button>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    fullWidth 
                    endIcon={<ArrowForwardOutlined />}
                    onClick={() => navigate('/faculty/upload', { state: { selectedCourseId: course._id } })}
                    sx={{ textTransform: 'none', fontWeight: 'bold', borderRadius: 2 }}
                  >
                    Upload
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </DashboardLayout>
  );
};

export default FacultyCourses;
