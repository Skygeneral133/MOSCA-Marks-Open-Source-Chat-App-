import { Socket } from "socket.io";
import { parseCookie } from "cookie";
import { checkTokenAuth, isAdminOfChannel, isMemberOfChannel } from "../authorizationLogic";
import { getRoomParentChannel } from "../roomApis";
import { getUserIDbyUsername, getUsernameByUserID } from "../userApis";
import { db } from "../../server";
import { time } from "node:console";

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
    socket.on("joinroom", (channel_id, room_id) => joinRoom(socket, channel_id, room_id));

    socket.on("leaveRoom", (channel_id, room_id) => leaveRoom(socket, channel_id, room_id));

    socket.on("sendChatMessage", (channel_id, room_id, message) => sendMessage(socket, room_id, message))
}

function joinRoom(socket: Socket, channel_id : number, room_id : number){
    if (!isMemberOfChannel(socket.data.user_id, channel_id)){
        return new Error("Not Authorized")
    }
    const strID = `${room_id}`;

    socket.join(strID);
};

function leaveRoom(socket: Socket, channel_id : number, room_id : number){
    if (!isMemberOfChannel(socket.data.user_id, channel_id)){
        return new Error("Not Authorized")
    }
    const strID = `${room_id}`;

    socket.leave(strID)
};

function sendMessage(socket: Socket, room_id : number, message : Message ){
    if (!isMemberOfChannel(socket.data.user_id, getRoomParentChannel(room_id))){
        return new Error("Not Authorized")
    }

    const strID = `${room_id}`;
    const userName = getUsernameByUserID(socket.data.user_id);
    const timestamp = Date.now();

    if (userName == undefined){
        return;
    };

    const returnMessage : MessageExposed = {
        senderName : userName,
        content : message.content,
        timestamp : timestamp
    };

    try{
        const statement = db.prepare(`
            INSERT INTO MESSAGES (ROOM_ID, SENDER, CONTENT, TIMESTAMP) VALUES ?,?,?,?;
            `)

        statement.run(room_id, socket.data.user_id, message.content, timestamp);
    }
    catch (error){
        console.error(error);
        return;
    }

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




