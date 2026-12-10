import { db } from '../server';


export function getUserIDbyUsername(username :string){
    const statement = db.prepare(`
        SELECT USER_ID FROM USERS WHERE USERNAME = ?
        `)
    const result =  statement.get(username) as { USER_ID: number } | undefined;;
    
    return result?.USER_ID;
}


export function getUsernameByUserID(user_id : number){
    const statement = db.prepare(`
        SELECT USERNAME FROM USERS WHERE USER_ID = ?
        `)
    const result =  statement.get(user_id) as { USERNAME : string } | undefined;
    
    return result?.USERNAME;
}

export function getUserIDByToken(token : string){
    
}