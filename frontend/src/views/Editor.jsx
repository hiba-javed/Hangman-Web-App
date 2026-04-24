import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";

const PORT = 8080;
const API = `http://localhost:${PORT}/api`;

function Editor() {
	const [levels, setLevels] = useState([]);
	const [categoryInput, setCategoryInput] = useState("");
	const [output, setOutput] = useState("");
	const [readId, setReadId] = useState("");
	const [updateInput, setUpdateInput] = useState("");
	const [wordInput, setWordInput] = useState("");
	const { user, token } = useContext(AuthContext);

	useEffect(() => {
		fetchLevels();
	}, []);

	async function authFetch(url, rest) {
		return fetch(url, {
			...rest,
			headers: {
				"Content-Type": "application/json",
				"Authorization": `Bearer ${token}`
			}
		});
	}

	//read - get categories from backend
	async function fetchLevels() {
		try {
			const result = await authFetch(`${API}/levels`);

			// check if request failed
			if (!result.ok) {
				setOutput("Failed to load categories from server.");
				return;
			}
			// parse JSON response from the server
			const data = await result.json();
			// ensure the response is an array before storing it in state
			setLevels(Array.isArray(data) ? data : []);
		} catch {
			setOutput("Unable to fetch categories");
		}
	}

	// read - get the level that was searched for
	const selectedLevel = levels.find((l) => l._id === readId);

	//validation for category names
	function validateCategory(name, ignoreId = null) {
		const c = name.trim();

		if (!c) {
			return "Warning: Category required.";
		}
		//ensuring no duplicages
		const exists = levels.some(
			(lev) =>
				lev._id !== ignoreId &&
				lev.category.toLowerCase() === c.toLowerCase()
		);

		if (exists) {
			return "Category already exists.";
		}

		return null;
	}

	//convert to capital and remove whitespace
	function makeUpperCase(word) {
		return word.trim().toUpperCase();
	}

	function validateWord(word) {
		const w = makeUpperCase(word);

		if (!w) {
			return "Warning: Word required.";
		}

		//only uppercase
		if (!/^[A-Z]+$/.test(w)) {
			return "Word must be uppercase letters only.";
		}

		if (!selectedLevel) {
			return "Select a category first.";
		}

		// check duplicate word
		if ((selectedLevel.words || []).includes(w)) {
			return "Word already exists.";
		}

		return null;
	}

	// creating category
	async function handleAddCategory() {
		setOutput("");

		const error = validateCategory(categoryInput);

		if (error) {
			setOutput(error);
			return;
		}

		try {
			//POST request to backend
			const result = await authFetch(`${API}/levels`, {
				method: "POST",
				body: JSON.stringify({ category: categoryInput.trim() }),
			});

			const data = await result.json();

			if (!result.ok) {
				setOutput(data.error);
				return;
			}
			//input empty again, render updated list
			setCategoryInput("");
			setOutput("Category successfully added!");

			fetchLevels();
		} catch {
			setOutput("Error occurred when creating category.");
		}
	}

	//update - category
	async function handleUpdateCategory() {
		setOutput("");

		if (!selectedLevel) {
			setOutput("Please choose a category first.");
			return;
		}

		//first error checking
		const error = validateCategory(updateInput, selectedLevel._id);

		if (error) {
			setOutput(error);
			return;
		}

		try {
			//PATCH request to backend
			const result = await authFetch(`${API}/levels/${selectedLevel._id}`, {
				method: "PATCH",
				body: JSON.stringify({ category: updateInput.trim() }),
			});

			const data = await result.json();

			if (!result.ok) {
				setOutput(data.error);
				return;
			}

			setUpdateInput("");
			setOutput("Category name successfully updated!");

			fetchLevels();
		} catch {
			setOutput("Error occurred while renaming category.");
		}
	}

	//delete - category
	async function handleDeleteCategory() {
		setOutput("");

		if (!selectedLevel) {
			setOutput("Please select a category.");
			return;
		}

		try {
			const result = await authFetch(`${API}/levels/${selectedLevel._id}`, {
				method: "DELETE",
			});

			const data = await result.json();

			if (!result.ok) {
				setOutput(data.error);
				return;
			}

			setReadId("");
			setOutput("Category successfully deleted!");

			fetchLevels();
		} catch {
			setOutput("Error occurred while deleting category.");
		}
	}

	//create - word
	async function handleAddWord() {
		setOutput("");

		const error = validateWord(wordInput);

		if (error) {
			setOutput(error);
			return;
		}

		const w = makeUpperCase(wordInput);

		try {
			// POST request to add word
			const result = await authFetch(
				`${API}/levels/${selectedLevel._id}/words`,
				{
					method: "POST",
					body: JSON.stringify({ word: w }),
				}
			);

			const data = await result.json();

			if (!result.ok) {
				setOutput(data.error);
				return;
			}

			setWordInput("");
			setOutput("Word successfully added!");

			fetchLevels();
		} catch {
			setOutput("Error occurred adding word.");
		}
	}

	//delete - word
	async function handleDeleteWord() {
		setOutput("");

		if (!selectedLevel) {
			setOutput("Please choose a category first.");
			return;
		}

		const w = makeUpperCase(wordInput);

		if (!w) {
			setOutput("Enter a word to delete.");
			return;
		}

		try {
			// calling backend
			const result = await authFetch(
				`${API}/levels/${selectedLevel._id}/words`,
				{
					method: "DELETE",
					body: JSON.stringify({ word: w }),
				}
			);

			const data = await result.json();

			if (!result.ok) {
				setOutput(data.error);
				return;
			}

			setWordInput("");
			setOutput("Word successfully deleted!");

			fetchLevels();
		} catch {
			setOutput("Error occurred while deleting word.");
		}
	}

	//refresh to show updates
	function handleRefresh() {
		fetchLevels();
		setOutput("Data refreshed!");
	}

	if (!user || user.role !== "admin") {
		return (
			<div className="container">
				<h1>Unauthorized: admin required</h1>
			</div>
		);
	}

	return (
		<>
			<div className="container">
				<h1 className="title">Hangman 630</h1>

				<p className="description">
					Add or remove categories or words.
				</p>

				{/* buttons to add category and for refresh */}
				<div className="input-row">
					<input
						placeholder="enter category"
						value={categoryInput}
						onChange={(e) => setCategoryInput(e.target.value)}
					/>

					<button onClick={handleAddCategory}>Add</button>

					<button onClick={handleRefresh}>Refresh</button>
				</div>

				{/* output messages */}
				<p id="message">{output}</p>

				<h2>{levels.length > 0 ? "Categories" : "No Categories"}</h2>

				<ul>
					{/* iterates over the levels array and renders a list item for each level */}
					{levels.map((level) => (
						<li key={level._id}>
							<button onClick={() => setReadId(level._id)}>
								Select
							</button>{" "}
							{level.category}
						</li>
					))}
				</ul>


				<a href="/">← Back to Menu</a>
			</div>

			{/* selected category */}
			{selectedLevel && (
				<div className="container">
					<h2>Category: {selectedLevel.category}</h2>

					{/* update or delete category */}
					<div className="input-row">
						<input
							placeholder="enter category"
							value={updateInput}
							onChange={(e) => setUpdateInput(e.target.value)}
						/>

						<button onClick={handleUpdateCategory}>Update</button>

						<button onClick={handleDeleteCategory}>Delete</button>
					</div>

					<h3>Words</h3>

					{/* add or delete word */}
					<div className="input-row">
						<input
							placeholder="enter word"
							value={wordInput}
							onChange={(e) => setWordInput(e.target.value.toUpperCase())}
						/>

						<button onClick={handleAddWord}>Add</button>

						<button onClick={handleDeleteWord}>Delete</button>
					</div>

					{/* display word - map iterates over array (or empty array) and gives each word to the variable "word" */}
					<ul>
						{(selectedLevel.words || []).map((word) => (
							<li key={word}>{word}</li>
						))}
					</ul>
				</div>
			)}
		</>
	);
}

export default Editor;