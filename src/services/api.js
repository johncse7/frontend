import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.PROD
    ? 'https://backend-i2vs.onrender.com/api'
    : 'http://localhost:5000/api'
});

// Add token to requests
API.interceptors.request.use((req) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    req.headers.Authorization = `Bearer ${user.token}`;
  }
  return req;
});

export const uploadImage = async (formData) => {
  const response = await API.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export default API;
