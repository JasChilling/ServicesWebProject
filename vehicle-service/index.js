const express = require("express");
const app = express();
app.use(express.json());

let vehicles = [];
let positions = [];

// ADD VEHICLE
app.post("/vehicles", (req, res) => {
  const vehicle = { id: vehicles.length + 1, ...req.body };
  vehicles.push(vehicle);
  res.json(vehicle);
});

// GET VEHICLES
app.get("/vehicles", (req, res) => {
  res.json(vehicles);
});

// ADD GPS POSITION
app.post("/positions", (req, res) => {
  const pos = {
    id: positions.length + 1,
    vehicleId: req.body.vehicleId,
    lat: req.body.lat,
    lng: req.body.lng,
    time: new Date()
  };
  positions.push(pos);
  res.json(pos);
});

// HISTORY
app.get("/vehicles/:id/history", (req, res) => {
  const history = positions.filter(p => p.vehicleId == req.params.id);
  res.json(history);
});

app.listen(3002, () => console.log("Vehicle service 3002"));