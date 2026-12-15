import { db } from '../server';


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

export function getUserIDByToken(token : string){
    
}