import type { Request, Response, NextFunction, Express } from 'express';
import { rateLimit } from 'express-rate-limit';
import { isMemberOfChannel, isAdminOfChannel } from './authorizationLogic';
import { checkAuth, loginUser, loginWithToken, registerNewUser } from './loginApis';
import { addNewMemberToChannel, deleteChannel, getChannels, registerNewChannel, removeMemberFromChannel } from './channelApis';
import { getRooms, registerNewRoom, deleteRoom } from './roomApis';
import { getChatMessages, postNewMessage } from './chatApis';
import { getSelf } from './userApis';

const internalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10
})

type authReturnMessage = {
    success : boolean,
    code : number,
    message: String
}

function isMember(req: Request, res: Response, next: NextFunction){
    const returnMessage : authReturnMessage ={
        success : false,
        code : 500,
        message : "An UnknownError Occured"
    };

    try {
        const user_id = req.user_id as number;
        const channel_id = Number(req.params.channel_id); 
        console.log("We got to member")
        if (!isMemberOfChannel(user_id, channel_id)){
            returnMessage.code = 401
            returnMessage.message = "You aren't Authorized"
            return res.status(returnMessage.code).json(returnMessage);
        }

    } catch (error) {
        console.error(error)
        return res.status(returnMessage.code).json(returnMessage);
    }

    next();
}

function isAdmin(req: Request, res: Response, next: NextFunction){
    const returnMessage : authReturnMessage ={
        success : false,
        code : 500,
        message : "An UnknownError Occured"
    };

    try {
        const user_id = req.user_id as number;
        const channel_id = Number(req.params.channel_id); 
        console.log("We got to admin")
        if (!isAdminOfChannel(user_id, channel_id)){
            returnMessage.code = 401
            returnMessage.message = "You aren't Authorized"
            return res.status(returnMessage.code).json(returnMessage);
        }

    } catch (error) {
        console.error(error)
        return res.status(returnMessage.code).json(returnMessage);
    }

    next();
}

export function bindApis(app : Express) {
    //public
    app.post("/user/new", authLimiter, registerNewUser);
    app.post("/user/login", authLimiter, loginUser);
    app.get("/user/login/token", authLimiter, loginWithToken);

    //authentication wall
    app.use(checkAuth);
    app.use(internalLimiter);

    //general user area
    app.get("/channels", getChannels);
    app.get("/user", getSelf);
    app.post("/channels", registerNewChannel);

    //authorized user area
    app.post("/channels/:channel_id/user", isMember, addNewMemberToChannel)
    app.get("/channels/:channel_id/rooms", isMember, getRooms);
    app.get("/channels/:channel_id/:room_id/messages", isMember, getChatMessages);
    app.post("/channels/:channel_id/:room_id/messages", isMember, postNewMessage);
    
    //admin commands
    app.post("/channels/:channel_id/rooms", isMember , isAdmin, registerNewRoom);
    app.delete("/channels/:channel_id/:room_id", isMember, isAdmin, deleteRoom);
    app.delete("/channels/:channel_id", isMember, isAdmin, deleteChannel);
    app.delete("/channels/:channel_id/user", isMember, isAdmin, removeMemberFromChannel);
}   