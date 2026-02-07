import express from "express";
import cors from "cors";
import fs from "fs";
import { WebSocketServer } from "ws";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const DB_FILE = "./storage.json";

let leads = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
let uidSet = new Set(leads.map(l => l.id));

function save() {
  fs.writeFileSync(DB_FILE, JSON.stringify(leads, null, 2));
}

const server = app.listen(PORT, () =>
  console.log("🚀 Backend running at http://localhost:" + PORT)
);

const wss = new WebSocketServer({ server });

function broadcast(data) {
  wss.clients.forEach(c => {
    if (c.readyState === 1) c.send(JSON.stringify(data));
  });
}

// API nhận UID từ Extension
app.post("/ingest", (req, res) => {
  const { id, avatar, name, link, friends, followers } = req.body;
  if (!id || uidSet.has(id)) return res.json({ ok: false });

  const lead = {
    stt: leads.length + 1,
    id,
    avatar,
    name,
    link,
    friends: friends || 0,
    followers: followers || 0,
    ai_score: null,
    ai_label: "ANALYZING"
  };

  leads.push(lead);
  uidSet.add(id);
  save();

  broadcast({ type: "NEW_LEAD", data: lead });

  // AI async (mock)
  setTimeout(() => {
    lead.ai_score = +(Math.random() * 10).toFixed(1);
    lead.ai_label =
      lead.ai_score > 8 ? "HOT" :
      lead.ai_score > 5 ? "WARM" : "COLD";
    save();
    broadcast({ type: "AI_UPDATE", data: lead });
  }, 800);

  res.json({ ok: true });
});

// API test
app.get("/test", (_, res) => {
  res.json({
    avatar: "https://i.pravatar.cc/80",
    name: "Nguyễn Văn A",
    link: "https://facebook.com/test",
    friends: 1200,
    followers: 3400,
    ai: "Tiềm năng"
  });
});
