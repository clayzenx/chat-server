import express from "express";
import cors from "cors";

const messages = [];
const pendingResponses = [];

express()
  .use(cors())
  .use(express.json())

  .get("/", (req, res) =>
    res.send("Hello from Express, go to /messages to see all messages"),
  )

  .get("/messages", (req, res) => res.send(messages))

  .post("/message", (req, res) => {
    try {
      let newMessage = req.body.message
      console.log('New message posted:', newMessage)
      messages.push(newMessage);

      // Важный момент! Уведомляем всех ожидающих клиентов о новом сообщении
      notifyAllClients(newMessage);

      res.send({ status: "success", messages });
    } catch (e) {
      res.status(500).send({ error: e.message });
    }
  })

  // Маршрут для ожидания сообщений (Long Polling)
  .get("/wait-for-new-message", (req, res) => {
    // Сохраняем объект ответа, чтобы ответить на него позже
    pendingResponses.push(res);

    // (Опционально) Таймаут, чтобы клиент не ждал вечно
    req.on("close", () => {
      // Если клиент закрыл соединение, удаляем его из очереди
      const index = pendingResponses.indexOf(res);
      if (index !== -1) pendingResponses.splice(index, 1);
    });
  })

  .listen(3000, () => console.log("Server running on http://localhost:3000"));



// Функция для уведомления всех клиентов
function notifyAllClients(newMessage) {
  // Отправляем сообщение каждому клиенту, который ждет
  pendingResponses.forEach((res) => {
    res.json({ newMessage }); // Отправляем новое сообщение всем ожидающим клиентам
  });
  // Очищаем массив, так как на каждый ответ клиент подключится заново
  pendingResponses.length = 0;
}

