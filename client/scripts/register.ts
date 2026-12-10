import { server } from "./commonImports";
export async function register(username : string, password : string){
    const res = await fetch(server + "/user/new", {
        method : "POST",
        body : JSON.stringify({username: username, password: password}),
        credentials : "include",
        headers : {"Content-Type" : "application/json"}
    })
    const data = await res.json();
    if (data.success == false){
        displayErrorMessage()
        return false;
    }
    else{
        return data.success;   
    }
};

function displayErrorMessage() {
    const errorMessage = document.getElementById("error-message") as HTMLElement;
    errorMessage.hidden = false;
};

// app.post("/user/new", authLimiter, registerNewUser);