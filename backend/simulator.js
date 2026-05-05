const { v4: uuidv4 } = require('uuid');

class NetworkSimulator {
    constructor() {
        this.nodes = [
            { id: 'switch-1', type: 'switch', name: 'Core Switch A' },
            { id: 'switch-2', type: 'switch', name: 'Edge Switch B' },
            { id: 'switch-3', type: 'switch', name: 'Edge Switch C' },
            { id: 'host-1', type: 'host', name: 'Web Server', ip: '192.168.1.10' },
            { id: 'host-2', type: 'host', name: 'Database', ip: '192.168.1.11' },
            { id: 'host-3', type: 'host', name: 'User Workstation 1', ip: '192.168.1.20' },
            { id: 'host-4', type: 'host', name: 'User Workstation 2', ip: '192.168.1.21' },
            { id: 'attacker', type: 'host', name: 'Unknown External Node', ip: '203.0.113.45' }
        ];

        this.links = [
            { source: 'switch-1', target: 'switch-2' },
            { source: 'switch-1', target: 'switch-3' },
            { source: 'switch-2', target: 'host-1' },
            { source: 'switch-2', target: 'host-2' },
            { source: 'switch-3', target: 'host-3' },
            { source: 'switch-3', target: 'host-4' },
            { source: 'switch-1', target: 'attacker' }
        ];

        this.attackMode = null; // 'ddos', 'portscan', or null
        this.attackDuration = 0;
    }

    getTopology() {
        return { nodes: this.nodes, links: this.links };
    }

    triggerAttack(type, durationSeconds = 10) {
        this.attackMode = type;
        this.attackDuration = durationSeconds;
        console.log(`[Simulator] Triggered attack: ${type} for ${durationSeconds} seconds.`);
    }

    generateFlows() {
        const flows = [];
        const timestamp = Date.now();

        // Generate baseline normal traffic
        const normalPairs = [
            { src: '192.168.1.20', dst: '192.168.1.10', basePackets: 50, baseBytes: 15000 },
            { src: '192.168.1.21', dst: '192.168.1.10', basePackets: 30, baseBytes: 9000 },
            { src: '192.168.1.10', dst: '192.168.1.11', basePackets: 200, baseBytes: 250000 }, // Web to DB
            { src: '203.0.113.45', dst: '192.168.1.10', basePackets: 15, baseBytes: 5000 }  // Normal external to web
        ];

        normalPairs.forEach(pair => {
            const jitter = Math.random() * 0.4 + 0.8; // 0.8 to 1.2
            flows.push({
                id: uuidv4(),
                timestamp,
                srcIp: pair.src,
                dstIp: pair.dst,
                protocol: 'TCP',
                port: [80, 443, 8080, 5432][Math.floor(Math.random() * 4)],
                packets: Math.floor(pair.basePackets * jitter),
                bytes: Math.floor(pair.baseBytes * jitter),
                isAttack: false
            });
        });

        // Inject attack traffic if active
        if (this.attackDuration > 0) {
            if (this.attackMode === 'ddos') {
                // Massive spike from attacker to Web Server
                flows.push({
                    id: uuidv4(),
                    timestamp,
                    srcIp: '203.0.113.45',
                    dstIp: '192.168.1.10',
                    protocol: 'UDP',
                    port: 80,
                    packets: 15000 + Math.floor(Math.random() * 5000), // Massive packet flood
                    bytes: 1200000 + Math.floor(Math.random() * 200000),
                    isAttack: true
                });
            } else if (this.attackMode === 'portscan') {
                // Scanning many ports rapidly
                for (let i = 0; i < 20; i++) {
                    flows.push({
                        id: uuidv4(),
                        timestamp,
                        srcIp: '203.0.113.45',
                        dstIp: '192.168.1.10',
                        protocol: 'TCP',
                        port: Math.floor(Math.random() * 65535),
                        packets: 1,
                        bytes: 64,
                        isAttack: true
                    });
                }
            }

            this.attackDuration--;
            if (this.attackDuration <= 0) {
                console.log(`[Simulator] Attack finished.`);
                this.attackMode = null;
            }
        }

        return flows;
    }
}

module.exports = NetworkSimulator;
