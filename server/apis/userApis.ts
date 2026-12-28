import { db } from '../server';
import type { Request, Response, NextFunction, Express } from 'express';
type userReturnMessage = {
    code : number,
    username : string,
    user_id : number
};

export function getUserIDbyUsername(username :string){
    const statement = db.prepare(`
        SELECT USER_ID FROM USERS WHERE USERNAME = ?
        `)
    const result =  statement.get(username) as { user_id: number } | undefined;;
    
    return result?.user_id;
}


export function getUsernameByUserID(user_id : number){
    const statement = db.prepare(`
        SELECT USERNAME FROM USERS WHERE USER_ID = ?
        `)
        
    const result =  statement.get(user_id) as { username : string } | undefined;
    console.log(result)
    return result?.username;
}

export function getSelf(req: Request, res :Response){
    const userReturnMessage : userReturnMessage = {
        code: 404,
        username: "blank",
        user_id: 6767676767
    }
    try{
        userReturnMessage.code = 200
        userReturnMessage.user_id = req.user_id as number;
        userReturnMessage.username = getUsernameByUserID(userReturnMessage.user_id) as string;
    }
    catch (error : any) {
        console.error(error)
    };
    res.status(userReturnMessage.code).json(userReturnMessage)
};