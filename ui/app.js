const ws = new WebSocket("ws://localhost:3000");
const tbody = document.querySelector("tbody");
const rows = {};

ws.onmessage = e => {
  const msg = JSON.parse(e.data);

  if (msg.type === "NEW_LEAD") {
    const l = msg.data;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${l.stt}</td>
      <td><img src="${l.avatar}" width="40"></td>
      <td>${l.name}</td>
      <td><a href="${l.link}" target="_blank">Open</a></td>
      <td>${l.friends}</td>
      <td>${l.followers}</td>
      <td class="AI">...</td>
    `;
    tbody.appendChild(tr);
    rows[l.id] = tr;
  }

  if (msg.type === "AI_UPDATE") {
    const l = msg.data;
    const tr = rows[l.id];
    if (!tr) return;
    const td = tr.querySelector(".AI");
    td.textContent = `${l.ai_score} ${l.ai_label}`;
    td.className = "AI " + l.ai_label;
  }
};
