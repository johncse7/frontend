import { useAuth } from '../../context/AuthContext';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileText, BookOpen, Users, Building, LogOut, UploadCloud, FolderOpen } from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} />, roles: ['admin', 'student'] },
    { name: 'Faculty Dashboard', path: '/faculty/dashboard', icon: <LayoutDashboard size={20} />, roles: ['faculty'] },
    { name: 'My Courses', path: '/faculty/courses', icon: <BookOpen size={20} />, roles: ['faculty'] },
    { name: 'Upload Content', path: '/faculty/upload', icon: <UploadCloud size={20} />, roles: ['faculty'] },
    { name: 'My Uploads', path: '/faculty/my-uploads', icon: <FolderOpen size={20} />, roles: ['faculty'] },
    { name: 'Files', path: '/files', icon: <FileText size={20} />, roles: ['admin', 'student'] },
    { name: 'Courses', path: '/courses', icon: <BookOpen size={20} />, roles: ['admin'] },
    { name: 'Departments', path: '/departments', icon: <Building size={20} />, roles: ['admin'] },
    { name: 'Users', path: '/users', icon: <Users size={20} />, roles: ['admin'] },
  ];


  return (
    <div className="sidebar d-flex flex-column p-3 h-100">
      <div className="text-center mb-4 mt-2">
        <h4 className="fw-bold text-white mb-0">CFM System</h4>
        <small className="text-white-50">{user?.role.toUpperCase()}</small>
      </div>
      <hr className="bg-white opacity-25" />
      <ul className="nav nav-pills flex-column mb-auto">
        {menuItems.filter(item => item.roles.includes(user?.role)).map((item, index) => (
          <li className="nav-item mb-1" key={index}>
            <NavLink to={item.path} className="nav-link d-flex align-items-center gap-3">
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          </li>
        ))}
      </ul>
      <hr className="bg-white opacity-25" />
      <div className="px-3 pb-3">
        <button 
          onClick={logout}
          className="btn btn-link nav-link d-flex align-items-center gap-3 w-100 text-start p-0"
          style={{ textDecoration: 'none' }}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
