export async function login(username : string, password : string){
    console.log("Login Clicked")
    return true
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

