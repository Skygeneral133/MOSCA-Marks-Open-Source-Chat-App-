import { server } from "./commonImports";

type Channel = {
    CHANNEL_ID: number;
    CHANNEL_NAME: string;
};

let channelList = [] as Channel[];
export let selectedChannelID: number | null = null;

export async function retrieveAvaliableChannels(){
    const container = document.getElementById("channel-list") as HTMLElement;
    //api call here
    const res = await fetch(server + "/channels", {
        method : "GET",
        credentials : "include",
        headers : {"Content-Type" : "application/json"}
    })
    const data = await res.json();
    if (data.channelList == undefined){
        return;
    };
    channelList = data.channelList;
    console.log(data)
    channelList.forEach(element => {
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
};

export async function makeChannel(channelName : string){
    //api call here
    const res = await fetch(server + "/channels", {
        method : "POST",
        credentials : "include",
        body: JSON.stringify({channelName : channelName}),
        headers : {"Content-Type" : "application/json"}
    });
    const data = await res.json();
    console.log(data)
    return data.success
};