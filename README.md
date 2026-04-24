# CPS630 Group 36 Web-Application

## Overview

Hangman 630 is a full-stack MERN web application that recreates the classic Hangman word-guessing game in a browser environment. This is an application which can also be played competitively in multiplayer mode. The game allows users to register, log-in, choose a level corresponding to a category of words, then guess letters to uncover a hidden word before running out of lives. Admin users have access to an editor page where they can manage categories and words stored in the database. The project demonstrates full-stack interaction between a React frontend and a Node.js backend through REST API communication, dynamic data loading, and real-time user interface updates.

The backend server is built using Node.js, Express, and MongoDB, which store and manage game categories and words. When the server starts, a test data function checks whether the database is empty and automatically inserts default categories, words, and test users. This ensures the application always has initial data available for both gameplay and authentication testing.

The frontend is built using React with Vite, which provides a responsive interface and communicates with the backend API using asynchronous requests. The application contains multiple views including a landing page, single-player gameplay page, multiplayer gameplay page, and an editor page. The editor demonstrates full CRUD operations by allowing admin users to create, read, update, and delete categories and words stored in the database. Regular users can register, log-in, and play the game. The user interface was designed with Nielsen usability principles in mind. This includes clear navigation, visible system feedback, error messaging, consistency across pages, and restricting invalid actions through disabled buttons and protected routes.

This project demonstrates key full-stack concepts including REST API design, database interaction, frontend state management, authentication with JWT, role-based authorization, and real-time client-server communication through Socket.io.

# How to Run the Project

## 1. Start the Backend Server

-   Navigate to the backend directory and install dependencies:

    -   `cd backend`
    -   `npm i`

-   Start the server:
    -   `npm run start` or `node server.js`

The backend server will run at:
http://localhost:8080

Remember to start a MongoDB Community Server instance on port `27017`. When the server starts, it connects to MongoDB and automatically inserts test data if the database is empty.

## 2. Start the Frontend Application

-   Navigate to the frontend directory and install dependencies:

    -   `cd frontend`
    -   `npm i`

-   Start the React server:
    -   `npm run dev`

The frontend runs at:
http://localhost:5173

# How to Use the Application

## Landing Page

-   Displays the title and description of the game.

-   Allows users to register or log in.

-   Loads available levels dynamically from the server after authentication.

-   Select a level from the dropdown menu.

-   Click Play to start the single-player game.

-   Click Multiplayer to join the multiplayer version.

-   Click Editor to modify categories and words if logged in as admin user.

## Play Page

-   Loads the selected level and displays its category.

-   A hidden word appears as underscores.

-   Guess letters using either the textbox or the on-screen keyboard.

-   Correct guesses reveal letters, incorrect guesses reduce lives.

-   The game ends when the word is fully revealed or lives reach zero.

-   The restart button reloads a new word from the same level.

-   If a level fails to load or has no words, the game disables input and displays an error message.

## Multiplayer Page

-   Allows authenticated users to join a multiplayer room based on the selected level.

-   Displays the category and current players in the room.

-   Requires at least two players before game can start.

-   Uses Socket.io to update players, rounds, guesses, scores, lives, and messages in real time.

-   Displays the current round, word progress, guessed letters, lives, and time remaining.

-   Ends the game after the multiplayer rounds are complete.

## Editor Page

-   Displays all categories and their words.

-   Add a new category using the input field and POST request.

-   Add words to a category.

-   Remove words from a category.

-   Delete entire categories.

-   Refresh reloads the current level data from the server.

Users can:

### Create

-   Add new categories
-   Add new words to existing categories
-   Register new user accounts

### Read

-   Load and display all categories and their words from the server
-   Load a single category and its words from the server
-   Load user information and multiplayer room state from the server

### Update

-   Rename existing categories
-   Update multiplayer state in real time through Socket.io events

### Delete

-   Remove categories
-   Remove individual words from categories
-   Delete users through protected backend routes

Changes are sent to the backend using REST API requests, which update the MongoDB database and return a status message to the frontend.

# REST API Routes

The backend server exposes the following REST API endpoints:

### Authentication

`POST /api/auth/register`

-   Registers a new user.

`POST /api/auth/login`

-   Logs in a user and returns a JWT token.

### User Routes

`GET /api/users`

-   Returns all users.
-   Requires authentication and admin access.

`GET /api/users/:username`

-   Returns a single user.
-   Requires authentication.

`DELETE /api/users/:username`

-   Deletes a user.
-   Requires authentication and admin access.

### Read

`GET /api/levels`

-   Returns all categories and their words.
-   Requires authentication.

`GET /api/levels/:id`

-   Returns a single category and its words.
-   Requires authentication.

### Create

`POST /api/levels`

-   Creates a new category.
-   Requires authentication and admin access.

`POST /api/levels/:id/words`

-   Adds a new word to a category.
-   Requires authentication and admin access.

### Update

`PATCH /api/levels/:id`

-   Renames an existing category.
-   Requires authentication and admin access.

### Delete

`DELETE /api/levels/:id`

-   Deletes a category.
-   Requires authentication and admin access.

`DELETE /api/levels/:id/words`

-   Deletes a word from a category.
-   Requires authentication and admin access.

# Reflection

This project demonstrates the development of a full-stack MERN web application using React, Node.js, Express, and MongoDB. Compared to the previous CRUD-focused version, this final submission extends the application by adding authentication, role-based access, and real-time multiplayer communication through Socket.io.

One challenge encountered during development was implementing the multiplayer functionality in a way that kept all players synchronized during the game. Since the project used Socket.io for real-time communication, it was important to correctly handle room joining, game start events, round updates, score updates, and disconnection without breaking game flow. Another challenge was designing the application so that admin-only features, such as editing categories and words, remained separate from gameplay features for regular users.

A major success of the project was successfully adding authentication and role-based access control to the application. Users were able to register and log in, while admin users were given additional access to the editor page and protected routes. Another success was extending the original Hangman idea into a more complete final project by supporting both single-player and multiplayer gameplay, which made the application more interactive and better aligned with the final assignment requirements.
