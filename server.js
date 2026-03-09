const express = require("express");
const http = require("http");
const socketIo = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

app.use(express.static("public"));

let users = {}; // socketId -> username

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Register user
    socket.on("join", (username) => {
        users[socket.id] = username;
        io.emit("userList", Object.values(users));
        io.emit("message", `${username} joined the chat`);
    });

    // Public message (broadcast)
    socket.on("sendMessage", (msg) => {
        const username = users[socket.id];
        io.emit("message", `${username}: ${msg}`);
    });

    // Private message
    socket.on("privateMessage", ({ to, message }) => {
        for (let id in users) {
            if (users[id] === to) {
                io.to(id).emit("privateMessage", {
                    from: users[socket.id],
                    message
                });
                break;
            }
        }
    });

    // Disconnect
    socket.on("disconnect", () => {
        const username = users[socket.id];
        delete users[socket.id];
        io.emit("userList", Object.values(users));
        if (username) {
            io.emit("message", `${username} left the chat`);
        }
    });
});

server.listen(5000, () => {
    console.log("Server running on http://localhost:5000");
});