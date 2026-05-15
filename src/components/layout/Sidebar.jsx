import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  Box, 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText, 
  Typography, 
  Divider 
} from '@mui/material';
import { 
  DashboardOutlined, 
  BookOutlined, 
  CloudUploadOutlined, 
  FolderOpenOutlined, 
  DescriptionOutlined, 
  BusinessOutlined, 
  PeopleOutlined, 
  LogoutOutlined,
  SchoolOutlined
} from '@mui/icons-material';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <DashboardOutlined />, roles: ['admin', 'student'] },
    { name: 'Faculty Dashboard', path: '/faculty/dashboard', icon: <DashboardOutlined />, roles: ['faculty'] },
    { name: 'My Courses', path: '/faculty/courses', icon: <BookOutlined />, roles: ['faculty'] },
    { name: 'Upload Content', path: '/faculty/upload', icon: <CloudUploadOutlined />, roles: ['faculty'] },
    { name: 'My Uploads', path: '/faculty/my-uploads', icon: <FolderOpenOutlined />, roles: ['faculty'] },
    { name: 'Files', path: '/files', icon: <DescriptionOutlined />, roles: ['admin', 'student'] },
    { name: 'Courses', path: '/courses', icon: <BookOutlined />, roles: ['admin'] },
    { name: 'Departments', path: '/departments', icon: <BusinessOutlined />, roles: ['admin'] },
    { name: 'Users', path: '/users', icon: <PeopleOutlined />, roles: ['admin'] },
  ];

  return (
    <Box 
      sx={{ 
        width: 260, 
        height: '100vh', 
        bgcolor: '#1e293b', 
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '4px 0 24px rgba(0,0,0,0.1)',
        zIndex: 1200,
        position: 'fixed'
      }}
    >
      <Box sx={{ p: 3, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Box sx={{ bgcolor: 'primary.main', p: 1.5, borderRadius: '50%', mb: 2, display: 'inline-flex' }}>
          <SchoolOutlined sx={{ fontSize: 32, color: 'white' }} />
        </Box>
        <Typography variant="h6" fontWeight="bold" sx={{ letterSpacing: 1 }}>
          CFM Portal
        </Typography>
        <Typography variant="caption" sx={{ color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1.5, mt: 0.5 }}>
          {user?.role}
        </Typography>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mb: 2 }} />

      <List sx={{ flexGrow: 1, px: 2, '& .MuiListItemButton-root': { borderRadius: 2, mb: 0.5 } }}>
        {menuItems.filter(item => item.roles.includes(user?.role)).map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={index} disablePadding>
              <ListItemButton 
                component={NavLink} 
                to={item.path}
                sx={{
                  bgcolor: isActive ? 'primary.main' : 'transparent',
                  '&:hover': {
                    bgcolor: isActive ? 'primary.dark' : 'rgba(255,255,255,0.05)',
                  }
                }}
              >
                <ListItemIcon sx={{ color: isActive ? 'white' : '#94a3b8', minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.name} 
                  slotProps={{ 
                    primary: {
                      fontWeight: isActive ? 'bold' : 'medium',
                      color: isActive ? 'white' : '#cbd5e1'
                    }
                  }} 
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
      
      <Box sx={{ p: 2 }}>
        <List disablePadding>
          <ListItem disablePadding>
            <ListItemButton 
              onClick={logout}
              sx={{ 
                borderRadius: 2, 
                color: '#ef4444',
                '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)' } 
              }}
            >
              <ListItemIcon sx={{ color: '#ef4444', minWidth: 40 }}>
                <LogoutOutlined />
              </ListItemIcon>
              <ListItemText primary="Logout" slotProps={{ primary: { fontWeight: 'bold' } }} />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Box>
  );
};

export default Sidebar;
