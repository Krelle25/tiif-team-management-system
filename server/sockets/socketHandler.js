export function handleSockets(io) {
    io.on("connection", (socket) => {
        console.log("Socket connected: " + socket.id);

        const session = socket.request.session;

        if (session?.user) {
            console.log("Logged in socket user: " + session.user.username);
        }

        socket.on("disconnect", () => {
            console.log("Socket disconnected: " + socket.id);
        });
    });
}