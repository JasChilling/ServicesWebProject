const express = require("express");
const app = express();
app.use(express.json());

let zones = [];

// CREATE ZONE
app.post("/zones", (req, res) => {
  const zone = {
    id: zones.length + 1,
    name: req.body.name,
    vehicleCount: 0
  };
  zones.push(zone);
  res.json(zone);
});

// UPDATE TRAFFIC
app.post("/zones/:id/update", (req, res) => {
  const zone = zones.find(z => z.id == req.params.id);
  if (!zone) return res.sendStatus(404);

  zone.vehicleCount = req.body.count;

  let level = "LOW";
  if (zone.vehicleCount > 10) level = "MEDIUM";
  if (zone.vehicleCount > 20) level = "HIGH";

  res.json({ ...zone, level });
});

app.listen(3004, () => console.log("Traffic service 3004"));