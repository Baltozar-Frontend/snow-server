const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http, {
    cors: {
        origin: "*", // Разрешаем подключение с любого домена (включая твой Vercel)
        methods: ["GET", "POST"]
    }
});

const players = {};
const colors = [0xff4757, 0x2ed573, 0x1e90ff, 0xffa502, 0x9b59b6, 0x1abc9c];

io.on('connection', (socket) => {
    console.log(`Игрок подключился: ${socket.id}`);

    // Создаем данные для нового игрока
    players[socket.id] = {
        id: socket.id,
        x: (Math.random() - 0.5) * 10,
        z: 5 + (Math.random() - 0.5) * 5,
        rotationY: 0,
        color: colors[Math.floor(Math.random() * colors.length)]
    };

    // Отправляем новому игроку список всех остальных
    socket.emit('currentPlayers', players);

    // Всем остальным сообщаем, что зашел новый игрок
    socket.broadcast.emit('newPlayer', players[socket.id]);

    // Обработка движений
    socket.on('playerMovement', (movementData) => {
        if (players[socket.id]) {
            players[socket.id].x = movementData.x;
            players[socket.id].z = movementData.z;
            players[socket.id].rotationY = movementData.rotationY;
            // Рассылаем его координаты всем остальным
            socket.broadcast.emit('playerMoved', players[socket.id]);
        }
    });

    // Отключение игрока
    socket.on('disconnect', () => {
        console.log(`Игрок отключился: ${socket.id}`);
        delete players[socket.id];
        io.emit('playerDisconnected', socket.id);
    });
});

// Запускаем сервер на порту, который выдаст хостинг (или 3000 локально)
const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
    console.log(`Сервер тайги запущен на порту ${PORT}`);
});
