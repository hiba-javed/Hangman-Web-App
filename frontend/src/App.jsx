import { BrowserRouter, Routes, Route } from "react-router-dom";
import Editor from "./views/Editor.jsx";
import Landing from "./views/Landing.jsx";
import Play from "./views/Play.jsx";
import Multiplayer from "./views/Multiplayer.jsx";
import Account from "./views/Account.jsx";
import Users from "./views/Users.jsx";
import UserBar from "./components/UserBar.jsx";
import "./css/App.css";

function App() {
	return (
		<>
			<BrowserRouter>
				<Routes>
					<Route path="/" element={<Landing />} />
					<Route path="/play" element={<Play />} />
					<Route path="/multiplayer" element={<Multiplayer />} />
					<Route path="/editor" element={<Editor />} />
					<Route path="/account" element={<Account />} />
					<Route path="/users" element={<Users />} />
				</Routes>
				<UserBar />
			</BrowserRouter>
		</>
	);
}

export default App;