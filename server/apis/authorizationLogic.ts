import { db } from "../server";
import crypto from 'node:crypto';

type session = {
    session_id : number,
    session_token_hash : string,
    user_id : number, 
    expires_at : number,
    stay_logged : number
}

export type cookieCheckReturn = {
    valid: boolean,
    user_id : number | null,
    extend : boolean
};

export function isMemberOfChannel(user_id : number, channel_id: number){
    let result = false;
    try {
        console.log("we got here")
        const statement = db.prepare(`
            SELECT *
            FROM CHANNEL_MEMBERS
            WHERE USER_ID = ? AND CHANNEL_ID = ?
        `);

        const data = statement.get(user_id, channel_id);
        if (data !== undefined){
            result = true;
        };
        console.log("test")
    } catch (error) {
        console.error(error);
    }
    return result;
};

export function isAdminOfChannel(user_id : number, channel_id: number){
    let result = false;
    try {
        const statement = db.prepare(`
            SELECT *
            FROM CHANNELS
            WHERE channel_admin = ? AND CHANNEL_ID = ?
        `)

        const data = statement.get(user_id, channel_id);
        if (data !== undefined){
            result = true;
        };

    } catch (error) {
        console.error(error);
    }
    return result;
};

export function checkTokenAuth(token: string){
    const returnObject : cookieCheckReturn  = {
        valid: false,
        user_id: null,
        extend: false
    };
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const statement = db.prepare(`
        SELECT * 
        FROM SESSIONS 
        WHERE session_token_hash = ?
        `);
    const sessionResult = statement.get(tokenHash) as session | undefined;

    if (sessionResult == undefined || sessionResult.expires_at < Date.now()){
        return returnObject;
    }

    returnObject.user_id = sessionResult.user_id;
    returnObject.valid = true;

    if (sessionResult.expires_at - Date.now() < 24*60*60*1000 && sessionResult.stay_logged === 1) {
        const newExpiresAt =
            Date.now() + 24*60*60*1000*7;

        const updateStatement = db.prepare(`
            UPDATE SESSIONS
            SET expires_at = ?
            WHERE session_token_hash = ?
        `);

        updateStatement.run(
            newExpiresAt,
            tokenHash
        );
        returnObject.extend = true;
    }
    return returnObject;
}