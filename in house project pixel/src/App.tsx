import React from 'react';
import { FixedProfessionalIDE } from './components/ide/FixedProfessionalIDE';

const App = () => {
  return <FixedProfessionalIDE />;
};

export default App;
// Example of a function you can add to your component

async function handleRunLogicClick() {
  console.log("Button clicked, calling Python server...");

  try {
    // This URL *must* match the port you set in server.py (5000)
    const response = await fetch("http://localhost:5000/run-logic");

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    if (data.status === "success") {
      console.log("Got result from Python:", data.output);
      // Now you can display this data on your webpage
      alert("Success! Python script said:\n\n" + data.output);
    } else {
      console.error("Python script failed:", data.message);
      alert("Error! Python script failed:\n\n" + data.message);
    }

  } catch (error) {
    console.error("Failed to connect to server:", error);
    alert("Could not connect to the Python server. Is it running?");
  }
}

// You would then connect this function to a button in your HTML/JSX
// <button onClick={handleRunLogicClick}>Run Analysis</button>