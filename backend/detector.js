const { v4: uuidv4 } = require('uuid');

class AnomalyDetector {
    constructor() {
        this.DDOS_PACKET_THRESHOLD = 5000;
        this.PORTSCAN_PORT_THRESHOLD = 10;
    }

    analyze(flows) {
        const alerts = [];
        const timestamp = Date.now();

        // 1. Check for DDoS (massive volume from one IP to another)
        const volumeMap = {};
        flows.forEach(flow => {
            const key = `${flow.srcIp}->${flow.dstIp}`;
            if (!volumeMap[key]) {
                volumeMap[key] = { srcIp: flow.srcIp, dstIp: flow.dstIp, packets: 0 };
            }
            volumeMap[key].packets += flow.packets;
        });

        Object.values(volumeMap).forEach(stats => {
            if (stats.packets > this.DDOS_PACKET_THRESHOLD) {
                alerts.push({
                    id: uuidv4(),
                    timestamp,
                    type: 'DDoS',
                    severity: 'Critical',
                    srcIp: stats.srcIp,
                    dstIp: stats.dstIp,
                    message: `Possible DDoS detected. Extremely high packet rate: ${stats.packets} pkts/s.`
                });
            }
        });

        // 2. Check for Port Scanning (one IP hitting many ports on another IP)
        const scanMap = {};
        flows.forEach(flow => {
            const key = `${flow.srcIp}->${flow.dstIp}`;
            if (!scanMap[key]) {
                scanMap[key] = { srcIp: flow.srcIp, dstIp: flow.dstIp, ports: new Set() };
            }
            scanMap[key].ports.add(flow.port);
        });

        Object.values(scanMap).forEach(stats => {
            if (stats.ports.size > this.PORTSCAN_PORT_THRESHOLD) {
                alerts.push({
                    id: uuidv4(),
                    timestamp,
                    type: 'Port Scan',
                    severity: 'High',
                    srcIp: stats.srcIp,
                    dstIp: stats.dstIp,
                    message: `Possible Port Scan detected. Connecting to ${stats.ports.size} distinct ports rapidly.`
                });
            }
        });

        return alerts;
    }
}

module.exports = AnomalyDetector;
