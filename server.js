const express = require("express");
const { createServer } = require("node:http");
const { Server } = require("socket.io");

const app = express();
const server = createServer(app);
const io = new Server(server);
const port = Number(process.env.PORT || 4173);
const rooms = new Map();
const finishDistance = 100;

app.use(express.static(__dirname));

function createRoom(id) {
  return {
    id,
    racers: new Map(),
    status: "waiting",
    startedAt: 0,
    winner: null,
    lastTick: Date.now(),
  };
}

function roomState(room) {
  return {
    room: room.id,
    status: room.status,
    countdown: room.status === "countdown" ? Math.max(0, Math.ceil((room.startedAt - Date.now()) / 1000)) : 0,
    winner: room.winner,
    racers: [...room.racers.values()].map(({ id, name, slot, distance, speed, finished }) => ({
      id, name, slot, distance, speed, finished,
    })),
  };
}

function broadcast(room) {
  io.to(room.id).emit("state", roomState(room));
}

function beginRace(room) {
  if (room.status !== "waiting" || room.racers.size < 2) return;
  room.status = "countdown";
  room.startedAt = Date.now() + 3000;
  room.winner = null;
  for (const racer of room.racers.values()) {
    racer.distance = 0;
    racer.speed = 0;
    racer.volume = 0;
    racer.finished = false;
  }
  broadcast(room);
}

io.on("connection", socket => {
  socket.on("join", ({ room: rawRoom, name: rawName } = {}) => {
    const roomId = String(rawRoom || "sunny").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 16) || "sunny";
    const name = String(rawName || "小跑者").trim().slice(0, 12) || "小跑者";
    const room = rooms.get(roomId) || createRoom(roomId);
    rooms.set(roomId, room);
    if (room.racers.size >= 4) {
      socket.emit("room-full");
      return;
    }
    const slot = [...Array(4).keys()].find(index => ![...room.racers.values()].some(racer => racer.slot === index));
    const racer = { id: socket.id, name, slot, volume: 0, speed: 0, distance: 0, finished: false };
    room.racers.set(socket.id, racer);
    socket.join(roomId);
    socket.data.roomId = roomId;
    socket.emit("joined", { id: socket.id, room: roomId, slot });
    broadcast(room);
    setTimeout(() => beginRace(room), 700);
  });

  socket.on("volume", rawVolume => {
    const room = rooms.get(socket.data.roomId);
    const racer = room?.racers.get(socket.id);
    if (!racer || room.status !== "racing") return;
    racer.volume = Math.max(0, Math.min(1, Number(rawVolume) || 0));
  });

  socket.on("restart", () => {
    const room = rooms.get(socket.data.roomId);
    if (!room || room.status === "racing") return;
    room.status = "waiting";
    room.winner = null;
    beginRace(room);
  });

  socket.on("disconnect", () => {
    const room = rooms.get(socket.data.roomId);
    if (!room) return;
    room.racers.delete(socket.id);
    if (!room.racers.size) rooms.delete(room.id);
    else {
      if (room.status !== "racing") room.status = "waiting";
      broadcast(room);
    }
  });
});

setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) {
    const dt = Math.min(.08, Math.max(0, (now - room.lastTick) / 1000));
    room.lastTick = now;
    if (room.status === "countdown" && now >= room.startedAt) {
      room.status = "racing";
      broadcast(room);
    }
    if (room.status !== "racing") continue;
    for (const racer of room.racers.values()) {
      if (racer.finished) continue;
      const effort = Math.max(0, (racer.volume - .035) / .38);
      const target = Math.min(1, effort) * 13;
      racer.speed += (target - racer.speed) * Math.min(1, dt * 7);
      racer.speed *= .991;
      racer.distance = Math.min(finishDistance, racer.distance + racer.speed * dt);
      if (racer.distance >= finishDistance) {
        racer.finished = true;
        if (!room.winner) {
          room.winner = racer.id;
          room.status = "finished";
        }
      }
    }
    broadcast(room);
  }
}, 50);

server.listen(port, () => console.log(`Forest Sprint listening on http://localhost:${port}`));
