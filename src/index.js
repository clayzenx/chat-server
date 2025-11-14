import express from "express";
import cors from "cors";

const messages = [];

express()
  .use(cors())
  .use(express.json())
  .get("/", (req, res) =>
    res.send("Hello from Express, go to /messages to see all messages"),
  )

  .get("/messages", (req, res) => res.send(messages))

  .post("/message", (req, res) => {
    try {
      messages.push(req.body.message);
      res.send({ status: "success", messages });
    } catch (e) {
      res.status(500).send({ error: e.message });
    }
  })

  .listen(3000, () => console.log("Server running on http://localhost:3000"));
