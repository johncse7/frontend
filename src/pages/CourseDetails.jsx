import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tooltip,
  Chip,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  LinearProgress
} from '@mui/material';
import { 
  ArrowBack, 
  CloudUploadOutlined, 
  EditOutlined, 
  DescriptionOutlined, 
  CheckCircleOutlined, 
  AccessTimeOutlined, 
  ErrorOutlineOutlined,
  DownloadOutlined
} from '@mui/icons-material';
import API from '../services/api';

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showEditModal, setShowEditModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [currentSection, setCurrentSection] = useState(null);
  
  // Form states
  const [editData, setEditData] = useState({ assignedTo: '', status: '', remarks: '' });
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchCourseDetails();
  }, [id]);

  const fetchCourseDetails = async () => {
    try {
      const { data } = await API.get(`/courses/${id}`);
      setCourse(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      alert('Failed to fetch course details');
    }
  };

  const handleEditClick = (section) => {
    setCurrentSection(section);
    setEditData({
      assignedTo: section.assignedTo || '',
      status: section.status || 'Pending',
      remarks: section.remarks || ''
    });
    setShowEditModal(true);
  };

  const handleUploadClick = (section) => {
    setCurrentSection(section);
    setShowUploadModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/courses/${id}/sections/${currentSection._id}`, editData);
      setShowEditModal(false);
      fetchCourseDetails();
    } catch (error) {
      alert('Update failed');
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile) return alert('Please select a file');

    const formData = new FormData();
    formData.append('file', uploadFile);

    setUploading(true);
    try {
      await API.post(`/courses/${id}/sections/${currentSection._id}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowUploadModal(false);
      setUploadFile(null);
      fetchCourseDetails();
    } catch (error) {
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const getStatusChip = (status) => {
    switch (status) {
      case 'Uploaded': 
        return <Chip icon={<AccessTimeOutlined fontSize="small" />} label="Uploaded" color="info" size="small" />;
      case 'Reviewed': 
        return <Chip icon={<CheckCircleOutlined fontSize="small" />} label="Reviewed" color="success" size="small" />;
      default: 
        return <Chip icon={<ErrorOutlineOutlined fontSize="small" />} label="Pending" color="warning" size="small" />;
    }
  };

  if (loading) return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography variant="h6" color="text.secondary">Loading Course Details...</Typography>
      </Box>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <IconButton 
          onClick={() => navigate('/courses')} 
          sx={{ bgcolor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}
        >
          <ArrowBack color="action" />
        </IconButton>
        <Box>
          <Typography variant="h4" fontWeight="bold" color="text.primary">
            {course.title}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {course.code} | Semester {course.semester} | {course.department?.name}
          </Typography>
        </Box>
      </Box>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #e2e8f0', bgcolor: 'white' }}>
          <Typography variant="h6" fontWeight="bold">
            Course File Sections
          </Typography>
        </Box>
        <Table sx={{ minWidth: 650 }} aria-label="sections table">
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569', width: 50 }}>#</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Section Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Assigned Faculty</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>File</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold', color: '#475569' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {course.sections.map((section, index) => (
              <TableRow
                key={section._id}
                sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: '#f8fafc' } }}
              >
                <TableCell sx={{ color: 'text.secondary' }}>{index + 1}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>{section.sectionName}</TableCell>
                <TableCell>{section.assignedTo || 'N/A'}</TableCell>
                <TableCell>{getStatusChip(section.status)}</TableCell>
                <TableCell>
                  {section.fileUrl ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <DescriptionOutlined color="primary" fontSize="small" />
                      <Typography variant="body2" sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {section.fileName}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">No file</Typography>
                  )}
                </TableCell>
                <TableCell align="right">
                  {section.fileUrl && (
                    <Tooltip title="Download File">
                      <IconButton 
                        color="success" 
                        onClick={() => window.open(`${API.defaults.baseURL}/courses/${id}/sections/${section._id}/download`, '_blank')}
                        sx={{ mr: 1, bgcolor: 'rgba(34, 197, 94, 0.1)' }}
                      >
                        <DownloadOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip title="Upload File">
                    <IconButton 
                      color="primary" 
                      onClick={() => handleUploadClick(section)}
                      sx={{ mr: 1, bgcolor: 'rgba(14, 165, 233, 0.1)' }}
                    >
                      <CloudUploadOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit Details">
                    <IconButton 
                      color="default" 
                      onClick={() => handleEditClick(section)}
                      sx={{ bgcolor: 'rgba(100, 116, 139, 0.1)' }}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Edit Modal */}
      <Dialog open={showEditModal} onClose={() => setShowEditModal(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
        <DialogTitle sx={{ fontWeight: 'bold', pb: 1 }}>
          Edit Section: {currentSection?.sectionName}
        </DialogTitle>
        <Box component="form" onSubmit={handleEditSubmit}>
          <DialogContent>
            <TextField
              margin="dense"
              label="Assigned Faculty / Person"
              type="text"
              fullWidth
              variant="outlined"
              value={editData.assignedTo}
              onChange={e => setEditData({...editData, assignedTo: e.target.value})}
              sx={{ mb: 3 }}
            />
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel id="status-select-label">Status</InputLabel>
              <Select
                labelId="status-select-label"
                id="status-select"
                value={editData.status}
                label="Status"
                onChange={e => setEditData({...editData, status: e.target.value})}
              >
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Uploaded">Uploaded</MenuItem>
                <MenuItem value="Reviewed">Reviewed</MenuItem>
              </Select>
            </FormControl>
            <TextField
              margin="dense"
              label="Remarks"
              type="text"
              fullWidth
              variant="outlined"
              multiline
              rows={3}
              value={editData.remarks}
              onChange={e => setEditData({...editData, remarks: e.target.value})}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setShowEditModal(false)} color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ textTransform: 'none', fontWeight: 'bold', borderRadius: 2 }}>
              Save Changes
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Upload Modal */}
      <Dialog open={showUploadModal} onClose={() => setShowUploadModal(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
        <DialogTitle sx={{ fontWeight: 'bold', pb: 1 }}>
          Upload File: {currentSection?.sectionName}
        </DialogTitle>
        <Box component="form" onSubmit={handleUploadSubmit}>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Select File (PDF, DOCX, PPT, Image)
            </Typography>
            <TextField
              type="file"
              fullWidth
              variant="outlined"
              onChange={(e) => setUploadFile(e.target.files[0])}
              required
              sx={{ mb: 3 }}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            {uploading && (
              <Box sx={{ width: '100%', mb: 2 }}>
                <LinearProgress />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', textAlign: 'center' }}>
                  Uploading...
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setShowUploadModal(false)} color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={uploading} sx={{ textTransform: 'none', fontWeight: 'bold', borderRadius: 2 }}>
              {uploading ? 'Uploading...' : 'Start Upload'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </DashboardLayout>
  );
};

export default CourseDetails;
