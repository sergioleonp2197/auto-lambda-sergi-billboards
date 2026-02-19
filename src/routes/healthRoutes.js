import express from "express";

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const healthCheck = {
            uptime: process.uptime(), 
            message: "OK",
            timestamp: Date.now(),
        };
        res.status(200).json(healthCheck);
    } catch (error) {
        res.status(503).json({ message: "Service Unavailable" });
    }
});

export default router;
