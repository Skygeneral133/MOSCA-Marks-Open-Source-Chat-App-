import { config } from "dotenv";
import { io } from "socket.io-client";
config()
const BACKEND_ORIGIN = import.meta.env.VITE_BACKEND_URL;
if (!BACKEND_ORIGIN){
    throw new Error("Missing Backend Origin");
    
}
export const server = BACKEND_ORIGIN
export const socket = io(server, {
    withCredentials: true
});
