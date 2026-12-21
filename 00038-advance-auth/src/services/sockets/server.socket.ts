import { Server } from "socket.io";
import type { Server as HttpServer } from "http";
import { verifyAccessToken } from "../../utils/jwt.js";


export async function setupSocketServer(httpServer: HttpServer) {

    const io = new Server(httpServer)


    io.use((socket, next) => { 
        console.log(socket.handshake.headers)

        const token = socket.handshake?.headers["authorization"]?.split(" ")[1];

        if(!token) {
            return next(new Error("Authentication error"));
        }

        try{
            socket.user = verifyAccessToken(token);
        }catch(error){
            return next(new Error("Authentication error"));
        }
        next();
    
    })


    io.on("connection", (socket) => {
        console.log("A user connected:", socket.id);

        socket.user && console.log("Authenticated user:", socket.user);

        
        socket.on("disconnect", () => {
            console.log("A user disconnected:", socket.id);
        });
    });

}