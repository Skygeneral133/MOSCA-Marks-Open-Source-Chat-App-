import { checkForToken, login, showPassword} from "./scripts/login"
import { routes } from "./scripts/routes";
import "doodle.css/doodle.css";
import "./style.css";
import { register } from "./scripts/register";
import { currentChannel, makeChannel, retrieveAvaliableChannels } from "./scripts/channel";
import { addNewMemberToChannel, addNewRoom, changeRoom, enterMessage, getNewMessages, populateRoomSelect, receiveMessage, chatMessage } from "./scripts/chat";
import { socket } from "./scripts/commonImports";
import { server } from "../client/scripts/commonImports";


//Takes in a route, must be a string thats in the dictionary of routes.ts
async function routeFunc(route: string, registerHistory=true) {
    const fullroute = routes[route] || routes["404"]
    
    if (registerHistory){
        window.history.pushState({}, "", route);
    }
    
    const response = await fetch(fullroute);
    const html = await response.text();
    const mainPage = document.getElementById("main-content") as HTMLElement;
    mainPage.innerHTML = html;
    await routeToo(route);
};

function gotoRegister(){
    routeFunc("/register");
};

async function handleLoginSubmission(event: SubmitEvent){
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement
    const data = new FormData(form);
    const username :string = data.get("username") as string;
    const password : string = data.get("password") as string;
    const success = await login(username,password);
    if (success){
        routeFunc("/channels")
    };
};

async function handleRegisterSubmission(event : SubmitEvent){
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement
    const data = new FormData(form);
    const username :string = data.get("username") as string;
    const password : string = data.get("password") as string;
    const success = await register(username,password);
    if (success){
        routeFunc("/");
    };
};

async function handleChannelMakeSubmission(event : SubmitEvent){
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement
    const data = new FormData(form);
    const channelName : string = data.get("channel-name") as string
    const success = await makeChannel(channelName);
    if (success){
        routeFunc("/channels");
    };
};

async function handleMemberMakeSubmission(event : SubmitEvent){
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement
    const data = new FormData(form);
    const memberName : string = data.get("member-name") as string
    if (currentChannel != null){
        const success = await addNewMemberToChannel(memberName, currentChannel);
        if (success){
            routeFunc("/chats");
        }
    }
};

async function handleRoomMakeSubmission(event : SubmitEvent){
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement
    const data = new FormData(form);
    const roomName : string = data.get("room-name") as string
    console.log("Before addNewRoom:", currentChannel);
    if (currentChannel != null){
        const success = await addNewRoom(roomName, currentChannel);
        if (success){
            routeFunc("/chats");
        }
    }
};

async function handleChangeRoom(event : Event){
    const selectedvalue = Number((event.target as HTMLSelectElement).value);
    if (currentChannel != null){
        changeRoom(selectedvalue, currentChannel);
    }

};

async function handleEnterKey(chatInput : HTMLInputElement, event : KeyboardEvent){
    if (event.key == "Enter" && !event.shiftKey){
        event.preventDefault();
        enterMessage(chatInput.value);
        chatInput.value = "";
    };
}

function gotoChat(){    
    routeFunc("/chats");
}

function gotoNewChannel(){
    routeFunc("/channels/new");
};

function gotoNewRoom(){
    routeFunc("/rooms/new");
};

function gotoNewMember(){
    routeFunc("/channels/member/new");
};

async function routeToo(pageLoc:string){
    switch (pageLoc){
        case "/":{
            if (await checkForToken()){
                routeFunc("/channels")
                return;
            }
            const showPasswordButton = document.getElementById("show-password-button") as HTMLButtonElement;
            showPasswordButton.addEventListener("click", showPassword);

            const loginForm = document.getElementById("login-form") as HTMLFormElement;
            loginForm.addEventListener("submit", handleLoginSubmission);

            const registerButton =  document.getElementById("register-button") as HTMLButtonElement;
            registerButton.addEventListener("click", gotoRegister);
            break;
        }

        case "/channels":{
            retrieveAvaliableChannels();
            const joinChannelButton = document.getElementById("join-channel-button") as HTMLButtonElement;
            joinChannelButton.addEventListener("click", () => gotoChat())
            const makeChannelButton = document.getElementById("new-channel-button") as HTMLButtonElement;
            makeChannelButton.addEventListener("click", gotoNewChannel)
            break;
        }

        case "/chats":{
            if (currentChannel != null){
                populateRoomSelect(currentChannel.channel_id as number)
            }
            else{
                routeFunc("/channels")
            }
            const chatInput = document.getElementById("chat-text-input") as HTMLInputElement;

            const enterMessageButton = document.getElementById("send-message-button") as HTMLButtonElement;
            enterMessageButton?.addEventListener("click", () => {
                enterMessage(chatInput.value);
                chatInput.value = ""
            }
            );

            const addNewMemberButton = document.getElementById("add-new-member") as HTMLButtonElement;
            addNewMemberButton?.addEventListener("click", gotoNewMember)

            const addNewRoomButton = document.getElementById("add-new-room") as HTMLButtonElement;
            addNewRoomButton?.addEventListener("click", gotoNewRoom)

            const roomSelect = document.getElementById("room-select") as HTMLSelectElement;
            roomSelect.addEventListener("change", handleChangeRoom);

            chatInput.addEventListener("keydown", (event: KeyboardEvent) =>{handleEnterKey(chatInput, event)})

            const messageContainer = document.getElementById("content-area") as HTMLElement;

            messageContainer.addEventListener("scroll", async () => {
                if (messageContainer.scrollTop <= 100 && currentChannel != null) {
                    await getNewMessages(currentChannel.channel_id, Number(roomSelect.value));
                }
            });
            break;
        }

        case "/register":{
            const registerForm =  document.getElementById("register-form") as HTMLFormElement;
            registerForm.addEventListener("submit", handleRegisterSubmission);
            break;
        }

        case "/channels/new":{
            const registerForm =  document.getElementById("channel-form") as HTMLFormElement;
            registerForm.addEventListener("submit", handleChannelMakeSubmission);
            break;
        }

        case "/rooms/new":{
            const registerForm =  document.getElementById("room-form") as HTMLFormElement;
            registerForm.addEventListener("submit", handleRoomMakeSubmission);
            break;
        }

        case "/channels/member/new":{
            const registerForm =  document.getElementById("member-form") as HTMLFormElement;
            registerForm.addEventListener("submit", handleMemberMakeSubmission);
            break;
        }
        
        default:{
            break;
        }
    }
};

window.addEventListener("popstate", () => {routeFunc(window.location.pathname, false);});
await routeFunc(window.location.pathname, false);

socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
});

socket.on("disconnect", (reason) => {
    console.log("Socket disconnected:", reason);
});

socket.on("connect_error", (error) => {
    console.error("Socket connection error:", error.message);
});

socket.on("newMessage", (message: chatMessage) => {
    receiveMessage(message);
});