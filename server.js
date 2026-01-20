require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const Message = require("./models/Message");

const app = express();

// MIDDLEWARE
app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// STATIC FILES
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// DATABASE
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// ROUTES
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/cars", require("./routes/car.routes"));
app.use("/api/chats", require("./routes/chat.routes"));
app.use("/api/messages", require("./routes/message.routes"));

// SOCKET
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

io.on("connection", socket => {
  console.log("User connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);

module.exports.io = io;
