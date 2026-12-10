import { selectedChannelID } from "./channel";
import { server, socket } from "./commonImports";

let curOffset = 0;
let curRoomID = 0;
let ready = false;
let messages = [] as chatMessage[];

type chatMessage = {
    message_id : number,
    sender : string,
    content : string,
    timestamp : number
};

type Room ={
    parent_channel : number,
    roomid : number,
    roomName : string
};

export function enterMessage(senderid: number, message: string) {
    // app.post("/channels/:channel_id/:rooms/messages", isMember, postNewMessage);
    const container = document.getElementById("error-space") as HTMLElement;
    if (message.length > 1000){
        displayErrorMessage(container, 413);     
    }
    if (message.includes("Mark") && message.includes("short")){
        displayErrorMessage(container, 418);
    }
    socket.emit("sentMessage", message)
};

export function displayErrorMessage(container : HTMLElement, errorCode : number){
    switch (errorCode){
        case 413: {
            container.textContent = "MESSAGE TOO LONG";
            break;
        };
        case 418:{
            container.textContent = "FORBIDDEN WORDS DETECTED TOGETHER";
            break;
        };
    };
};

export async function populateRoomSelect(channel_id : number){
    // app.get("/channels/:channel_id/rooms", isMember, getRooms);
    const res = await fetch(server + "/channels/" + channel_id + "/rooms", {
        method : "GET",
        credentials : "include",
        headers : {"Content-Type" : "application/json"}
    });
    const data = await res.json();
    console.log(data);
    let rooms: Room[] = data.roomList as Room[];
    const roomSelector = document.getElementById("room-select") as HTMLSelectElement;
    for (const room of rooms){
        const option = document.createElement("option");
        option.value = String(room.roomid);
        option.textContent = String(room.roomName);
        roomSelector.appendChild(option);
    }
};

export async function getNewMessages(channel_id : number, room_id? : number){
    let newMessages: chatMessage[] = [];
    if (!room_id == undefined){
        // app.get("/channels/:channel_id/:rooms/messages", isMember, getChatMessages);
        const res = await fetch(server + "/channels/" + channel_id + "/" + room_id + "/messages", {
            method : "GET",
            credentials : "include",
            headers : {"Content-Type" : "application/json"}
        });
        const data = await res.json();
        console.log(data);
        newMessages = data.chatList as chatMessage[];
    };

    messages.concat(newMessages.reverse()) as chatMessage[];
    curOffset = newMessages[newMessages.length-1].message_id;
    const container = document.getElementById("content-area");
    newMessages.forEach(element => {
        container?.appendChild(makeMessageElement(element))
    });
};

export function changeRoom(newRoom_id : number){
    curRoomID = newRoom_id;
    curOffset = 0;
    clearMessages();
    if (selectedChannelID){
        getNewMessages(selectedChannelID, newRoom_id);
    }
    
};

function clearMessages(){
    messages = [];
    if (selectedChannelID){
        getNewMessages(selectedChannelID);
    }
};

function makeMessageElement(message: chatMessage) {
    const messageElement = document.createElement("div");
    messageElement.className = "chat-message";

    const senderElement = document.createElement("div");
    senderElement.className = "message-sender";
    senderElement.textContent = message.sender;

    const contentElement = document.createElement("div");
    contentElement.className = "message-content";
    contentElement.textContent = message.content;

    const timestampElement = document.createElement("div");
    timestampElement.className = "message-timestamp";
    timestampElement.textContent = new Date(message.timestamp).toLocaleString();

    messageElement.append(
        senderElement,
        contentElement,
        timestampElement
    );

    return messageElement;
};

export async function addNewMemberToChannel(username: string){
    const res = await fetch(server + "/channels/" + selectedChannelID + "/user", {
    method : "POST",
    credentials : "include",
    body: JSON.stringify({username : username}),
    headers : {"Content-Type" : "application/json"}
});
    const data = await res.json();
    console.log(data);
    return data.success;
}

export async function addNewRoom(roomName: string){
    // app.post("/channels/:channel_id/rooms", isMember , isAdmin, registerNewRoom);
    const res = await fetch(server + "/channels/" + selectedChannelID + "/rooms", {
    method : "POST",
    credentials : "include",
    body: JSON.stringify({room_name : roomName}),
    headers : {"Content-Type" : "application/json"}
});
    const data = await res.json();
    console.log(data);
    return data.success;
}

// app.delete("/channels/:channel_id/:room_id", isMember, isAdmin, deleteRoom);
// app.delete("/channels/:channel_id", isMember, isAdmin, deleteChannel);
// app.delete("/channels/:channel_id/user", isMember, isAdmin, removeMemberFromChannel);
    // socket.on("joinroom", (channel_id, room_id) => joinRoom(socket, channel_id, room_id));

    // socket.on("leaveRoom", (channel_id, room_id) => leaveRoom(socket, channel_id, room_id));

    // socket.on("newMessage", (room_id, message, callback) => sendMessage(socket, room_id, message, callback))
