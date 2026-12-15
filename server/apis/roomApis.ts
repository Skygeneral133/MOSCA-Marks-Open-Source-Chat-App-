import type { Request, Response, NextFunction, Express } from 'express';
import { db } from '../server';
import { stat } from 'node:fs';

type RoomReturnMessage = {
    success: boolean,
    message: string,
    code: number,
    roomList : undefined | Room[]
};

type Room ={
    parent_channel : number,
    roomid : number,
    roomName : Text
}

export async function getRooms(request : Request, response: Response){
    //expects nothing
    const returnMessage : RoomReturnMessage = {
        success: false,
        message: "idfk what happened, LMFAO",
        code : 500,
        roomList: undefined
    };
    try{
        const statement = db.prepare(`SELECT * FROM ROOMS WHERE PARENT_CHANNEL = ?`);
        const roomList = await statement.all(request.params.channel_id) as Room[];
        returnMessage.success = true
        returnMessage.message = `Retrieved RoomList of length ${roomList.length}`
        returnMessage.code = 200;
        returnMessage.roomList = roomList
    }
    catch (error){
        console.error(error)
    }

    response.status(returnMessage.code).json(returnMessage)
};

export async function registerNewRoom(request : Request, response: Response){
    //expects the room name
    const returnMessage : RoomReturnMessage = {
        success: false,
        message: "idfk what happened, LMFAO",
        code : 500,
        roomList: undefined
    };
    try{
        const statement = db.prepare(`
            INSERT INTO ROOMS (PARENT_CHANNEL, ROOM_NAME)
            VALUES (?, ?)
            `);

        await statement.run(request.params.channel_id, request.body.room_name);
        returnMessage.success = true
        returnMessage.message = `Successfully inserted new room`
        returnMessage.code = 200;
    }
    catch (error){
        console.error(error)
    }

    response.status(returnMessage.code).json(returnMessage)
};

export async function deleteRoom(request : Request, response: Response){
    //expects nothing
    const returnMessage : RoomReturnMessage = {
        success: false,
        message: "idfk what happened, LMFAO",
        code : 500,
        roomList: undefined
    };
    try{
        const statement = db.prepare(`
            DELETE FROM ROOMS WHERE ROOM_NAME = ? AND PARENT_CHANNEL = ?
            `);

        await statement.run(request.params.room_id, request.params.channel_id);
        returnMessage.success = true
        returnMessage.message = `Successfully deleted that pos room`
        returnMessage.code = 200;
    }
    catch (error){
        console.error(error)
    }

    response.status(returnMessage.code).json(returnMessage)
};

export function getRoomByName(parentChannel: number, roomName : Text){
    const statement = db.prepare(`
        SELECT ROOM_ID
        FROM ROOMS
        WHERE ROOMS.PARENTCHANNEL = ? AND ROOMS.ROOM_NAME = ?
        `);
    const roomid = statement.get(parentChannel,roomName)

    return roomid;
};

export function getRoomParentChannel(room_id : number): number{
    const statement = db.prepare(`SELECT PARENT_CHANNEL FROM ROOMS WHERE ROOM_ID = ?`);
    const parent = statement.get(room_id) as { parent_channel: number };
    return parent.parent_channel as number;
}