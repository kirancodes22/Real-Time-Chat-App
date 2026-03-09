const socket = io();
let username = "";

function joinChat() {
    username = document.getElementById("username").value;
    if (!username) return;

    socket.emit("join", username);

    document.getElementById("login").style.display = "none";
    document.getElementById("chat").style.display = "block";
}

function sendMessage() {
    const msg = document.getElementById("msgInput").value;
    socket.emit("sendMessage", msg);
    document.getElementById("msgInput").value = "";
}

function sendPrivate() {
    const to = document.getElementById("privateUser").value;
    const message = document.getElementById("msgInput").value;

    socket.emit("privateMessage", { to, message });
    document.getElementById("msgInput").value = "";
}

/* Receiving messages */

socket.on("message", (msg) => {
    const div = document.createElement("div");
    div.textContent = msg;
    document.getElementById("messages").appendChild(div);
});

socket.on("privateMessage", ({ from, message }) => {
    const div = document.createElement("div");
    div.textContent = `(Private) ${from}: ${message}`;
    div.style.color = "red";
    document.getElementById("messages").appendChild(div);
});

socket.on("userList", (userList) => {
    document.getElementById("users").textContent =
        "Online: " + userList.join(", ");
});