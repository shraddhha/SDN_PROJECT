# SDN Threat Visualizer

A simulated Software-Defined Networking (SDN) visualization dashboard for detecting and visualizing network threats (DDoS and Port Scanning) in real-time. 

This project acts as an **Application-Layer SDN tool**, demonstrating real-time traffic analysis, machine-learning-style anomaly detection, and a reactive user interface—all without requiring a complex underlying Linux/Mininet hardware deployment. It is built to be cross-platform and easily runnable on Windows, Mac, or Linux.

## Features

- **Real-time Network Topology Simulation**: Visualizes core switches, edge switches, and endpoint hosts.
- **Threat Detection Engine**: Continuously analyzes flow records to detect sudden spikes in packet frequency/volume (DDoS) or rapid sequential port scanning.
- **WebSocket Telemetry**: Streams data actively from the Node.js backend to the React dashboard via Socket.IO.
- **Interactive UI**: Administrators can trigger mock cyberattacks to see how the system visualizes the threat path and alerts the team in real-time.

##  Architecture Stack

*   **Backend:** Node.js, Express, Socket.IO
*   **Frontend:** React, Vite, Tailwind CSS, Recharts (for live graphing), `@xyflow/react` (for topology visualization)

## 💻 How to Run Locally

You will need [Node.js](https://nodejs.org/) and [Git](https://git-scm.com/) installed on your computer.

### 0. Clone the Repository

Open your terminal and clone the repository locally:

```bash
git clone https://github.com/shraddhha/SDN_PROJECT.git
cd sdn-visualization
```

Because this project is separated into a frontend and a backend, you will need to open **two separate terminal windows** to run both simultaneously.

### 1. Start the Backend Server

Open your first terminal and run the following commands:

```bash
# Navigate to the backend directory
cd backend

# Install all backend dependencies
npm install

# Start the simulation and websocket server
node server.js
```
*You should see a message confirming: `[Backend] SDN Telemetry Server running on http://localhost:4000`*

### 2. Start the Frontend Application

Leave the backend terminal running, open a **second terminal window**, and run:

```bash
# Navigate to the frontend directory
cd frontend

# Install all frontend dependencies
npm install

# Start the React/Vite development server
npm run dev
```

### 3. View the Dashboard
Once both are running, your terminal should give you a local URL (usually `http://localhost:5173`). Open that link in your web browser. 

The dashboard should immediately indicate a green **Connected** status and begin plotting real-time simulated network traffic. Use the buttons in the top right to simulate cyberattacks and watch the system respond!


