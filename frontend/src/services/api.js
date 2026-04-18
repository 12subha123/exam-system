import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const instance = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem('examSystemToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const handleError = (error) => {
  if (error.response && error.response.data && error.response.data.message) {
    throw new Error(error.response.data.message);
  }
  throw new Error('Server error');
};

export const registerUser = async (name, email, password) => {
  const response = await instance.post('/auth/register', { name, email, password });
  localStorage.setItem('examSystemToken', response.data.token);
  return response.data;
};

export const loginUser = async (email, password) => {
  const response = await instance.post('/auth/login', { email, password });
  localStorage.setItem('examSystemToken', response.data.token);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await instance.get('/auth/me');
  return response.data;
};

export const fetchExams = async () => {
  const response = await instance.get('/exams');
  return response.data;
};

export const fetchExam = async (examId) => {
  const response = await instance.get(`/exams/${examId}`);
  return response.data;
};

export const submitExam = async (examId, answers) => {
  const response = await instance.post(`/exams/${examId}/submit`, { answers });
  return response.data;
};

export const fetchMyResults = async () => {
  const response = await instance.get('/exams/results');
  return response.data;
};

export const fetchResult = async (resultId) => {
  const response = await instance.get(`/exams/results/${resultId}`);
  return response.data;
};

export const createExam = async (examData) => {
  try {
    const response = await instance.post('/exams', examData);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const addQuestion = async (examId, questionData) => {
  try {
    const response = await instance.post(`/exams/${examId}/questions`, questionData);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const fetchAdminExams = async () => {
  try {
    const response = await instance.get('/exams/my-exams');
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const deleteExam = async (examId) => {
  try {
    const response = await instance.delete(`/exams/${examId}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Resource API functions
export const uploadResource = async (resourceData) => {
  try {
    const response = await instance.post('/resources', resourceData);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getResources = async () => {
  try {
    const response = await instance.get('/resources');
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getAdminResources = async () => {
  try {
    const response = await instance.get('/resources');
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getResourcesByType = async (type) => {
  try {
    const response = await instance.get(`/resources/type/${type}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const deleteResource = async (resourceId) => {
  try {
    const response = await instance.delete(`/resources/${resourceId}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Cheating Detection API functions
export const logCheatDetection = async (examId, resultId, detectionData) => {
  try {
    const response = await instance.post('/cheat-detection/log', {
      examId,
      resultId,
      detectionType: detectionData.type,
      severity: detectionData.severity,
      confidence: detectionData.confidence,
      details: detectionData.details,
      frameScreenshot: detectionData.frameScreenshot,
    });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getCheatDetectionsByResult = async (resultId) => {
  try {
    const response = await instance.get(`/cheat-detection/result/${resultId}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getCheatingSummary = async (examId) => {
  try {
    const response = await instance.get(`/cheat-detection/exam/${examId}/summary`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};
