import { io } from "socket.io-client";

export const socket = io("http://localhost:3000");
export const server = "http://localhost:3000"