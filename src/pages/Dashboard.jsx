import { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Row, Col, Card } from 'react-bootstrap';
import { FileText, BookOpen, Users, Building, Upload } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [stats, setStats] = useState({
    files: 0,
    courses: 0,
    users: 0,
    departments: 0
  });

  const { user } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const promises = [API.get('/files'), API.get('/courses')];
        
        if (user?.role === 'admin') {
          promises.push(API.get('/users'));
          promises.push(API.get('/departments'));
        }

        const results = await Promise.all(promises);
        
        setStats({
          files: results[0]?.data?.length || 0,
          courses: results[1]?.data?.length || 0,
          users: user?.role === 'admin' ? results[2]?.data?.length : 0,
          departments: user?.role === 'admin' ? results[3]?.data?.length : 0
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    if (user) fetchStats();
  }, [user]);

  const statCards = [
    { title: 'Total Files', count: stats.files, icon: <FileText size={24} />, color: '#4e73df' },
    { title: 'Courses', count: stats.courses, icon: <BookOpen size={24} />, color: '#1cc88a' },
    { title: 'Users', count: stats.users, icon: <Users size={24} />, color: '#36b9cc' },
    { title: 'Departments', count: stats.departments, icon: <Building size={24} />, color: '#f6c23e' },
  ];

  return (
    <DashboardLayout>
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800 fw-bold">Dashboard</h1>
      </div>

      <Row>
        {statCards.map((stat, index) => (
          <Col xl={3} md={6} className="mb-4" key={index}>
            <Card className="h-100 py-2 stat-card" style={{ borderLeftColor: stat.color }}>
              <Card.Body>
                <Row className="no-gutters align-items-center">
                  <Col className="mr-2">
                    <div className="text-xs font-weight-bold text-uppercase mb-1" style={{ color: stat.color, fontSize: '0.75rem', letterSpacing: '0.1rem' }}>
                      {stat.title}
                    </div>
                    <div className="h5 mb-0 font-weight-bold text-gray-800 fs-4">{stat.count}</div>
                  </Col>
                  <Col xs="auto" className="text-gray-300">
                    {stat.icon}
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className="mt-4">
        <Col lg={8}>
          <Card className="mb-4">
            <Card.Header className="bg-white py-3">
              <h6 className="m-0 font-weight-bold text-primary fw-bold">Recent Uploads</h6>
            </Card.Header>
            <Card.Body>
              <div className="text-center py-5 text-muted">
                <Upload size={48} className="mb-3 opacity-25" />
                <p>Welcome to Course File Management System!</p>
                <small>Use the navigation menu to manage files and courses.</small>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Card>
            <Card.Header className="bg-white py-3">
              <h6 className="m-0 font-weight-bold text-primary fw-bold">System Status</h6>
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <div className="small font-weight-bold mb-1">Server Status <span className="float-end text-success">Online</span></div>
                <div className="progress" style={{ height: '8px' }}>
                  <div className="progress-bar bg-success w-100" role="progressbar"></div>
                </div>
              </div>
              <div>
                <div className="small font-weight-bold mb-1">Storage <span className="float-end text-primary">Healthy</span></div>
                <div className="progress" style={{ height: '8px' }}>
                  <div className="progress-bar bg-primary" role="progressbar" style={{ width: '45%' }}></div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </DashboardLayout>
  );
};

export default Dashboard;
