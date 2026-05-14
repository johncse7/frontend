import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/common/PrivateRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Departments from './pages/Departments';
import UserManagement from './pages/UserManagement';
import Files from './pages/Files';
import Profile from './pages/Profile';
import CourseDetails from './pages/CourseDetails';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<PrivateRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/files" element={<Files />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route element={<PrivateRoute roles={['admin']} />}>
            <Route path="/departments" element={<Departments />} />
            <Route path="/users" element={<UserManagement />} />
          </Route>

          <Route element={<PrivateRoute roles={['admin', 'faculty']} />}>
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:id" element={<CourseDetails />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
