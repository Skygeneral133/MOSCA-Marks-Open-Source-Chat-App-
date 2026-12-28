import { Channel, currentChannel } from "./channel";
import { server, socket } from "./commonImports";

let curOffset = Number.MAX_SAFE_INTEGER;
let curRoomID = 0;
let messages = [] as chatMessage[];
let isLoadingMessages = false;
let hasMoreMessages = true;
let username : string;
let user_id : number;
let userPromise: Promise<{ username: string; user_id: number }> | null = null;

export type chatMessage = {
    message_id : number,
    sender : string,
    content : string,
    timestamp : number
};

type Room ={
    parent_channel : number,
    room_id : number,
    room_name : string
};

export function enterMessage(message: string) {
    // app.post("/channels/:channel_id/:rooms/messages", isMember, postNewMessage);
    const container = document.getElementById("error-space") as HTMLElement;
    if (message.length > 1000){
        displayErrorMessage(container, 413);     
        return;
    };
    if (message.includes("Mark") && message.includes("short")){
        displayErrorMessage(container, 418);
        return;
    };
    // socket.on("newMessage", (room_id, message, callback) => sendMessage(socket, room_id, message, callback))
    socket.emit("newMessage", curRoomID, {content : message}, logStuff);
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
        option.value = String(room.room_id);
        option.textContent = String(room.room_name);
        roomSelector.appendChild(option);
    };
    // Automatically join the first room
    if (rooms.length > 0 && currentChannel != null) {
        roomSelector.value = String(rooms[0].room_id);
        
        await changeRoom(rooms[0].room_id, currentChannel);
    }
};

export async function getNewMessages(channel_id : number, room_id : number){
    if (isLoadingMessages || !hasMoreMessages) return;
    isLoadingMessages = true;
    let newMessages: chatMessage[] = [];
        // app.get("/channels/:channel_id/:rooms/messages", isMember, getChatMessages);
        // request.body.room_id, request.body.lastMessage_id

    try {
        const res = await fetch(server + "/channels/" + channel_id + "/" + room_id + `/messages?lastMessage_id=${curOffset}`, {
            method : "GET",
            credentials : "include",
            headers : {"Content-Type" : "application/json"},
        });

        const data = await res.json();

        // api returns with order newer at [0]
        //first make it go with order [old -> new]
        newMessages = (data.chatList as chatMessage[]).reverse();
        if (newMessages.length < 50) hasMoreMessages = false;
        if (newMessages.length === 0) return;
        messages = newMessages.concat(messages)
        curOffset = messages[0].message_id;

        const container = document.getElementById("content-area");
        if (!container) return;
        const fragment = document.createDocumentFragment();
        const previousHeight = container.scrollHeight;
        const previousScrollTop = container.scrollTop;

        const elements = await Promise.all(
            newMessages.map(message => makeMessageElement(message))
        );

        elements.forEach(element => {
            fragment.appendChild(element);
        });


        container?.prepend(fragment);
        container.scrollTop = previousScrollTop + (container.scrollHeight - previousHeight);
    }
    catch (error){
        console.error("Failed to load messages:", error);
    }
    finally{
        isLoadingMessages = false;
    }

};
    
export async function changeRoom(newRoom_id : number, currentChannel : Channel){
    console.log(`changeroom has been run, connected to ${newRoom_id}`)
    await socket.emitWithAck("leaveRoom", currentChannel.channel_id, curRoomID)
    // socket.on("leaveRoom", (channel_id, room_id, callback) => leaveRoom(socket, channel_id, room_id, callback));
    hasMoreMessages = true;
    isLoadingMessages = false;
    curRoomID = newRoom_id;
    curOffset = Number.MAX_SAFE_INTEGER;
    clearMessages();
    // socket.on("joinroom", (channel_id, room_id, callback) => joinRoom(socket, channel_id, room_id, callback));

    await socket.emitWithAck("joinRoom", currentChannel.channel_id, curRoomID);
    if (currentChannel.channel_id){
        await getNewMessages(currentChannel.channel_id, newRoom_id);
        const container = document.getElementById("content-area");

        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    };
};

export async function whoAmI(){
    if (userPromise !== null) {
        return userPromise;
    }
    userPromise = (async() => {
        const res = await fetch(server + "/user", {
            method : "GET",
            credentials : "include",
        })
        const data = await res.json();
        username= data.username;
        user_id = data.user_id;
        return {username, user_id};
    })()

    return userPromise
}


function clearMessages(){
    messages = [];
    const container = document.getElementById("content-area");

    if (container) {
        container.replaceChildren();
    }
};

async function makeMessageElement(message: chatMessage) {
    const { username } = await whoAmI();
    const messageElement = document.createElement("div");

    const senderElement = document.createElement("div");
    senderElement.textContent = message.sender;

    const contentElement = document.createElement("div");
    contentElement.textContent = message.content;

    if (message.sender == username){
        messageElement.className = "self-chat-message";
        senderElement.className = "message-sender";
        contentElement.className = "message-content";
    }
    else{
        messageElement.className = "chat-message";
        senderElement.className = "message-sender";
        contentElement.className = "message-content";
    }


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

export async function addNewMemberToChannel(username: string, currentChannel : Channel){
    const res = await fetch(server + "/channels/" + currentChannel.channel_id + "/user", {
    method : "POST",
    credentials : "include",
    body: JSON.stringify({username : username}),
    headers : {"Content-Type" : "application/json"}
});
    const data = await res.json();
    console.log(data);
    return data.success;
}

export async function addNewRoom(roomName: string, currentChannel : Channel){
    console.log(currentChannel);
    // app.post("/channels/:channel_id/rooms", isMember , isAdmin, registerNewRoom);
    const res = await fetch(server + "/channels/" + currentChannel.channel_id + "/rooms", {
    method : "POST",
    credentials : "include",
    body: JSON.stringify({room_name : roomName}),
    headers : {"Content-Type" : "application/json"}
});
    const data = await res.json();
    console.log(data);
    return data.success;
}

function logStuff(message : string){
    console.log(message)
}

// app.delete("/channels/:channel_id/:room_id", isMember, isAdmin, deleteRoom);
// app.delete("/channels/:channel_id", isMember, isAdmin, deleteChannel);
// app.delete("/channels/:channel_id/user", isMember, isAdmin, removeMemberFromChannel);
export async function receiveMessage(message : chatMessage){
    console.log("Socket connected?", socket.connected);

    console.log("newmessage received")
    messages.push(message);
    const container = document.getElementById("content-area")   ;
    container?.appendChild(await makeMessageElement(message))
    if (container) {
        container.scrollTop = container.scrollHeight;
    }
};


//get new messsages
//spawn new message at the top