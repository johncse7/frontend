import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Button,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  LinearProgress,
  Snackbar,
  Alert,
  Autocomplete
} from '@mui/material';
import { 
  CloudUploadOutlined, 
  DescriptionOutlined, 
  CheckCircleOutlined, 
  ErrorOutlineOutlined 
} from '@mui/icons-material';
import API from '../../services/api';

const UploadContent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    courseId: location.state?.selectedCourseId || '',
    title: '',
    description: '',
    fileType: 'PDF'
  });
  
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    fetchAllCourses();
  }, []);

  const fetchAllCourses = async () => {
    try {
      const { data } = await API.get('/courses');
      setCourses(data);
    } catch (error) {
      console.error('Failed to fetch courses', error);
      showToast('Failed to load courses. Please try again.', 'error');
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
  };

  const handleCloseToast = () => {
    setToast({ ...toast, show: false });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast('Please select a file to upload.', 'error');
      return;
    }

    setUploading(true);
    setProgress(0);

    const data = new FormData();
    data.append('file', file);
    data.append('courseId', formData.courseId);
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('fileType', formData.fileType);

    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(percentCompleted);
        }
      };

      await API.post('/content/upload', data, config);
      
      showToast('Content uploaded successfully!');
      
      setFormData({
        courseId: formData.courseId,
        title: '',
        description: '',
        fileType: 'PDF'
      });
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      setTimeout(() => {
        navigate('/faculty/my-uploads');
      }, 1500);

    } catch (error) {
      setProgress(0);
      showToast(error.response?.data?.message || 'Upload failed. Please try again.', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <DashboardLayout>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" color="text.primary">
          Upload Course Content
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Upload files and resources for your assigned courses
        </Typography>
      </Box>

      <Grid container sx={{ justifyContent: 'center' }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card elevation={0} sx={{ borderRadius: 3, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
            <Box sx={{ p: 3, borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ bgcolor: 'rgba(59, 130, 246, 0.1)', p: 1, borderRadius: 2 }}>
                <CloudUploadOutlined sx={{ color: '#3b82f6' }} />
              </Box>
              <Typography variant="h6" fontWeight="bold" color="primary.main">
                Upload New Resource
              </Typography>
            </Box>
            
            <CardContent sx={{ p: 4 }}>
              <Box component="form" onSubmit={handleSubmit}>
                <Box sx={{ mb: 4 }}>
                  <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1, color: 'text.primary' }}>
                    Select Course <Typography component="span" color="error">*</Typography>
                  </Typography>
                  {courses.length === 0 ? (
                    <Box sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: 1, color: 'text.secondary', border: '1px solid #e2e8f0' }}>
                      No courses available
                    </Box>
                  ) : (
                    <Autocomplete
                      options={courses}
                      getOptionLabel={(option) => `${option.code} - ${option.title}`}
                      value={courses.find(c => c._id === formData.courseId) || null}
                      onChange={(event, newValue) => {
                        setFormData({ ...formData, courseId: newValue ? newValue._id : '' });
                      }}
                      disabled={uploading}
                      renderInput={(params) => (
                        <TextField 
                          {...params} 
                          placeholder="-- Type to search course --" 
                          variant="outlined" 
                          required={!formData.courseId}
                        />
                      )}
                    />
                  )}
                </Box>

                <Grid container spacing={3} sx={{ mb: 4 }}>
                  <Grid size={{ xs: 12, md: 8 }}>
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1, color: 'text.primary' }}>
                      Content Title (Section) <Typography component="span" color="error">*</Typography>
                    </Typography>
                    <FormControl fullWidth required disabled={uploading}>
                      <Select
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        displayEmpty
                      >
                        <MenuItem value="" disabled>-- Select Section --</MenuItem>
                        {[
                          'CIS', 'LP', 'Timetable', 'Lecture / Content', 'Unitwise Q Bank',
                          'University Question Papers', 'Internal Test Question Papers',
                          'Quality of Internal Question Paper', 'Sample Internal Answer Sheets',
                          'Assignments / Class Test Questions', 'Sample Assignments',
                          'Course Beyond Syllabus', 'Student Roll List', 'Course End Survey', 'Other'
                        ].map(sec => <MenuItem key={sec} value={sec}>{sec}</MenuItem>)}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1, color: 'text.primary' }}>
                      Content Type <Typography component="span" color="error">*</Typography>
                    </Typography>
                    <FormControl fullWidth required disabled={uploading}>
                      <Select
                        name="fileType"
                        value={formData.fileType}
                        onChange={handleInputChange}
                      >
                        <MenuItem value="PDF">PDF Document</MenuItem>
                        <MenuItem value="Video">Video File</MenuItem>
                        <MenuItem value="PPT">PowerPoint</MenuItem>
                        <MenuItem value="DOC">Word Document</MenuItem>
                        <MenuItem value="ZIP">ZIP Archive</MenuItem>
                        <MenuItem value="Other">Other</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>

                <Box sx={{ mb: 4 }}>
                  <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1, color: 'text.primary' }}>
                    Description (Optional)
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Brief description of this material..."
                    disabled={uploading}
                  />
                </Box>

                <Box sx={{ mb: 4 }}>
                  <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1, color: 'text.primary' }}>
                    Upload File <Typography component="span" color="error">*</Typography>
                  </Typography>
                  <Box 
                    sx={{ 
                      position: 'relative',
                      border: '2px dashed',
                      borderColor: file ? 'primary.main' : '#cbd5e1',
                      bgcolor: file ? 'rgba(59, 130, 246, 0.05)' : '#f8fafc',
                      borderRadius: 2,
                      p: 4,
                      textAlign: 'center',
                      transition: 'all 0.3s'
                    }}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      style={{ 
                        position: 'absolute', 
                        top: 0, left: 0, width: '100%', height: '100%', 
                        opacity: 0, cursor: 'pointer' 
                      }}
                      required
                      disabled={uploading}
                    />
                    
                    {file ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'primary.main' }}>
                        <DescriptionOutlined sx={{ fontSize: 48, mb: 2 }} />
                        <Typography variant="subtitle1" fontWeight="bold">{file.name}</Typography>
                        <Typography variant="body2" color="text.secondary">{(file.size / (1024 * 1024)).toFixed(2)} MB</Typography>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'text.secondary' }}>
                        <CloudUploadOutlined sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
                        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>Click or drag file to this area to upload</Typography>
                        <Typography variant="body2">Support for a single or bulk upload. Strictly prohibit from uploading company data or other band files.</Typography>
                      </Box>
                    )}
                  </Box>
                </Box>

                {uploading && (
                  <Box sx={{ mb: 4 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" fontWeight="bold" color="primary.main">Uploading...</Typography>
                      <Typography variant="body2" fontWeight="bold" color="primary.main">{progress}%</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4 }} />
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 1 }}>
                      Please don't close this page while upload is in progress.
                    </Typography>
                  </Box>
                )}

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, pt: 3, borderTop: '1px solid #e2e8f0' }}>
                  <Button 
                    variant="text" 
                    color="inherit" 
                    onClick={() => navigate(-1)} 
                    disabled={uploading}
                    sx={{ fontWeight: 'bold', textTransform: 'none' }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    variant="contained" 
                    color="primary" 
                    disabled={uploading || !formData.courseId || !formData.title || !file}
                    startIcon={!uploading && <CloudUploadOutlined />}
                    sx={{ fontWeight: 'bold', textTransform: 'none', borderRadius: 2, px: 3 }}
                  >
                    {uploading ? 'Uploading...' : 'Upload Content'}
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Snackbar 
        open={toast.show} 
        autoHideDuration={4000} 
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseToast} 
          severity={toast.type} 
          sx={{ width: '100%', borderRadius: 2 }}
          icon={toast.type === 'success' ? <CheckCircleOutlined /> : <ErrorOutlineOutlined />}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </DashboardLayout>
  );
};

export default UploadContent;
