const { Server } = require('socket.io');

const setupExamSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on('joinExam', (examId) => {
      socket.join(`exam:${examId}`);
      socket.emit('examJoined', { examId });
    });

    socket.on('leaveExam', (examId) => {
      socket.leave(`exam:${examId}`);
    });

    socket.on('submitProgress', (data) => {
      if (data && data.examId) {
        io.to(`exam:${data.examId}`).emit('progressUpdate', data);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

module.exports = { setupExamSocket };
