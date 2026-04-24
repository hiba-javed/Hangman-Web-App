import { io } from "socket.io-client";

const URL = "http://localhost:8080";

//create socket without connecting immediately
const socket = io(URL, {
	autoConnect: false,
});

export function connectSocket() {
	if (!socket.connected) {
		socket.connect();
	}
}

export function disconnectSocket() {
	if (socket.connected) {
		socket.disconnect();
	}
}

export default socket;