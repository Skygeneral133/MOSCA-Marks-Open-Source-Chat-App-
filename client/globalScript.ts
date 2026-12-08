import { login, showPassword} from "./scripts/login"
import { routes } from "./scripts/routes";
import "doodle.css/doodle.css";
import "./style.css";
import { register } from "./scripts/register";
import { retrieveAvaliableChannels } from "./scripts/channel";
import { enterMessage, populateMessages, populateRoomSelect } from "./scripts/chat";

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
    routeToo(route);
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

function gotoChat(){
    routeFunc("/chats");
}

function routeToo(pageLoc:string){
    switch (pageLoc){
        case "/":{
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
            joinChannelButton.addEventListener("click", gotoChat)
            break;
        }
        case "/chats":{
            populateRoomSelect()
            populateMessages()
            const enterMessageButton = document.getElementById("send-message-button")
            enterMessageButton?.addEventListener("click", () => enterMessage(1,"test"));
            break;
        }
        case "/register":{
            const registerForm =  document.getElementById("register-form") as HTMLFormElement;
            registerForm.addEventListener("submit", handleRegisterSubmission);
            break;
        }
        default:{
            break;
        }
    }
};

window.addEventListener("popstate", () => {routeFunc(window.location.pathname, false);});
await routeFunc(window.location.pathname, false);
