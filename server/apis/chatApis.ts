import type { Request, Response, NextFunction, Express } from 'express';
import { db } from '../server';
type chatReturnMessage = {
    success : boolean;
    message : string;
    code : number;
    chatList : chat[] | undefined;
};


type chat = {
    message_id : number,
    sender : string,
    content : string,
    timestamp : number
};


export function getChatMessages( request : Request, response: Response){
    const returnMessage : chatReturnMessage = {
        success : false,
        message : "IDK WHAT HAPPENED",
        code : 500,
        chatList : undefined
    };

    try {
        const statement = db.prepare(`
        SELECT MESSAGES.MESSAGE_ID as message_id, USERS.USERNAME AS sender, MESSAGES.CONTENT AS content, MESSAGES.TIMESTAMP as timestamp
        FROM MESSAGES, USERS
        WHERE MESSAGES.ROOM_ID = ?
        AND MESSAGES.message_id < ?
        AND MESSAGES.SENDER = USERS.USER_ID
        ORDER BY MESSAGES.MESSAGE_ID DESC
        LIMIT 50`);

        const result = statement.all( Number(request.params.room_id), Number(request.query.lastMessage_id)) as chat[];
        returnMessage.success = true;
        returnMessage.message = "Everything has been retrieve";
        returnMessage.code = 200;
        returnMessage.chatList = result;
    } catch (error) {
        console.error(error)
    }

    response.status(returnMessage.code).json(returnMessage);
};

export function postNewMessage(request : Request, response: Response){
    const returnMessage : chatReturnMessage = {
        success : false,
        message : "IDK WHAT HAPPENED",
        code : 500,
        chatList : undefined
    };

    try {
        const statement = db.prepare(`
            INSERT INTO MESSAGES (ROOM_ID, SENDER, CONTENT, TIMESTAMP)
            VALUES (?,?,?,?)
        `)

        statement.run(request.body.roomid,request.user_id,request.body.content, Date.now());
        returnMessage.success = true;
        returnMessage.message = "posted new message into room";
        returnMessage.code = 200;

    } catch (error) {
        console.error(error)
    }

    response.status(returnMessage.code).json(returnMessage);
};

