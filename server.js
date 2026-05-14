const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// 允许跨域，并配置 Socket.IO
const io = new Server(server, {
  cors: { origin: "*" }
});

app.get('/', (req, res) => {
  res.send('Socket.IO Server is running!');
});

io.on('connection', (socket) => {
  console.log('a user connected:', socket.id);

  socket.on('join', (room) => {
    socket.join(room);
    // 广播更新后的用户列表
    const users = Array.from(io.sockets.adapter.rooms.get(room) || []);
    io.to(room).emit('userList', users);
  });

  socket.on('start', (room) => {
    io.to(room).emit('startCount');
  });

  socket.on('disconnect', () => {
    console.log('user disconnected');
  });
});

// 关键：使用环境变量 PORT，Render 等平台必须这样设置
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});