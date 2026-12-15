import { server } from "./commonImports";

export type Channel = {
    channel_id: number;
    channel_name: string;
};
export let currentChannel: Channel | null = null;;
let channelList = [] as Channel[];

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
    div.id = `${channel.channel_id}`;
    //in future proly should include things like name, desc, number of members
    div.textContent = `${channel.channel_name}`;

    div.addEventListener("click", () => {
        if (currentChannel != null) {
            const strId = `${currentChannel.channel_id}`;
            const lastSelected = document.getElementById(strId);
            lastSelected?.classList.remove("selected")
        }
        currentChannel = channel;
        console.log("current channel has been selected")
        div.classList.add("selected");
    })

    container.appendChild(div)
};

export async function makeChannel(channelName : string){
    //api call here
    const res = await fetch(server + "/channels", {
        method : "POST",
        credentials : "include",
        body: JSON.stringify({channel_name : channelName}),
        headers : {"Content-Type" : "application/json"}
    });
    const data = await res.json();
    console.log(data)
    return data.success
};