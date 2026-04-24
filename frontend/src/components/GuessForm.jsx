import { useState } from "react";

function GuessForm({ onGuess, disabled }) {
	const [letter, setLetter] = useState("");

	//handle form submission
	function handleSubmit(e) {
		e.preventDefault();
		if (!letter.match(/^[A-Z]$/i)) return;
		onGuess(letter.toUpperCase());
		setLetter(""); //reset
	}

	return (
		<form onSubmit={handleSubmit} className="input-row">
			<input
				type="text"
				name="letter"
				maxLength="1"
				placeholder="Enter a letter"
				value={letter}
				onChange={(e) => setLetter(e.target.value.toUpperCase())}
				disabled={disabled} //if game over
			/>
			<button type="submit" disabled={disabled}>
				Guess
			</button>
		</form>
	);
}

export default GuessForm;