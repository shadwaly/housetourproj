# Interactive House Tour

## Project Overview

The **Interactive House Tour** is a 3D web application developed using Three.js. It allows users to explore a virtual house, navigate between different rooms, and interact with various objects and features inside the house.

The project aims to provide an interactive and realistic house exploration experience through 3D graphics, lighting, shadows, and user controls.

## Main Features

- **3D House Environment:** Explore a virtual house containing multiple rooms.
- **Room Navigation:** Navigate smoothly between five rooms using keyboard keys 1–5.
- **First-Person Mode:** Walk through the house using first-person controls.
- **Interactive Objects:** Click on objects to interact with them.
- **Door Interaction:** Open and close doors.
- **Furniture Customization:** Change the colors and materials of selected furniture.
- **Room Lighting:** Turn individual room lights on and off using their switches.
- **Morning and Night Mode:** Switch between daytime and nighttime environments.
- **3D Lighting and Shadows:** Realistic lighting effects and shadows enhance the visual experience.

## Rooms

The house includes five main areas:

1. Hallway
2. Living Room
3. Kitchen
4. Bedroom
5. Bathroom

## Technologies Used

- **HTML5:** Provides the structure of the application.
- **CSS3:** Handles the user interface and styling.
- **JavaScript:** Implements application logic and interactions.
- **Three.js:** Creates and renders the 3D house environment.
- **Vite:** Provides the development server and build tools.
- **OrbitControls:** Allows users to rotate, zoom, and pan around the house.
- **PointerLockControls:** Provides first-person navigation.

## Installation and Setup

Follow these steps to run the project locally.

### 1. Install Node.js

Make sure Node.js and npm are installed on your computer.

### 2. Open the Project Folder

Open the project folder in Visual Studio Code or your preferred code editor.

### 3. Install Dependencies

Open the terminal inside the project folder and run:

```bash
npm install
```

### 4. Start the Development Server

Run:

```bash
npm run dev
```

### 5. Open the Application

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## Controls and Navigation

| Control | Function |
|---|---|
| Mouse Drag | Rotate the 3D view |
| Right-Click + Drag | Pan around the scene |
| Mouse Scroll | Zoom in and out |
| Keys 1–5 | Navigate between rooms |
| W, A, S, D | Move in first-person mode |
| Arrow Keys | Move in first-person mode |
| ESC | Exit first-person mode |

Additional interactions are available through the application's on-screen controls and clickable objects.

## Project Structure

```text
housetourproj/
│
├── index.html
├── package.json
├── package-lock.json
│
├── js/
│   ├── main.js
│   ├── controls.js
│   ├── lighting.js
│   └── ...
│
├── rooms/
│   ├── hallway.js
│   ├── living.js
│   ├── kitchen.js
│   ├── bedroom.js
│   └── bathroom.js
│
└── assets/
    └── ...
```

*Note: The structure above is illustrative. Some filenames or folders may differ in the final project.*

## Team Project

This project was developed as a group assignment.

## GitHub Repository

[Interactive House Tour – GitHub Repository](https://github.com/shadwaly/housetourproj)

