// import { socket } from "./socket";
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
    const container = document.getElementById("error-space") as HTMLElement;
    if (message.length > 1000){
        displayErrorMessage(container, 413);     
    }
    if (message.includes("Mark") && message.includes("Short")){
        displayErrorMessage(container, 418);
    }
    // socket.emit("sentMessage", senderid, message)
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

export function populateRoomSelect(){
    let rooms: Room[] = [
        { parent_channel: 1, roomid: 1, roomName: "general" },
        { parent_channel: 1, roomid: 2, roomName: "announcements" },
        { parent_channel: 1, roomid: 3, roomName: "off-topic" },
        { parent_channel: 2, roomid: 4, roomName: "typescript" },
        { parent_channel: 2, roomid: 5, roomName: "backend" },
        { parent_channel: 2, roomid: 6, roomName: "database" }
        ];//api call here
    const roomSelector = document.getElementById("room-select") as HTMLSelectElement;
    for (const room of rooms){
        const option = document.createElement("option");
        option.value = String(room.roomid);
        option.textContent = String(room.roomName);
        roomSelector.appendChild(option);
    }
};

export function populateMessages(){
    let newMessages: chatMessage[] = [];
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
    populateMessages();
};

function clearMessages(){
    messages = [];
    populateMessages();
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
