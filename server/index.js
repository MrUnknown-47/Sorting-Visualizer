const express = require("express");
const path = require("path");
const fs = require("fs");
const app = express();
const server = require("http").createServer(app);

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

// Serve client folder if present
const clientDir = path.join(__dirname, "..", "client");
if (fs.existsSync(clientDir)) {
  app.use(express.static(clientDir));
}

app.get("/", (req, res) => {
  const clientIndex = path.join(__dirname, "..", "client", "index.html");
  const rootIndex = path.join(__dirname, "..", "index.html");

  // Prefer client/index.html if it exists, otherwise fallback to project root index.html
  let fileToSend = null;
  if (fs.existsSync(clientIndex)) {
    fileToSend = clientIndex;
  } else if (fs.existsSync(rootIndex)) {
    fileToSend = rootIndex;
  }

  if (!fileToSend) {
    console.error("No index.html found in client/ or project root");
    return res.status(404).send("index.html not found");
  }

  res.sendFile(fileToSend, (err) => {
    if (err) {
      console.error("Error sending file:", err);
      // If sendFile fails, avoid crashing and return a readable error to client
      if (!res.headersSent) {
        res.status(err.status || 500).send(err.message || "Server error");
      }
    }
  });
});
