import express from "express";
import {createServer} from "http";
import { Server, Socket } from "socket.io"
import Database from "better-sqlite3";
import cookieParser from "cookie-parser";
import { bindApis } from "./apis/api";
import { authUserSocket, bindSockets } from "./apis/socket/socketbindingcode";
import cors from "cors";

//initialize database
export const db = new Database("./database/mosca.db");
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

//intialize express server
const app = express();
app.use(cors({origin : ['http://localhost:5173'],
        credentials : true}))
app.use(cookieParser());
app.use(express.json())
bindApis(app)

//create actual http server
const server = createServer(app);
const io = new Server(server , {
    cors: {
        origin : ['http://localhost:5173'],
        credentials : true,
    }
});

//initialize sockets
io.use(authUserSocket);
io.on("connection", bindSockets);

//start listening
server.listen(3000);
