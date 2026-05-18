const express = require("express");
const app = express();
app.use(express.json());

let notifications = [];

app.post("/notifications", (req, res) => {
  const notif = {
    id: notifications.length + 1,
    message: req.body.message,
    read: false
  };
  notifications.push(notif);
  res.json(notif);
});

app.get("/notifications", (req, res) => {
  res.json(notifications);
});

app.put("/notifications/:id/read", (req, res) => {
  const notif = notifications.find(n => n.id == req.params.id);
  if (notif) {
    notif.read = true;
    res.json(notif);
  }
});

app.listen(3005, () => console.log("Notification service 3005"));