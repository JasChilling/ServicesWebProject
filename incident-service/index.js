const express = require("express");
const app = express();
app.use(express.json());

let incidents = [];

// CREATE
app.post("/incidents", (req, res) => {
  const incident = {
    id: incidents.length + 1,
    type: req.body.type,
    status: "Signalé"
  };
  incidents.push(incident);
  res.json(incident);
});

// GET ALL
app.get("/incidents", (req, res) => {
  res.json(incidents);
});

// UPDATE STATUS
app.put("/incidents/:id", (req, res) => {
  const incident = incidents.find(i => i.id == req.params.id);
  if (incident) {
    incident.status = req.body.status;
    res.json(incident);
  } else {
    res.status(404).send("Not found");
  }
});

app.listen(3003, () => console.log("Incident service 3003"));