import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io();

function App() {
  const [name, setName] = useState("");
  const [room, setRoom] = useState("general");
  const [joined, setJoined] = useState(false);
  const [users, setUsers] = useState([]);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const addMessage = (msg) => setMessages((old) => [...old, msg]);
    socket.on("message", addMessage);
    socket.on("Users", setUsers);
    socket.on("history", setMessages);
    return () => {
      socket.off("Message", addMessage);
      socket.off("users", setUsers);
      socket.off("history", setMessages);
    };
  }, []);

  function join(e) {
    e.preventDefault();
    if (!name.trim() || !room.trim()) return;
    setMessages([]);
    socket.emit("join", {name, room});
    setJoined(true)
  }

  function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    socket.emit("message", text);
    setText("");
  }

  if (!joined) {
    return(
    <form onSubmit={join}>
      <h1>Join a room</h1>
      <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Room" value={room} onChange={(e) => setRoom(e.target.value)}/>
      <button>Join</button>
    </form>
    );
  }

  return (
    <div>
      <h1>Room: {room}</h1>
      <p>Online: {users.join(",")}</p>
      <button onClick={() => setJoined(false)}>Change room</button>
      <ul>
        {messages.map((msg, i) => (
          <li key={i}>{msg}</li>
        ))}
      </ul>
        <form onSubmit={send}>
          <input type="text" onChange={(e) => setText(e.target.value)} />
          <button>Send</button>
        </form>
    </div>
  );

}

export default App;