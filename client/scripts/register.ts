export async function register(username : string, password : string){
    console.log("Login Clicked")
    return true
};

function displayErrorMessage() {
    const errorMessage = document.getElementById("error-message") as HTMLElement;
    errorMessage.hidden = false;
};

