import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Login from "../components/Login";

const API = "http://localhost:8080/api";

//levels are fetched from the server
//loading checks the fetch progress
//error checks for any fetching fails

function Landing() {
	const navigate = useNavigate(); // hook for navigation
	const [levels, setLevels] = useState([]);
	const [loading, isLoading] = useState(true);
	const [error, Errors] = useState(false);
	const { token, user, logout } = useContext(AuthContext);

	useEffect(() => {
		if (token && loading) load();
	}, [user]);

	//it gets api level,.
	//if it fetches, it will show the levels array which is stored in state
	// and shows the options to the user to select.
	//if not, it checks for error and stops the page from loading.
	async function load() {
		try {
			const res = await fetch(`${API}/levels`, {
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${token}`
				}
			});

			if (res.status === 401) {
				logout();
			}

			if (!res.ok) {
				throw new Error("Failed to load levels");
			}

			const data = await res.json();

			if (!Array.isArray(data) || data.length === 0) {
				throw new Error("no levels");
			}

			setLevels(data);
			isLoading(false);
		} catch {
			Errors(true);
		}
	}

	//takes the level and directs the user to that level page.
	function playLevel() {
		const id = document.getElementById("level")?.value;

		if (id) {
			navigate(`/play?level=${id}`);
		}
	}

	//takes the level and directs the user to multiplayer page.
	function playMultiplayer() {
		const id = document.getElementById("level")?.value;

		if (id) {
			navigate(`/multiplayer?level=${id}`);
		}
	}

	//directs user to editor page.
	function editPlay() {
		navigate("/editor");
	}

	//directs user to user management page.
	function editUsers() {
		navigate("/users");
	}

	//overall what was in the index html page previously.
	return (
		<div className="container">
			<img
				className="logo"
				src="/images/favicon.png"
				alt="Hangman logo"
			/>
			<h1 className="title">Hangman 630</h1>

			<p className="description">
				Guess one letter at a time before your hangman is finished...
			</p>

			<div id="level-display">
				{/*if there's an error it will show no levels found*/}
				{!token ? (
					<Login />
				) : error ? (
					<h2>No levels found</h2>
				) : (
					<>
						<label htmlFor="level">Category:</label>
						{/*dropdown does not work until the levels load.
						It selects the first one as default and shows the options.*/}
						<select
							id="level"
							disabled={loading || !levels.length}
							defaultValue={levels[0]?._id}
						>
							{levels.map((l) => (
								<option key={l._id} value={l._id}>
									{l.category}
								</option>
							))}
						</select>
					</>
				)}
			</div>

			{/*if any error and play button is clicked, it will stop there*/}
			<button
				className="menu-button"
				id="play-button"
				onClick={playLevel}
				disabled={!token || error || loading || !levels.length}
			>
				Play
			</button>

			<button
				className="menu-button"
				id="multiplayer-button"
				onClick={playMultiplayer}
				disabled={!token || error || loading || !levels.length}
			>
				Multiplayer
			</button>

			{/*It will take user to the editor page when clicked*/}
			{user && user.role === "admin" && (
				<button
					className="menu-button"
					id="editor-button"
					onClick={editPlay}
				>
					Editor
				</button>
			)}

			{/*It will take user to the user management page when clicked*/}
			{user && user.role === "admin" && (
				<button
					className="menu-button"
					id="editor-button"
					onClick={editUsers}
				>
					Users
				</button>
			)}
		</div>
	);
}

export default Landing;