import { useState, useRef } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Card, Form, Button, Alert, Row, Col, Spinner } from 'react-bootstrap';
import { User, Lock, Save, Camera, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API, { uploadImage } from '../services/api';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setStatus({ type: 'danger', msg: 'New passwords do not match' });
      return;
    }

    setLoading(true);
    setStatus({ type: '', msg: '' });

    try {
      await API.put(`/users/profile/password`, passwords);
      setStatus({ type: 'success', msg: 'Password updated successfully' });
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (error) {
      setStatus({ type: 'danger', msg: error.response?.data?.message || 'Update failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleProfilePicChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    setStatus({ type: '', msg: '' });

    try {
      // 1. Upload to Cloudinary using existing route
      const { secure_url } = await uploadImage(formData);
      
      // 2. Update user profile with new URL
      const { data } = await API.put('/users/profile', { profilePic: secure_url });
      
      // 3. Update local auth state
      updateUser(data);
      setStatus({ type: 'success', msg: 'Profile picture updated successfully!' });
    } catch (error) {
      setStatus({ type: 'danger', msg: error.response?.data?.message || 'Upload failed' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-4">
        <h1 className="h3 mb-0 text-gray-800 fw-bold">My Profile</h1>
      </div>

      <Row>
        <Col lg={4}>
          <Card className="text-center p-4 border-0 shadow-sm mb-4">
            <div className="position-relative d-inline-block mx-auto mb-3">
              <div 
                className="bg-light rounded-circle d-flex align-items-center justify-content-center overflow-hidden border"
                style={{ width: '120px', height: '120px' }}
              >
                {user?.profilePic ? (
                  <img 
                    src={user.profilePic} 
                    alt="Profile" 
                    className="w-100 h-100 object-fit-cover"
                  />
                ) : (
                  <User size={64} className="text-primary opacity-50" />
                )}
              </div>
              <Button 
                variant="primary" 
                size="sm" 
                className="position-absolute bottom-0 end-0 rounded-circle p-2 shadow"
                onClick={() => fileInputRef.current.click()}
                disabled={uploading}
              >
                {uploading ? <Spinner animation="border" size="sm" /> : <Camera size={16} />}
              </Button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleProfilePicChange} 
                className="d-none" 
                accept="image/*"
              />
            </div>
            <h4 className="fw-bold mb-1">{user?.name}</h4>
            <p className="text-muted mb-3">{user?.email}</p>
            <div className="d-flex justify-content-center gap-2">
              <span className="badge bg-primary px-3 py-2 text-uppercase">{user?.role}</span>
            </div>
          </Card>
        </Col>
        
        <Col lg={8}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white py-3">
              <h6 className="m-0 font-weight-bold text-primary fw-bold">Account Settings</h6>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handlePasswordChange}>
                <h5 className="mb-4 text-dark small fw-bold text-uppercase border-bottom pb-2">Change Password</h5>
                
                {status.msg && (
                  <Alert variant={status.type} className="d-flex align-items-center">
                    {status.type === 'success' && <CheckCircle className="me-2" size={18} />}
                    {status.msg}
                  </Alert>
                )}

                <Form.Group className="mb-3">
                  <Form.Label className="small fw-bold">Current Password</Form.Label>
                  <Form.Control 
                    type="password" 
                    value={passwords.current}
                    onChange={e => setPasswords({...passwords, current: e.target.value})}
                    required 
                  />
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className="small fw-bold">New Password</Form.Label>
                      <Form.Control 
                        type="password" 
                        value={passwords.new}
                        onChange={e => setPasswords({...passwords, new: e.target.value})}
                        required 
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className="small fw-bold">Confirm New Password</Form.Label>
                      <Form.Control 
                        type="password" 
                        value={passwords.confirm}
                        onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                        required 
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <div className="text-end mt-3">
                  <Button variant="primary" type="submit" disabled={loading} className="px-4 d-flex align-items-center gap-2 float-end shadow-sm">
                    <Save size={18} />
                    <span>{loading ? 'Saving...' : 'Update Password'}</span>
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </DashboardLayout>
  );
};

export default Profile;
