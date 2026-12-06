const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (_req, res) => {
  res.json({
    success: true,
    server: "OLLIE WEB API",
    status: "online",
    version: "1.0.0"
  });
});

app.get("/api/products", (_req, res) => {
  res.json({
    success: true,
    products: [
      { id: 1, name: "Premium", price: 199, description: "แพ็กเกจเริ่มต้น" },
      { id: 2, name: "VIP", price: 399, description: "แพ็กเกจเต็มรูปแบบ" }
    ]
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`OLLIE WEB running on port ${PORT}`);
});
