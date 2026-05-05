import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import { AlertCircle, ShieldAlert, Activity, Wifi } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { ReactFlow, Controls, Background, applyNodeChanges, applyEdgeChanges } from '@xyflow/react'
import '@xyflow/react/dist/style.css'

const socket = io('http://localhost:4000')

const initialNodes = [
  { id: 'switch-1', position: { x: 250, y: 150 }, data: { label: 'Core Switch A' }, style: { backgroundColor: '#1e293b', color: '#fff', border: '1px solid #475569', borderRadius: '8px', padding: '10px' } },
  { id: 'switch-2', position: { x: 100, y: 300 }, data: { label: 'Edge Switch B' }, style: { backgroundColor: '#1e293b', color: '#fff', border: '1px solid #475569', borderRadius: '8px', padding: '10px' } },
  { id: 'switch-3', position: { x: 400, y: 300 }, data: { label: 'Edge Switch C' }, style: { backgroundColor: '#1e293b', color: '#fff', border: '1px solid #475569', borderRadius: '8px', padding: '10px' } },
  { id: 'host-1', position: { x: 50, y: 450 }, data: { label: 'Host 1 (Web)' }, type: 'output', style: { backgroundColor: '#0f172a', color: '#38bdf8', border: '1px solid #0284c7' } },
  { id: 'host-2', position: { x: 150, y: 450 }, data: { label: 'Host 2 (DB)' }, type: 'output', style: { backgroundColor: '#0f172a', color: '#38bdf8', border: '1px solid #0284c7' } },
  { id: 'host-3', position: { x: 350, y: 450 }, data: { label: 'Host 3 (User)' }, type: 'output', style: { backgroundColor: '#0f172a', color: '#38bdf8', border: '1px solid #0284c7' } },
  { id: 'attacker', position: { x: 250, y: 0 }, data: { label: 'External / Attacker' }, type: 'input', style: { backgroundColor: '#450a0a', color: '#f87171', border: '1px solid #b91c1c' } }
]

const initialEdges = [
  { id: 'e1-2', source: 'switch-1', target: 'switch-2', animated: true, style: { stroke: '#94a3b8' } },
  { id: 'e1-3', source: 'switch-1', target: 'switch-3', animated: true, style: { stroke: '#94a3b8' } },
  { id: 'e2-h1', source: 'switch-2', target: 'host-1', style: { stroke: '#94a3b8' } },
  { id: 'e2-h2', source: 'switch-2', target: 'host-2', style: { stroke: '#94a3b8' } },
  { id: 'e3-h3', source: 'switch-3', target: 'host-3', style: { stroke: '#94a3b8' } },
  { id: 'ea-1', source: 'attacker', target: 'switch-1', animated: true, style: { stroke: '#94a3b8' } }
]

export default function App() {
  const [telemetryHistory, setTelemetryHistory] = useState([])
  const [alerts, setAlerts] = useState([])
  const [status, setStatus] = useState('Disconnected')
  const [nodes, setNodes] = useState(initialNodes)
  const [edges, setEdges] = useState(initialEdges)

  useEffect(() => {
    socket.on('connect', () => setStatus('Connected'))
    socket.on('disconnect', () => setStatus('Disconnected'))

    socket.on('telemetry', (data) => {
      setTelemetryHistory(prev => {
        const newHistory = [...prev, {
          time: new Date(data.timestamp).toLocaleTimeString(),
          packets: data.metrics.totalPackets,
          bytes: (data.metrics.totalBytes / 1024).toFixed(2)
        }]
        return newHistory.slice(-20) // Keep last 20 ticks
      })

      if (data.alerts && data.alerts.length > 0) {
        setAlerts(prev => [...data.alerts, ...prev].slice(0, 50))
        
        // Highlight active attack edges
        const attackFlows = data.flows.filter(f => f.isAttack)
        if (attackFlows.length > 0) {
            setEdges(eds => eds.map(e => {
                if (e.source === 'attacker' || e.target === 'attacker') {
                    return { ...e, style: { stroke: '#ef4444', strokeWidth: 3 }, animated: true }
                }
                return e
            }))
        } else {
            setEdges(initialEdges)
        }
      } else {
        setEdges(initialEdges)
      }
    })

    return () => {
      socket.off('connect')
      socket.off('disconnect')
      socket.off('telemetry')
    }
  }, [])

  const triggerAttack = async (type) => {
    await fetch('http://localhost:4000/api/attack', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, duration: 15 })
    })
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6 flex flex-col gap-6">
      <header className="flex items-center justify-between bg-slate-900 p-4 border border-slate-800 rounded-xl shadow-xl">
        <div className="flex items-center gap-3">
          <ShieldAlert className="text-blue-500 w-8 h-8" />
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            SDN Threat Visualizer
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Wifi className={`w-5 h-5 ${status === 'Connected' ? 'text-green-400' : 'text-red-500'}`} />
            <span className="text-sm text-slate-400">{status}</span>
          </div>
          <button 
            onClick={() => triggerAttack('ddos')}
            className="px-4 py-2 bg-red-950 text-red-400 border border-red-900 rounded-lg hover:bg-red-900 hover:text-red-300 transition-all font-semibold text-sm"
          >
            Simulate DDoS
          </button>
          <button 
            onClick={() => triggerAttack('portscan')}
            className="px-4 py-2 bg-orange-950 text-orange-400 border border-orange-900 rounded-lg hover:bg-orange-900 hover:text-orange-300 transition-all font-semibold text-sm"
          >
            Simulate Port Scan
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        {/* Network Topology */}
        <div className="lg:col-span-2 bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-800 bg-slate-800/50">
            <h2 className="text-lg font-semibold text-slate-200">Network Topology</h2>
          </div>
          <div className="flex-1 min-h-[400px]">
            <ReactFlow 
              nodes={nodes} 
              edges={edges}
              fitView
              className="bg-slate-950"
            >
              <Background color="#334155" gap={16} />
              <Controls className="bg-slate-800 border-slate-700 fill-slate-200" />
            </ReactFlow>
          </div>
        </div>

        {/* Live Traffic */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-xl p-4 flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" /> Live Traffic
          </h2>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={telemetryHistory}>
                <defs>
                  <linearGradient id="colorPkts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{fontSize: 10}} />
                <YAxis stroke="#64748b" tick={{fontSize: 10}} />
                <Tooltip contentStyle={{backgroundColor: '#0f172a', borderColor: '#1e293b'}} />
                <Area type="monotone" dataKey="packets" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPkts)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex-1 flex flex-col gap-2 mt-4 overflow-hidden">
             <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
               <AlertCircle className="w-5 h-5 text-red-400" /> Threat Alerts
             </h2>
             <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {alerts.length === 0 ? (
                  <div className="text-slate-500 text-sm italic text-center mt-10">No recent anomalies detected.</div>
                ) : alerts.map(alert => (
                  <div key={alert.id} className="bg-slate-900 border border-red-900/50 rounded-lg p-3 shadow-lg shadow-red-900/10">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-900">{alert.type}</span>
                      <span className="text-xs text-slate-500">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-sm text-slate-300 mt-2">{alert.message}</p>
                    <div className="text-xs text-slate-500 mt-2 font-mono bg-slate-950 p-1.5 rounded border border-slate-800">
                      Src: <span className="text-slate-300">{alert.srcIp}</span><br />
                      Dst: <span className="text-slate-300">{alert.dstIp}</span>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  )
}
