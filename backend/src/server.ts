import express from "express";

const app = express();

const PORT = 3000;

app.get("/", (req, res) => {
    res.send("🚀 Commutify Backend Running!");
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});