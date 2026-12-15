import { Socket } from "socket.io";
import { parseCookie } from "cookie";
import { checkTokenAuth, isAdminOfChannel, isMemberOfChannel } from "../authorizationLogic";
import { getRoomParentChannel } from "../roomApis";
import { getUserIDbyUsername, getUsernameByUserID } from "../userApis";
import { db } from "../../server";
import { time } from "node:console";
import { ok } from "node:assert";

type socketNext = (error?: Error) => void;
type Message ={
    content : string,
};

type MessageExposed = {
    senderName : string,
    content : string,
    timestamp : number
}

export function bindSockets(socket:Socket){
    socket.on("joinRoom", (channel_id, room_id, callback) => joinRoom(socket, channel_id, room_id, callback));

    socket.on("leaveRoom", (channel_id, room_id, callback) => leaveRoom(socket, channel_id, room_id, callback));

    socket.on("newMessage", (room_id, message, callback) => sendMessage(socket, room_id, message, callback))

}

function joinRoom(socket: Socket, channel_id : number, room_id : number, callback : (success : string) => void){
    if (!isMemberOfChannel(socket.data.user_id, channel_id)){
        return new Error("Not Authorized")
    }
    const strID = `${room_id}`;
    callback("Joined Room");
    socket.join(strID);
};

function leaveRoom(socket: Socket, channel_id : number, room_id : number, callback : (success : string) => void){
    if (!isMemberOfChannel(socket.data.user_id, channel_id)){
        return new Error("Not Authorized")
    }
    const strID = `${room_id}`;
    callback("Left Room");
    socket.leave(strID)
};

function sendMessage(socket: Socket, room_id : number, message : Message , callback : (success : string) => void) {
    console.log("User ID:", socket.data.user_id);
    console.log("Room ID:", room_id);
    console.log("Parent Channel:", getRoomParentChannel(room_id));
    if (!isMemberOfChannel(socket.data.user_id, getRoomParentChannel(room_id))){
        console.log("not authorized")
        return new Error("Not Authorized")
    }

    const strID = `${room_id}`;
    console.log("STRID IS" + strID)
    const userName = getUsernameByUserID(socket.data.user_id);
    console.log(userName)
    const timestamp = Date.now();

    if (userName == undefined){
        console.log("username is undefined");
        return;
    };
    console.log("WE got here")
    let returnMessage = {
                message_id: 0,
                sender: userName,
                content: message.content,
                timestamp
            };
    try{
        const statement = db.prepare(`
            INSERT INTO MESSAGES (ROOM_ID, SENDER, CONTENT, TIMESTAMP) VALUES (?,?,?,?);
            `)

        const result = statement.run(room_id, socket.data.user_id, message.content, timestamp);
        console.log("WE got here2")
        returnMessage = {
            message_id: Number(result.lastInsertRowid),
            sender: userName,
            content: message.content,
            timestamp
        };
    }
    catch (error){
        console.log("fuck you")
        callback("Fuck you");
        console.error(error);
        return;
    }
    callback("ok")
    console.log("TIME TO EMIT HHEHEHEHEHEH")
    socket.nsp.to(strID).emit("newMessage", returnMessage);
};

export function authUserSocket(socket: Socket, next: socketNext){
    const cookieHeader = socket.handshake.headers.cookie;

    if (cookieHeader == undefined){
        return next(new Error("No Token"))
    }

    const cookies = parseCookie(cookieHeader);
    const token = cookies.session;

    if (token == undefined){
        return next(new Error("No Token"))
    }

    const result = checkTokenAuth(token);

    if (!result.valid){
        return next (new Error("Unauthorized"));
    }
    socket.data.user_id = result.user_id;
    next()
};




