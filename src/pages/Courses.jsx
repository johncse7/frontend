import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  FormControl
} from '@mui/material';
import { Add, EditOutlined, DeleteOutlined, MenuBookOutlined } from '@mui/icons-material';
import API from '../services/api';

const Courses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentCourse, setCurrentCourse] = useState({ title: '', code: '', department: '', semester: 1, faculty: [] });
  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => {
    fetchCourses();
    fetchDepartments();
  }, []);

  const fetchCourses = async () => {
    try {
      const { data } = await API.get('/courses');
      setCourses(data);
    } catch (error) { console.error(error); }
  };

  const fetchDepartments = async () => {
    try {
      const { data } = await API.get('/departments');
      setDepartments(data);
    } catch (error) { console.error(error); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) {
        await API.put(`/courses/${currentCourse._id}`, currentCourse);
      } else {
        await API.post('/courses', currentCourse);
      }
      setShowModal(false);
      fetchCourses();
      resetForm();
    } catch (error) {
      alert(error.response?.data?.message || 'Action failed');
    }
  };

  const resetForm = () => {
    setCurrentCourse({ title: '', code: '', department: '', semester: 1, faculty: [] });
    setIsEdit(false);
  };

  const handleEdit = (course) => {
    setCurrentCourse({ ...course, department: course.department?._id || course.department });
    setIsEdit(true);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await API.delete(`/courses/${id}`);
        fetchCourses();
      } catch (error) {
        alert(error.response?.data?.message || 'Delete failed');
      }
    }
  };

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" color="text.primary">
            Course Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage academic courses and syllabus files
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<Add />}
          onClick={() => { resetForm(); setShowModal(true); }}
          sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}
        >
          Add New Course
        </Button>
      </Box>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        <Table sx={{ minWidth: 650 }} aria-label="courses table">
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Course Title</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Code</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Department</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Semester</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold', color: '#475569' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {courses.map((course) => (
              <TableRow
                key={course._id}
                sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: '#f8fafc' } }}
              >
                <TableCell component="th" scope="row" sx={{ fontWeight: 'bold' }}>
                  {course.title}
                </TableCell>
                <TableCell>
                  <Chip label={course.code} size="small" sx={{ bgcolor: '#e2e8f0', color: '#334155', fontWeight: 'bold', borderRadius: 1 }} />
                </TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>{course.department?.name || 'N/A'}</TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>Sem {course.semester}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Open Course File">
                    <IconButton 
                      color="primary" 
                      onClick={() => navigate(`/courses/${course._id}`)}
                      sx={{ mr: 1, bgcolor: 'rgba(14, 165, 233, 0.1)' }}
                    >
                      <MenuBookOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit Course">
                    <IconButton 
                      color="primary" 
                      onClick={() => handleEdit(course)}
                      sx={{ mr: 1, bgcolor: 'rgba(14, 165, 233, 0.1)' }}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete Course">
                    <IconButton 
                      color="error" 
                      onClick={() => handleDelete(course._id)}
                      sx={{ bgcolor: 'rgba(239, 68, 68, 0.1)' }}
                    >
                      <DeleteOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {courses.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No courses found. Click "Add New Course" to create one.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
        <DialogTitle sx={{ fontWeight: 'bold', pb: 1 }}>
          {isEdit ? 'Edit Course' : 'Add New Course'}
        </DialogTitle>
        <Box component="form" onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              margin="dense"
              label="Course Title"
              type="text"
              fullWidth
              variant="outlined"
              value={currentCourse.title}
              onChange={e => setCurrentCourse({...currentCourse, title: e.target.value})}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Course Code"
              type="text"
              fullWidth
              variant="outlined"
              value={currentCourse.code}
              onChange={e => setCurrentCourse({...currentCourse, code: e.target.value})}
              required
              sx={{ mb: 3 }}
            />
            
            <FormControl fullWidth sx={{ mb: 3 }} required>
              <InputLabel id="department-select-label">Department</InputLabel>
              <Select
                labelId="department-select-label"
                id="department-select"
                value={currentCourse.department}
                label="Department"
                onChange={e => setCurrentCourse({...currentCourse, department: e.target.value})}
              >
                <MenuItem value=""><em>None</em></MenuItem>
                {departments.map(dept => (
                  <MenuItem key={dept._id} value={dept._id}>{dept.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth required>
              <InputLabel id="semester-select-label">Semester</InputLabel>
              <Select
                labelId="semester-select-label"
                id="semester-select"
                value={currentCourse.semester}
                label="Semester"
                onChange={e => setCurrentCourse({...currentCourse, semester: parseInt(e.target.value)})}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                  <MenuItem key={sem} value={sem}>Semester {sem}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setShowModal(false)} color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ textTransform: 'none', fontWeight: 'bold', borderRadius: 2 }}>
              {isEdit ? 'Update Course' : 'Create Course'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </DashboardLayout>
  );
};

export default Courses;
