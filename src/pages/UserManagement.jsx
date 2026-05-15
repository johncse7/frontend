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
  Tooltip,
  Chip,
  MenuItem,
  Select,
  InputLabel,
  FormControl
} from '@mui/material';
import { Add, DeleteOutlined, ShieldOutlined, PersonOutlined, SchoolOutlined } from '@mui/icons-material';
import API from '../services/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'student', department: '' });

  useEffect(() => { fetchUsers(); fetchDepartments(); }, []);

  const fetchUsers = async () => {
    try { const { data } = await API.get('/users'); setUsers(data); } catch (error) { console.error(error); }
  };

  const fetchDepartments = async () => {
    try { const { data } = await API.get('/departments'); setDepartments(data); } catch (error) { console.error(error); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/auth/register', newUser);
      setShowModal(false);
      fetchUsers();
      setNewUser({ name: '', email: '', password: '', role: 'student', department: '' });
    } catch (error) { 
      alert(error.response?.data?.message || 'Registration failed'); 
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try { await API.delete(`/users/${id}`); fetchUsers(); } catch (error) { alert('Delete failed'); }
    }
  };

  const getRoleChip = (role) => {
    switch(role) {
      case 'admin':
        return <Chip icon={<ShieldOutlined fontSize="small" />} label="Admin" color="error" size="small" />;
      case 'faculty':
        return <Chip icon={<SchoolOutlined fontSize="small" />} label="Faculty" color="primary" size="small" />;
      default:
        return <Chip icon={<PersonOutlined fontSize="small" />} label="Student" color="success" size="small" />;
    }
  };

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" color="text.primary">
            User Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage system users and access roles
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<Add />}
          onClick={() => setShowModal(true)}
          sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}
        >
          Add New User
        </Button>
      </Box>

      <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        <Table sx={{ minWidth: 650 }} aria-label="users table">
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Role</TableCell>
              <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Department</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold', color: '#475569' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow
                key={user._id}
                sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: '#f8fafc' } }}
              >
                <TableCell component="th" scope="row" sx={{ fontWeight: 'medium' }}>
                  {user.name}
                </TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>{user.email}</TableCell>
                <TableCell>{getRoleChip(user.role)}</TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>{user.department?.name || 'N/A'}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Delete User">
                    <IconButton 
                      color="error" 
                      onClick={() => deleteUser(user._id)}
                      sx={{ bgcolor: 'rgba(239, 68, 68, 0.1)' }}
                    >
                      <DeleteOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No users found. Click "Add New User" to create one.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
        <DialogTitle sx={{ fontWeight: 'bold', pb: 1 }}>
          Add New User
        </DialogTitle>
        <Box component="form" onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              margin="dense"
              label="Full Name"
              type="text"
              fullWidth
              variant="outlined"
              value={newUser.name}
              onChange={e => setNewUser({...newUser, name: e.target.value})}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Email Address"
              type="email"
              fullWidth
              variant="outlined"
              value={newUser.email}
              onChange={e => setNewUser({...newUser, email: e.target.value})}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Password"
              type="password"
              fullWidth
              variant="outlined"
              value={newUser.password}
              onChange={e => setNewUser({...newUser, password: e.target.value})}
              required
              sx={{ mb: 3 }}
            />
            
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel id="role-select-label">Role</InputLabel>
              <Select
                labelId="role-select-label"
                id="role-select"
                value={newUser.role}
                label="Role"
                onChange={e => setNewUser({...newUser, role: e.target.value})}
              >
                <MenuItem value="student">Student</MenuItem>
                <MenuItem value="faculty">Faculty</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel id="department-select-label">Department (Optional for Admin)</InputLabel>
              <Select
                labelId="department-select-label"
                id="department-select"
                value={newUser.department}
                label="Department (Optional for Admin)"
                onChange={e => setNewUser({...newUser, department: e.target.value})}
              >
                <MenuItem value=""><em>None</em></MenuItem>
                {departments.map(dept => (
                  <MenuItem key={dept._id} value={dept._id}>{dept.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setShowModal(false)} color="inherit" sx={{ textTransform: 'none', fontWeight: 'bold' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ textTransform: 'none', fontWeight: 'bold', borderRadius: 2 }}>
              Create User
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </DashboardLayout>
  );
};

export default UserManagement;
