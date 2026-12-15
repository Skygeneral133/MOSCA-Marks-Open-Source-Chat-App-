import type { Request, Response, NextFunction, Express } from 'express';
import { db } from '../server';
import { getUserIDbyUsername } from "./userApis";

type ChannelReturnMessage = {
    success : boolean;
    message : string;
    code : number;
    channelList : Channel[] | undefined;
};

type Channel = {
    CHANNEL_ID: number;
    CHANNEL_NAME: string;
};

export function getChannels(request : Request, response: Response){
    //expects  nothing
    const returnMessage : ChannelReturnMessage ={
        success: false,
        message: "idfk what happened, LMFAO",
        code : 500,
        channelList: undefined
    };

    try {
        const statement = db.prepare(`
        SELECT CHANNELS.CHANNEL_ID, CHANNELS.CHANNEL_NAME
        FROM CHANNELS, CHANNEL_MEMBERS 
        WHERE CHANNELS.CHANNEL_ID = CHANNEL_MEMBERS.CHANNEL_ID
        AND CHANNEL_MEMBERS.USER_ID  = ?
        `);

        const result = statement.all(request.user_id) as Channel[];

        returnMessage.success = true;
        returnMessage.message = "Getting all shannels";
        returnMessage.code = 200;
        returnMessage.channelList = result;
    } catch (error) {
        console.error(error);
    }
    response.status(returnMessage.code).json(returnMessage);
};

export async function registerNewChannel(request : Request, response: Response){
    // expects channel name
    const returnMessage : ChannelReturnMessage = {
        success: false,
        message: "idfk what happened, LMFAO",
        code : 500,
        channelList: undefined
    };

    try {
        const statement = db.prepare(`
        INSERT INTO CHANNELS (channel_name, channel_admin)
        VALUES (?,?)
        `);

        const statement2 = db.prepare(`
        INSERT INTO CHANNEL_MEMBERS (channel_id, user_id)
        VALUES (?,?)
        `);
        
        const channelResult = await statement.run(request.body.channel_name, request.user_id).lastInsertRowid;
        await statement2.run(channelResult, request.user_id);

        returnMessage.success = true;
        returnMessage.message = "You've been inserted into the shannel";
        returnMessage.code = 200;
    } catch (error) {
        console.error(error)
    }
    response.status(returnMessage.code).json(returnMessage);
};

export async function deleteChannel(request : Request, response: Response){
    const returnMessage : ChannelReturnMessage ={
        success: false,
        message: "idfk what happened, LMFAO",
        code : 404,
        channelList: undefined
    };

    try {
        const statement = db.prepare(`
            DELETE FROM CHANNEL_MEMBERS WHERE CHANNEL_ID = ?
        `);

        const statement2 = db.prepare(`
            DELETE FROM CHANNELS WHERE CHANNEL_ID = ?
        `);
        const channel_id = request.params.channel_id
        await statement.run(channel_id);
        await statement2.run(channel_id);

        returnMessage.success = true;
        returnMessage.message = "its been deleted :P";
        returnMessage.code = 200;
    } catch (error) {
        console.error(error)
    }
    response.status(returnMessage.code).json(returnMessage);
};

export async function addNewMemberToChannel(request : Request, response: Response){
    const returnMessage : ChannelReturnMessage ={
        success: false,
        message: "idfk what happened, LMFAO",
        code : 404,
        channelList: undefined
    };

    try {
        const user_id = getUserIDbyUsername(request.body.username)
        if (user_id == undefined){
            returnMessage.message = 'user not found';
            return response.status(returnMessage.code).json(returnMessage);
        }
        const statement = db.prepare(`
            INSERT INTO CHANNEL_MEMBERS
            VALUES (?,?)
        `);
        const channel_id = request.params.channel_id

        await statement.run(channel_id, user_id);

        returnMessage.success = true;
        returnMessage.message = "The User is in!";
        returnMessage.code = 200;

    } catch (error) {
        console.error(error)
    }
    response.status(returnMessage.code).json(returnMessage);
};

export async function removeMemberFromChannel(request : Request, response: Response){
    const returnMessage : ChannelReturnMessage ={
        success: false,
        message: "idfk what happened, LMFAO",
        code : 404,
        channelList: undefined
    };

    try {
        const user_id = getUserIDbyUsername(request.body.username)
        if (user_id == undefined){
            returnMessage.message = 'user not found';
            return response.status(returnMessage.code).json(returnMessage);
        }
        const statement = db.prepare(`
            DELETE FROM CHANNEL_MEMBERS WHERE CHANNEL_ID = ? AND USER_ID = ?
        `);
        const channel_id = request.params.channel_id
        await statement.run(channel_id, user_id)

        returnMessage.success = true;
        returnMessage.message = "That BASTARD HAS BEEN KICKED!";
        returnMessage.code = 200;
    } catch (error) {
        console.error(error)
    }
    response.status(returnMessage.code).json(returnMessage);
};

