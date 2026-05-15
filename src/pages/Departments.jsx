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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tooltip
} from '@mui/material';
import { Add, EditOutlined, DeleteOutlined } from '@mui/icons-material';
import API from '../services/api';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentDept, setCurrentDept] = useState({ name: '', code: '', description: '' });
  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => { fetchDepartments(); }, []);

  const fetchDepartments = async () => {
    try {
      const { data } = await API.get('/departments');
      setDepartments(data);
    } catch (error) { console.error(error); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) await API.put(`/departments/${currentDept._id}`, currentDept);
      else await API.post('/departments', currentDept);
      setShowModal(false);
      fetchDepartments();
    } catch (error) { 
      alert(error.response?.data?.message || 'Action failed'); 
    }
  };

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" color="text.primary">
            Departments
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage academic departments and codes
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<Add />}
          onClick={() => { setIsEdit(false); setCurrentDept({ name: '', code: '', description: '' }); setShowModal(true); }}
          sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}
        >
          Add Department
        </Button>
      </Box>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        <Table sx={{ minWidth: 650 }} aria-label="departments table">
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Department Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Code</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold', color: '#475569' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {departments.map((dept) => (
              <TableRow
                key={dept._id}
                sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: '#f8fafc' } }}
              >
                <TableCell component="th" scope="row" sx={{ fontWeight: 'medium' }}>
                  {dept.name}
                </TableCell>
                <TableCell>
                  <Box sx={{ bgcolor: '#e2e8f0', color: '#475569', px: 1, py: 0.5, borderRadius: 1, display: 'inline-block', fontSize: '0.875rem', fontWeight: 'bold' }}>
                    {dept.code}
                  </Box>
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Edit Department">
                    <IconButton 
                      color="primary" 
                      onClick={() => { setCurrentDept(dept); setIsEdit(true); setShowModal(true); }}
                      sx={{ mr: 1, bgcolor: 'rgba(14, 165, 233, 0.1)' }}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete Department">
                    <IconButton 
                      color="error" 
                      onClick={async () => { if(window.confirm('Are you sure you want to delete this department?')) { await API.delete(`/departments/${dept._id}`); fetchDepartments(); } }}
                      sx={{ bgcolor: 'rgba(239, 68, 68, 0.1)' }}
                    >
                      <DeleteOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {departments.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No departments found. Click "Add Department" to create one.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
        <DialogTitle sx={{ fontWeight: 'bold', pb: 1 }}>
          {isEdit ? 'Edit Department' : 'Add New Department'}
        </DialogTitle>
        <Box component="form" onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              margin="dense"
              label="Department Name"
              type="text"
              fullWidth
              variant="outlined"
              value={currentDept.name}
              onChange={e => setCurrentDept({...currentDept, name: e.target.value})}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Department Code"
              type="text"
              fullWidth
              variant="outlined"
              value={currentDept.code}
              onChange={e => setCurrentDept({...currentDept, code: e.target.value})}
              required
              sx={{ mb: 2 }}
              helperText="E.g., CSE, ECE, MECH"
            />
            <TextField
              margin="dense"
              label="Description"
              type="text"
              fullWidth
              variant="outlined"
              multiline
              rows={3}
              value={currentDept.description}
              onChange={e => setCurrentDept({...currentDept, description: e.target.value})}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setShowModal(false)} color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ textTransform: 'none', fontWeight: 'bold', borderRadius: 2 }}>
              {isEdit ? 'Save Changes' : 'Create Department'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </DashboardLayout>
  );
};

export default Departments;
