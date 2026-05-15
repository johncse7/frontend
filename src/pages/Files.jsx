import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { 
  Box, 
  Button, 
  Typography, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  IconButton,
  TextField,
  Tooltip,
  Chip,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Grid,
  InputAdornment
} from '@mui/material';
import { 
  SearchOutlined, 
  CloudUploadOutlined, 
  DescriptionOutlined, 
  VisibilityOutlined, 
  DownloadOutlined, 
  DeleteOutlined 
} from '@mui/icons-material';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import FileUpload from '../components/files/FileUpload';
import FilePreview from '../components/files/FilePreview';

const Files = () => {
  const [files, setFiles] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filters, setFilters] = useState({
    course: '',
    semester: '',
    search: ''
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchFiles();
    fetchCourses();
  }, [filters]);

  const fetchFiles = async () => {
    try {
      const { data } = await API.get('/files', { params: filters });
      setFiles(data);
    } catch (error) {
      console.error('Error fetching files:', error);
    }
  };

  const fetchCourses = async () => {
    try {
      const { data } = await API.get('/courses');
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      try {
        await API.delete(`/files/${id}`);
        fetchFiles();
      } catch (error) {
        alert(error.response?.data?.message || 'Delete failed');
      }
    }
  };

  const handleDownload = (id, fileName) => {
    window.open(`${API.defaults.baseURL}/files/download/${id}`, '_blank');
  };

  const handlePreview = (file) => {
    setSelectedFile(file);
    setShowPreview(true);
  };

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" color="text.primary">
            File Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Browse and manage system files
          </Typography>
        </Box>
        {(user?.role === 'admin' || user?.role === 'faculty') && (
          <Button 
            variant="contained" 
            color="primary" 
            startIcon={<CloudUploadOutlined />}
            onClick={() => setShowUpload(true)}
            sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}
          >
            Upload File
          </Button>
        )}
      </Box>

      <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: 2, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              placeholder="Search files..."
              variant="outlined"
              size="small"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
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
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="course-filter-label">All Courses</InputLabel>
              <Select
                labelId="course-filter-label"
                value={filters.course}
                label="All Courses"
                onChange={(e) => setFilters({ ...filters, course: e.target.value })}
              >
                <MenuItem value=""><em>All Courses</em></MenuItem>
                {courses.map(course => (
                  <MenuItem key={course._id} value={course._id}>{course.title} ({course.code})</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="semester-filter-label">All Semesters</InputLabel>
              <Select
                labelId="semester-filter-label"
                value={filters.semester}
                label="All Semesters"
                onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
              >
                <MenuItem value=""><em>All Semesters</em></MenuItem>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                  <MenuItem key={sem} value={sem}>Semester {sem}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Button 
              fullWidth 
              variant="outlined" 
              color="inherit" 
              onClick={() => setFilters({ course: '', semester: '', search: '' })}
              sx={{ height: '100%', textTransform: 'none' }}
            >
              Reset Filters
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        <Table sx={{ minWidth: 650 }} aria-label="files table">
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>File Details</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Course</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Semester</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Uploaded By</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Date</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold', color: '#475569' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {files.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                  <DescriptionOutlined sx={{ fontSize: 48, color: '#cbd5e1', mb: 2 }} />
                  <Typography>No files found matching your criteria.</Typography>
                </TableCell>
              </TableRow>
            ) : (
              files.map((file) => (
                <TableRow
                  key={file._id}
                  sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: '#f8fafc' } }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box sx={{ bgcolor: 'rgba(59, 130, 246, 0.1)', p: 1, borderRadius: 1, display: 'flex' }}>
                        <DescriptionOutlined sx={{ color: '#3b82f6' }} />
                      </Box>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">{file.title}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {file.category} • {(file.fileSize / 1024 / 1024).toFixed(2)} MB
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip label={file.course?.title || 'N/A'} size="small" color="info" variant="outlined" />
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>Sem {file.semester}</TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{file.uploadedBy?.name || 'Unknown'}</TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{new Date(file.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Preview">
                      <IconButton 
                        color="primary" 
                        onClick={() => handlePreview(file)}
                        sx={{ mr: 1, bgcolor: 'rgba(59, 130, 246, 0.1)' }}
                      >
                        <VisibilityOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Download">
                      <IconButton 
                        color="success" 
                        onClick={() => handleDownload(file._id, file.fileName)}
                        sx={{ mr: 1, bgcolor: 'rgba(34, 197, 94, 0.1)' }}
                      >
                        <DownloadOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {(user?._id === file.uploadedBy?._id || user?.role === 'admin') && (
                      <Tooltip title="Delete">
                        <IconButton 
                          color="error" 
                          onClick={() => handleDelete(file._id)}
                          sx={{ bgcolor: 'rgba(239, 68, 68, 0.1)' }}
                        >
                          <DeleteOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <FileUpload 
        show={showUpload} 
        onHide={() => setShowUpload(false)} 
        onSuccess={() => {
          setShowUpload(false);
          fetchFiles();
        }}
        courses={courses}
      />

      <FilePreview
        show={showPreview}
        onHide={() => setShowPreview(false)}
        file={selectedFile}
      />
    </DashboardLayout>
  );
};

export default Files;
