import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ExamPage from './pages/ExamPage';
import ResultPage from './pages/ResultPage';
import Analytics from './pages/Analytics';
import AdminDashboard from './pages/AdminDashboard';
import CreateExam from './pages/CreateExam';
import AddQuestions from './pages/AddQuestions';
import AdminResources from './pages/AdminResources';
import StudentResources from './pages/StudentResources';
import CheatingReport from './pages/CheatingReport';
import Navbar from './components/Navbar';
import { getCurrentUser } from './services/api';

const App = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await getCurrentUser();
        setUser(userData);
      } catch (error) {
        setUser(null);
      }
    };
    loadUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('examSystemToken');
    setUser(null);
    navigate('/login');
  };

  if (!user) {
    return (
      <Routes>
        <Route path="/register" element={<Register onRegister={setUser} />} />
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div>
      <Navbar user={user} onLogout={handleLogout} />
      <div style={{ maxWidth: 980, margin: '24px auto', padding: '0 16px' }}>
        <Routes>
          <Route path="/" element={<Dashboard user={user} />} />
          <Route path="/exams/:examId" element={<ExamPage user={user} />} />
          <Route path="/results/:resultId" element={<ResultPage />} />
          <Route path="/analytics" element={<Analytics user={user} />} />
          <Route path="/resources" element={<StudentResources user={user} />} />
          {user.role === 'admin' && (
            <>
              <Route path="/admin" element={<AdminDashboard user={user} />} />
              <Route path="/admin/create-exam" element={<CreateExam user={user} />} />
              <Route path="/admin/exams/:examId/questions" element={<AddQuestions user={user} />} />
              <Route path="/admin/resources" element={<AdminResources user={user} />} />
              <Route path="/admin/cheating-report" element={<CheatingReport user={user} />} />
            </>
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
};

export default App;
