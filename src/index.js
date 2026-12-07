import ApiRoutes from "./routes/api.js";
import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();

const PORT = process.env.PORT || 8000;

app.use(express.json());

app.use(express.urlencoded({ extended: false }));

app.use(cors());

app.use("/api", ApiRoutes);

app.use((req, res) => {

    res.status(404).json({ message: "Route Not Found" });

});

app.use((err, req, res, next) => {

    console.error(err);

    res.status(500).json({ message: "Internal Server Error" });

});

app.listen(PORT, () => { console.log(`Server Is Running On PORT ${PORT}`); });

export default app;