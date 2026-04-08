import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import contactRoutes from "./routes/contactRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

//  Middleware 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "../public")));

//  API Routes 
app.use("/api/contacts", contactRoutes);


app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});


// route not found error
app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong." });
});


// start server
app.listen(PORT, () => {
  console.log(`\n app is running → http://localhost:${PORT}\n`);
});
