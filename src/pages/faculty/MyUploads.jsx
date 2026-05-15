import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { 
  Box, 
  Grid, 
  Card, 
  Typography, 
  Button,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Dialog,
  DialogContent,
  DialogActions,
  CircularProgress
} from '@mui/material';
import { 
  SearchOutlined, 
  FilterListOutlined, 
  DescriptionOutlined, 
  OpenInNewOutlined, 
  DeleteOutlined 
} from '@mui/icons-material';
import API from '../../services/api';

const MyUploads = () => {
  const [uploads, setUploads] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [contentToDelete, setContentToDelete] = useState(null);

  useEffect(() => {
    fetchCourses();
    fetchUploads();
  }, []);

  const fetchCourses = async () => {
    try {
      const { data } = await API.get('/courses/my-courses');
      setCourses(data);
    } catch (error) {
      console.error('Failed to fetch courses', error);
    }
  };

  const fetchUploads = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/content/my-uploads');
      setUploads(data);
    } catch (error) {
      console.error('Failed to fetch uploads', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!contentToDelete) return;
    
    try {
      await API.delete(`/content/${contentToDelete._id}`);
      setUploads(uploads.filter(u => u._id !== contentToDelete._id));
      setShowDeleteModal(false);
      setContentToDelete(null);
    } catch (error) {
      alert(error.response?.data?.message || 'Delete failed');
    }
  };

  const confirmDelete = (content) => {
    setContentToDelete(content);
    setShowDeleteModal(true);
  };

  const filteredUploads = uploads.filter(upload => {
    const matchesSearch = upload.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = filterCourse ? upload.courseId?._id === filterCourse : true;
    return matchesSearch && matchesCourse;
  });

  return (
    <DashboardLayout>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" color="text.primary">
          My Uploaded Content
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage all the resources you have uploaded
        </Typography>
      </Box>

      <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: 2, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              placeholder="Search uploads by title..."
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlined />
                    </InputAdornment>
                  ),
                }
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="course-filter-label">All Courses</InputLabel>
              <Select
                labelId="course-filter-label"
                value={filterCourse}
                label="All Courses"
                onChange={(e) => setFilterCourse(e.target.value)}
                startAdornment={
                  <InputAdornment position="start">
                    <FilterListOutlined />
                  </InputAdornment>
                }
              >
                <MenuItem value=""><em>All Courses</em></MenuItem>
                {courses.map(course => (
                  <MenuItem key={course._id} value={course._id}>
                    {course.code} - {course.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        <Table sx={{ minWidth: 650 }} aria-label="uploads table">
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569', width: '35%' }}>Content Title</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Course</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Type</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Date Uploaded</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold', color: '#475569' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : filteredUploads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                  <DescriptionOutlined sx={{ fontSize: 48, color: '#cbd5e1', mb: 2 }} />
                  <Typography variant="h6" color="text.primary" gutterBottom>No uploads found</Typography>
                  <Typography variant="body2">Try adjusting your search or filter.</Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredUploads.map(upload => (
                <TableRow
                  key={upload._id}
                  sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: '#f8fafc' } }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box sx={{ bgcolor: 'rgba(59, 130, 246, 0.1)', p: 1, borderRadius: 1, display: 'flex' }}>
                        <DescriptionOutlined sx={{ color: '#3b82f6' }} />
                      </Box>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">{upload.title}</Typography>
                        {upload.description && (
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {upload.description}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip label={upload.courseId?.code || 'Unknown Course'} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Chip label={upload.fileType} size="small" sx={{ bgcolor: '#e2e8f0', fontWeight: 'bold', letterSpacing: 1 }} />
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                    {new Date(upload.uploadedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton 
                      color="primary" 
                      href={upload.fileUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      title="View File"
                      sx={{ mr: 1, bgcolor: 'rgba(59, 130, 246, 0.1)' }}
                    >
                      <OpenInNewOutlined fontSize="small" />
                    </IconButton>
                    <IconButton 
                      color="error" 
                      onClick={() => confirmDelete(upload)}
                      title="Delete File"
                      sx={{ bgcolor: 'rgba(239, 68, 68, 0.1)' }}
                    >
                      <DeleteOutlined fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onClose={() => setShowDeleteModal(false)} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
        <DialogContent sx={{ textAlign: 'center', pt: 5, pb: 2 }}>
          <DeleteOutlined sx={{ fontSize: 64, color: '#ef4444', mb: 2 }} />
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Delete Content?
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Are you sure you want to delete <strong>{contentToDelete?.title}</strong>?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            This action cannot be undone and will permanently remove the file from cloud storage.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 4, px: 3, gap: 2 }}>
          <Button 
            variant="outlined" 
            color="inherit" 
            onClick={() => setShowDeleteModal(false)}
            sx={{ fontWeight: 'bold', textTransform: 'none', borderRadius: 2, flex: 1 }}
          >
            Cancel
          </Button>
          <Button 
            variant="contained" 
            color="error" 
            onClick={handleDelete}
            sx={{ fontWeight: 'bold', textTransform: 'none', borderRadius: 2, flex: 1 }}
          >
            Yes, Delete It
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardLayout>
  );
};

export default MyUploads;
