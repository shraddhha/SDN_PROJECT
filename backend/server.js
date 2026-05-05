const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const NetworkSimulator = require('./simulator');
const AnomalyDetector = require('./detector');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*' }
});

const simulator = new NetworkSimulator();
const detector = new AnomalyDetector();

// REST API
app.get('/api/topology', (req, res) => {
    res.json(simulator.getTopology());
});

app.post('/api/attack', (req, res) => {
    const { type, duration } = req.body;
    if (!['ddos', 'portscan'].includes(type)) {
         return res.status(400).json({ error: 'Invalid attack type. Use ddos or portscan.' });
    }
    simulator.triggerAttack(type, duration || 10);
    res.json({ message: `Triggered ${type} attack for ${duration || 10} seconds.` });
});

// Real-time Simulation Loop
setInterval(() => {
    const timestamp = Date.now();
    const flows = simulator.generateFlows();
    const alerts = detector.analyze(flows);

    // Aggregate total traffic for overview charts
    const totalPackets = flows.reduce((sum, f) => sum + f.packets, 0);
    const totalBytes = flows.reduce((sum, f) => sum + f.bytes, 0);

    const telemetry = {
        timestamp,
        metrics: { totalPackets, totalBytes },
        flows,         // Raw flow data for advanced UI / topology
        alerts         // Live threat alerts
    };

    io.emit('telemetry', telemetry);
}, 1000); // Emits every second

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
    console.log(`[Backend] SDN Telemetry Server running on http://localhost:${PORT}`);
});
