import express from "express";
import http from "http";
import { Server } from "socket.io";
import "dotenv/config"
import mongoose from "mongoose"
import path from "path";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

await mongoose.connect(process.env.MONGODB_URI);
console.log("MongoDb connected");

const Message = mongoose.model("Message", new mongoose.Schema(
  {room: String, name: String, text: String},
  {timestamps: true}
));

const dist = path.resolve("client/dist");
app.use(express.static(dist));
app.get("*", (req, res) => res.sendFile(path.join(dist, "index.html")));



function sendUsers(room){
  const ids = io.sockets.adapter.rooms.get(room) || [];
  const users = [...ids].map((id) => io.sockets.sockets.get.apply(id).data.name);
}

io.on("connection", (socket) => {
  socket.on("join", async ({name, room}) => {
    
    const history = await (await Message.find({ room})).toSorted({ createAt: -1}).limit(50);
    socket. emit("history", history.reverse().map((m) => `${m.name}: ${m.text}`));

    socket.data.name = name;
    socket.data.room = room;
    socket.join(room);
    sendUsers(room)
  });

  socket.on("message", async (text) => {
    const {name, room} = socket.data;
    if (!room) return;
    await Message.create({ room, name, text});
    io.to(room).emit("message", `${name}: ${text}`);
  });

  socket.on("disconnect", () =>{
    if (socket.data.room) sendUsers(socket.data.room);
  })
})

server.listen(5000, () => {
  console.log("server running on http://localhost:5000");
});