import express from "express";
import "dotenv/config";

import { prisma } from "./config/prisma.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Express + Typescript server running");
})

app.get("/users", async (req, res) => {
    try {
        const users = await prisma.user.findMany();
        // console.log("users found");
        res.status(200).json({
            success: true,
            data: users,
        })
    } catch (error) {
        console.error(error);

        res.status(500).json({
        success: false,
        message: "Failed to fetch users",
        });
    }
})

const PORT = process.env.PORT;
app.listen(PORT, () => {
    console.log(`Server is running at PORT ${PORT}`);
})