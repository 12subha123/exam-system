import { io } from 'socket.io-client';

const SERVER_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
let socket;

export const initSocket = () => {
  if (!socket) {
    socket = io(SERVER_URL, { transports: ['websocket'] });
  }
  return socket;
};

export const joinExam = (examId) => {
  if (!socket) return;
  socket.emit('joinExam', examId);
};

export const leaveExam = (examId) => {
  if (!socket) return;
  socket.emit('leaveExam', examId);
};

export const sendProgress = (progress) => {
  if (!socket) return;
  socket.emit('submitProgress', progress);
};
