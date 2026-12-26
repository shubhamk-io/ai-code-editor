import "dotenv/config"
import express from "express"

import cookieParser from "cookie-parser"
import { connectDb } from "./config/db.js";


const port = process.env.PORT || 8004;

const app = express();
app.use(express.json());
app.use(cookieParser())

app.get("/", (req, res) => {
    res.json({
        message: "Hello from Ai service"
    });
});



app.listen(port, () => {
    connectDb();
    console.log(`AI services started on PORT: ${port}`)
})