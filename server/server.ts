import express from "express";
import {createServer} from "http";
import { Server, Socket } from "socket.io"
import Database from "better-sqlite3";
import cookieParser from "cookie-parser";
import { bindApis } from "./apis/api";
import { authUserSocket, bindSockets } from "./apis/socket/socketbindingcode";
import cors from "cors";
import { config } from "dotenv";

config()

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN;
const DATABASE_PATH = process.env.DATABASE_PATH;
const PORT = process.env.PORT;

if (!FRONTEND_ORIGIN || !DATABASE_PATH || !PORT) {
    throw new Error("Missing required environment variables");
}

//initialize database
export const db = new Database(DATABASE_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

//intialize express server
const app = express();
app.use(cors({origin : [FRONTEND_ORIGIN],
        credentials : true}))
app.use(cookieParser());
app.use(express.json())
bindApis(app)

//create actual http server
const server = createServer(app);
const io = new Server(server , {
    cors: {
        origin : [FRONTEND_ORIGIN],
        credentials : true,
    }
});

//initialize sockets
io.use(authUserSocket);
io.on("connection", bindSockets);

//start listening
server.listen(PORT);
