import { io } from "socket.io-client";

export const server = "http://localhost:3000"
export const socket = io(server, {
    withCredentials: true
});
