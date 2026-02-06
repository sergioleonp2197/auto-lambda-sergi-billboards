import "dotenv/config";
import express from "express";
import serverless from "aws-serverless-express";
import { pathToFileURL } from "url";
import userShippingRoutes from "./routes/userShippingRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";

const app = express();
app.use(express.json());

app.use('/auto-lambda-alphaverse-user-shipping-details/health', healthRoutes);
app.use('/auto-lambda-alphaverse-user-shipping-details/user-shipping-details', userShippingRoutes);

const server = serverless.createServer(app);

const PORT = process.env.PORT || 3000;

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
}

export const lambda_handler = (event, context) => {
    return serverless.proxy(server, event, context);
};
