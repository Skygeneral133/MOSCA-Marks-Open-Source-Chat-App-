import type { Request, Response, NextFunction } from 'express';
import { db } from '../server';
import bcrypt from 'bcrypt'
import crypto from 'node:crypto';
import { checkTokenAuth } from './authorizationLogic';

type loginReturnMessage = {
    success : boolean,
    message : string,
    code : number,
    user_id : number | null
};

type user = {
    user_id : number,
    username : string,
    passwordhash : string
}



export async function registerNewUser(request: Request, response :Response){
    // needs a username and password in req body
    const returnMessage : loginReturnMessage = {
        success : false ,
        message : "idfk what happened I'm ngl LMAOOOO",
        code : 500,
        user_id : null
    };

    const statement = db.prepare(`
        INSERT INTO USERS (USERNAME, PASSWORDHASH) 
        VALUES (?,?)
        `);
    
    try {
        const saltRounds : number = 10;
        const hashedPassword : string = await bcrypt.hash(request.body.password, saltRounds);

        statement.run(request.body.username, hashedPassword);
        returnMessage.success = true;
        returnMessage.message = `Successfully added user with username:${request.body.username}`;
        returnMessage.code = 201;
    }

    catch (error : any) {
        if (error.errcode == 2067){
            returnMessage.success = false;
            returnMessage.message = `Username taken`;
            returnMessage.code = 409;
        }
        else {
            console.error(error);
        }
    };

    response.status(returnMessage.code).json(returnMessage);
};

export async function loginUser(request: Request, response :Response){
    // needs a username and password in req body and stayLogged bool in req body
    const returnMessage : loginReturnMessage = {
        success : false ,
        message : "idfk what happened I'm ngl LMAOOOO",
        code : 500,
        user_id : null
    };

    const statement = db.prepare(`
        SELECT *
        FROM USERS
        WHERE USERNAME = ?
        `);

    const result = statement.get(request.body.username) as user | undefined;;

    if (result === undefined){
        returnMessage.success = false;
        returnMessage.message = "Wrong Username or Password"
        returnMessage.code = 404
        return response.status(returnMessage.code).json(returnMessage);
    }

    try {
        const getIN : boolean = await bcrypt.compare(request.body.password, result.passwordhash);
        if (getIN){
            const sessionToken = createSessionToken(result.user_id, request.body.stayLogged);
            returnMessage.success = true;
            returnMessage.message = "Successful Login!"
            returnMessage.code = 200
            returnMessage.user_id = result.user_id;
            response.cookie("session", sessionToken, {
                httpOnly: true,
                sameSite: "lax",
                secure: false,
            });
            if (request.body.stayLogged == true){
                response.cookie("session", sessionToken, {
                httpOnly: true,
                sameSite: "lax",
                secure: false,
                maxAge: (24 *60 * 60 * 1000 * 7)
            });

            }
        }
        else{
            returnMessage.success = false;
            returnMessage.message = "Wrong Username or Password"
            returnMessage.code = 401
        }
    }
    catch (error: any){
        console.error(error);
    }

    response.status(returnMessage.code).json(returnMessage);
};

function createSessionToken(user_id : number, stayLogged: boolean){
    const sessionToken = crypto.randomUUID();
    const hashedToken : string = crypto.createHash("sha256").update(sessionToken).digest("hex");
    const expires_at = Date.now() + (24 *60 * 60 * 1000 * 7)
    const statement = db.prepare(`
        INSERT INTO SESSIONS (session_token_hash, user_id, expires_at, stay_logged) 
        VALUES (?,?,?,?)
        `);
    statement.run(hashedToken, user_id, expires_at, stayLogged? 1: 0);
    return sessionToken;
};

export async function loginWithToken(request: Request, response : Response){
    const returnMessage : loginReturnMessage = {
        success : false ,
        message : "no session token provided",
        code : 401,
        user_id : null
    };

    if (request.cookies?.session == undefined){
        return response.status(returnMessage.code).json(returnMessage);
    }
    else if (checkTokenAuth(request.cookies?.session).valid == true){
        returnMessage.success = true
        returnMessage.message = "Session Token Accepted"
        returnMessage.code = 200
        returnMessage.user_id = checkTokenAuth(request.cookies?.session).user_id
    }
    response.status(returnMessage.code).json(returnMessage);
}

export async function checkAuth(request: Request, response : Response, next : NextFunction){
    const returnMessage : loginReturnMessage = {
        success : false ,
        message : "idfk what happened I'm ngl LMAOOOO",
        code : 500,
        user_id : null
    };

    const sessionToken = request.cookies?.session;

    if (typeof sessionToken !== "string"|| sessionToken.length === 0){
        returnMessage.success = false
        returnMessage.message = "No Session Token"
        returnMessage.code = 401
        return response.status(returnMessage.code).json(returnMessage);
    };

    const result = checkTokenAuth(sessionToken);
    
    if (!result.valid){
        returnMessage.success = false
        returnMessage.message = "Invalid Session Token"
        returnMessage.code = 401
        return response.status(returnMessage.code).json(returnMessage);
    };

    if (result.extend){
        response.cookie("session", sessionToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 24*60*60*1000*7
        })};
    
    if (result.user_id !== null){
        request.user_id = result.user_id;
    }

    next()
};