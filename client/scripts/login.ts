import { server } from "./commonImports";

export async function login(username : string, password : string){
    const stayLogged = document.getElementById("stay-login") as HTMLInputElement;
    const res = await fetch(server + "/user/login", {
        method : "POST",
        body : JSON.stringify({username: username, password: password, stayLogged : stayLogged.checked}),
        credentials : "include",
        headers : {"Content-Type" : "application/json"}
    })
    const data = await res.json();
    if (data.success == false){
        displayErrorMessage();
        return false;
    }
    return data.success;
};

function displayErrorMessage() {
    const errorMessage = document.getElementById("error-message") as HTMLElement;
    errorMessage.hidden = false;
};

export function showPassword() {
    const password = document.getElementById("password") as HTMLInputElement;
    if (password.type == "text"){
        password.type = "password";
    }
    else {
        password.type = "text";
    };
};

export async function checkForToken(){
    const res = await fetch(server + "/user/login/token", {
        method : "GET",
        credentials : "include",
    })
    const data = await res.json();
    return data.success;
}

// app.post("/user/login", authLimiter, loginUser);

