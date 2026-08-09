import express from "express";

import { errorMiddleware } from "./middleware/error.middleware";
import { apiRouter } from "./routes";

export const app = express();

app.use(express.json());
app.use("/", apiRouter);

app.use(errorMiddleware);