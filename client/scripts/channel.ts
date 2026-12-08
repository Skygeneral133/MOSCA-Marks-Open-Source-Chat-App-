type Channel = {
    CHANNEL_ID: number;
    CHANNEL_NAME: string;
};

const tempRoomID = 9999;
const testChannels = {
    channelList : [
        {CHANNEL_ID: 1, CHANNEL_NAME: "BOB"},
        {CHANNEL_ID: 2, CHANNEL_NAME: "BOB2"},
        {CHANNEL_ID: 3, CHANNEL_NAME: "BOB3"},
        {CHANNEL_ID: 4, CHANNEL_NAME: "BOB4"}
    ]};
let selectedChannelID: number | null = null;

export function retrieveAvaliableChannels(){
    const container = document.getElementById("channel-list") as HTMLElement;
//api call here
    testChannels.channelList.forEach(element => {
        makeChannelButton(element, container);
    });
};

function makeChannelButton(channel : Channel, container : HTMLElement){
    const div = document.createElement("div");
    div.className = "channel-button";
    div.id = `${channel.CHANNEL_ID}`;
    //in future proly should include things like name, desc, number of members
    div.textContent = `${channel.CHANNEL_NAME}`;

    div.addEventListener("click", () => {
        if (selectedChannelID !== null) {
            const strId = `${selectedChannelID}`;
            const lastSelected = document.getElementById(strId);
            lastSelected?.classList.remove("selected")
        }
        selectedChannelID = channel.CHANNEL_ID;
        div.classList.add("selected");
    })

    container.appendChild(div)
}

function joinChannel(){
//api call here to retrieve number of rooms
};
