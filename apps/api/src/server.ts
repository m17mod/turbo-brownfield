import express, { type Express } from "express";
import logger from "morgan";
import cors from "cors";
import path from "path";
import cookieParser from "cookie-parser";
import errorHandler from "./middlewares/error";
import emptyHandler from "./middlewares/empty";
import routes from "./routes/api";

export const createServer = (): Express => {
    const app = express();
    app
        .disable("x-powered-by")
        .use(logger("dev"))
        .use(express.urlencoded())
        .use(express.json())
        .use(emptyHandler)
        .set("query parser", "extended")
        .use(cors());

    app.use(cookieParser());
    app.use(express.static(path.join(__dirname, '../public')));

    // *** routes api *** //
    app.use('/api/v1', routes);

    // *** error handling middleware *** //
    app.use(errorHandler);

    return app;
};
