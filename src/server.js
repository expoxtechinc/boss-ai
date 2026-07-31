const express = require("express");

const app = express();

app.get("/", (req, res) => {
  res.send("BossNews AI is running 24/7 🚀");
});

app.get("/health", (req, res) => {
  res.status(200).send("OK");
});

const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
  console.log(`Web server running on port ${PORT}`);
});
