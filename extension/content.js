let sent = new Set();

function extract() {
  document.querySelectorAll("a[href*='facebook.com']").forEach(a => {
    const id = a.href;
    if (sent.has(id)) return;

    const img = a.querySelector("img");
    if (!img) return;

    sent.add(id);

    fetch("http://localhost:3000/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        avatar: img.src,
        name: a.innerText || "Unknown",
        link: id,
        friends: 0,
        followers: 0
      })
    });
  });
}

setInterval(() => {
  window.scrollBy(0, 800);
  extract();
}, 800);
