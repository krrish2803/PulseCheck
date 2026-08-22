"use client";
import React, { useState, } from 'react';
import { 
  Activity, LayoutDashboard, Database, 
  LogOut, CheckCircle, Zap, Shield, AlertTriangle, Loader2, FileJson, Play, Terminal, MessageSquare, Send, X, Bell
} from 'lucide-react';
import Link from 'next/link';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Mock Historical Data for the graph
const historicalData = [
  { month: 'Jan', price: 29 },
  { month: 'Feb', price: 29 },
  { month: 'Mar', price: 29 },
  { month: 'Apr', price: 29 },
  { month: 'May', price: 29 },
  { month: 'Jun', price: 39 }, // Redesign/Price Hike!
];

export default function DashboardPage() {
  // UI State
  const [healthStatus, setHealthStatus] = useState<'healthy' | 'degraded' | 'failed' | 'healing'>('healthy');
  const [showRawJson, setShowRawJson] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [webhookFired, setWebhookFired] = useState(false);
  
  // Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user'|'ai', content: string}[]>([
    { role: 'ai', content: 'Hi! I am Pulse AI. I have context on the latest competitor scrape. What would you like to know?' }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  // Healing Proof State
  const [healLogs, setHealLogs] = useState<{time: string, msg: string}[]>([]);
  
  // Data State
  const [collectorId, setCollectorId] = useState('c_pending_setup...');
  const [rawJsonOutput, setRawJsonOutput] = useState<Record<string, unknown> | null>(null);
  const [insights, setInsights] = useState<Record<string, string> | null>(null);
  const [dataSource, setDataSource] = useState<'none' | 'mock_fallback' | 'bright_data_live'>('none');

  const triggerScraper = async (demoMode = false) => {
    setIsScraping(true);
    setHealthStatus('healing');
    setWebhookFired(false);
    
    try {
      const res = await fetch('/api/trigger-scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ demoMode })
      });
      
      const result = await res.json();
      if (result.collector_id) setCollectorId(result.collector_id);
      
      if (res.ok && result.success && !result.isBroken) {
        if (healthStatus === 'failed') {
          const newTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          setHealLogs(prev => [{ time: newTime, msg: `Collector ID unchanged (${result.collector_id})` }, ...prev]);
        }

        setRawJsonOutput(result.data);
        setCollectorId(result.collector_id);
        setDataSource(result.source);
        setInsights(result.insights);
        setHealthStatus('healthy');
        
        // Show webhook toast if we got insights
        if (result.insights) {
          setTimeout(() => setWebhookFired(true), 800);
          setTimeout(() => setWebhookFired(false), 5000);
        }
      } else {
        setRawJsonOutput({ error: result.error as string });
        setHealthStatus('failed');
      }
    } catch (err) {
      console.error(err);
      setHealthStatus('failed');
    } finally {
      setIsScraping(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    
    const userMsg = chatMessage;
    setChatMessage('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, contextData: rawJsonOutput })
      });
      const data = await res.json();
      setChatHistory(prev => [...prev, { role: 'ai', content: data.reply || "Sorry, I couldn't process that." }]);
    } catch {
      setChatHistory(prev => [...prev, { role: 'ai', content: "Error connecting to AI." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const getHealthBadge = () => {
    switch (healthStatus) {
      case 'healthy': return <span className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-sm font-bold border border-green-500/20"><CheckCircle size={16}/> Healthy</span>;
      case 'degraded': return <span className="flex items-center gap-1.5 px-3 py-1 bg-yellow-500/10 text-yellow-500 rounded-full text-sm font-bold border border-yellow-500/20"><AlertTriangle size={16}/> Degraded</span>;
      case 'failed': return <span className="flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-500 rounded-full text-sm font-bold border border-red-500/20"><AlertTriangle size={16}/> Failed (Needs Heal)</span>;
      case 'healing': return <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-electric-cyan rounded-full text-sm font-bold border border-blue-500/20"><Loader2 size={16} className="animate-spin"/> Syncing...</span>;
    }
  };

  return (
    <div className="min-h-screen bg-navy-900 text-white font-sans selection:bg-electric-cyan selection:text-white flex overflow-hidden">
      
      {/* Webhook Toast Notification */}
      {webhookFired && (
        <div className="fixed top-6 right-6 z-50 bg-[#36393f] border border-[#202225] rounded-lg shadow-2xl p-4 flex gap-4 animate-in slide-in-from-right fade-in duration-300">
          <div className="bg-[#5865F2] w-10 h-10 rounded-full flex items-center justify-center shrink-0">
            <Bell size={20} className="text-white"/>
          </div>
          <div>
            <p className="text-[#dcddde] text-sm font-bold">#competitive-intel</p>
            <p className="text-white font-medium text-sm mt-1">PulseWatch Bot <span className="text-xs text-[#a3a6aa] font-normal ml-1 bg-[#5865F2] px-1 rounded">BOT</span></p>
            <p className="text-[#dcddde] text-xs mt-1">🚨 Alert: Competitor Update Detected...</p>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-navy-900/50 flex flex-col z-10 relative">
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <Link href="/" className="flex items-center gap-2 group cursor-pointer">
            <div className="bg-gradient-to-br from-electric-blue to-electric-purple text-white p-1.5 rounded-lg shadow-[0_0_15px_rgba(0,240,255,0.3)]">
              <Activity size={20} strokeWidth={2.5} />
            </div>
            <span className="font-extrabold text-xl tracking-tight">PulseWatch</span>
          </Link>
        </div>
        <nav className="flex-1 py-6 px-4 space-y-2">
          <a href="#" className="flex items-center gap-3 px-4 py-3 bg-white/10 text-white rounded-xl font-medium transition-colors"><LayoutDashboard size={18} />Overview</a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert("Pro Plan Required: Upgrade to PulseWatch Enterprise to unlock the full Competitor CRM."); }} className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl font-medium transition-colors"><Database size={18} />Competitors</a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert("Pro Plan Required: Upgrade to PulseWatch Enterprise to unlock custom NVIDIA Insight modeling."); }} className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl font-medium transition-colors"><Zap size={18} />Insights</a>
        </nav>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-navy-900/50 backdrop-blur-md z-10 relative">
          <h1 className="text-xl font-bold">Dashboard Overview</h1>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => triggerScraper(false)}
              disabled={isScraping}
              className="flex items-center gap-2 bg-electric-blue hover:bg-blue-600 text-white px-4 py-2 rounded-full font-bold text-sm shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all disabled:opacity-50"
            >
              {isScraping ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
              Run Live Scraper
            </button>
            <div className="w-px h-6 bg-white/20 mx-2"></div>
            <Link href="/" className="flex items-center gap-2 p-2 text-gray-400 hover:text-white transition-colors"><LogOut size={20} /></Link>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto z-10 relative">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-2xl font-bold mb-2">Welcome back! 👋</h2>
              <p className="text-gray-400">Here&apos;s what your competitors have been up to since your last login.</p>
            </div>
            <div className="flex gap-2">
               <select 
                className="bg-navy-800 text-sm border border-white/10 rounded-lg px-3 py-2 outline-none"
                value={healthStatus}
                onChange={(e) => setHealthStatus(e.target.value as 'healthy' | 'degraded' | 'failed' | 'healing')}
               >
                 <option value="healthy">Force UI: Healthy</option>
                 <option value="failed">Force UI: Failed</option>
                 <option value="healing">Force UI: Healing</option>
               </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-navy-800/50 border border-white/10 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-gray-400 font-medium text-sm">Active Collectors</h3>
                <Activity size={18} className="text-electric-cyan" />
              </div>
              <p className="text-3xl font-bold mb-4">{dataSource !== 'none' ? '1' : '0'}</p>
              {getHealthBadge()}
            </div>

            <div className="bg-navy-800/50 border border-white/10 rounded-2xl p-6 md:col-span-2 relative overflow-hidden">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-gray-400 font-medium text-sm">Target: AcmeCRM Pricing</h3>
                <Shield size={18} className="text-electric-blue" />
              </div>
              <div className="flex items-center gap-4 mb-2">
                <p className="text-sm font-mono text-gray-400 bg-navy-900 px-3 py-1.5 rounded-lg border border-white/5 flex-1 truncate">
                  ID: <span className="text-white font-bold">{collectorId}</span>
                </p>
                <button 
                  onClick={() => setShowRawJson(!showRawJson)}
                  disabled={!rawJsonOutput}
                  className="flex items-center gap-2 text-sm bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 z-10 relative"
                >
                  <FileJson size={16}/> {showRawJson ? 'Hide JSON' : 'View Raw JSON'}
                </button>
              </div>
              
              {healthStatus === 'failed' && (
                <div className="mt-4 bg-red-900/20 border border-red-500/30 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="text-red-500 mt-0.5" size={18} />
                    <div>
                      <h4 className="text-red-500 font-bold text-sm mb-1">{rawJsonOutput?.error as string || "Extraction Failed: DOM Redesign Detected"}</h4>
                      <p className="text-gray-400 text-xs mb-3">To initiate the self-healing process and repair the extraction logic, run this command in your terminal:</p>
                      <div className="bg-black/50 p-2 rounded-lg font-mono text-xs text-gray-300 flex items-center justify-between border border-white/5">
                        <span className="flex items-center gap-2"><Terminal size={14}/> npx @brightdata/cli scraper heal {collectorId} &quot;Fix broken selectors&quot; --auto-approve</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {healLogs.length > 0 && healthStatus !== 'failed' && (
                <div className="mt-4">
                  <h4 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-2">Heal History Log</h4>
                  <div className="space-y-2">
                    {healLogs.map((log, i) => (
                      <p key={i} className="text-xs text-electric-cyan flex items-center gap-2 font-medium bg-electric-cyan/10 px-3 py-2 rounded-lg border border-electric-cyan/20">
                        <Zap size={14} className={i === 0 ? "animate-pulse" : ""} />
                        Healed at {log.time} &bull; {log.msg}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-navy-800/50 border border-white/10 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-gray-400 font-medium text-sm">Auto-Healed Scrapers</h3>
                <Zap size={18} className="text-electric-purple" />
              </div>
              <p className="text-3xl font-bold mb-2">{3 + healLogs.length}</p>
              <p className="text-sm text-gray-400">{3 + healLogs.length} manual fixes avoided</p>
            </div>
          </div>

          {/* New Recharts Historical Graph */}
          <div className="bg-navy-800/30 border border-white/10 rounded-2xl p-6 mb-8 h-80">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">Competitor Historical Pricing (Starter Tier)</h3>
              <span className="text-xs text-gray-400">Last 6 Months</span>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historicalData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <Line type="monotone" dataKey="price" stroke="#00f0ff" strokeWidth={3} dot={{ r: 4, fill: '#00f0ff' }} activeDot={{ r: 6 }} />
                <CartesianGrid stroke="#ffffff" strokeOpacity={0.05} vertical={false} />
                <XAxis dataKey="month" stroke="#a1a1aa" tick={{fill: '#a1a1aa', fontSize: 12}} axisLine={false} tickLine={false} />
                <YAxis stroke="#a1a1aa" tick={{fill: '#a1a1aa', fontSize: 12}} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} itemStyle={{ color: '#00f0ff', fontWeight: 'bold' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-navy-800/30 border border-white/10 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-lg font-bold">AI Intelligence Feed</h3>
              <span className="text-xs bg-electric-purple/20 text-electric-purple px-2 py-1 rounded-full font-bold">Powered by NVIDIA NIM</span>
            </div>
            
            <div className="divide-y divide-white/5">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-electric-cyan/20 flex items-center justify-center text-electric-cyan border border-electric-cyan/30">
                    <Zap size={20} />
                  </div>
                  <div>
                    <p className="font-bold text-white text-lg">AcmeCRM <span className="text-gray-400 font-normal ml-2">Intelligence Scan Complete</span></p>
                    <span className="text-sm text-gray-500">Just now</span>
                  </div>
                </div>
                
                <div className="bg-navy-900/50 border border-white/5 rounded-xl p-5 mb-3">
                  <h4 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-2">Summary</h4>
                  <p className="text-gray-300">{insights ? insights.summary : "Awaiting intelligence scan..."}</p>
                </div>
                <div className="bg-navy-900/50 border border-white/5 rounded-xl p-5 mb-3 border-l-2 border-l-yellow-500">
                  <h4 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-2">Business Impact</h4>
                  <p className="text-gray-300">{insights ? insights.impact : "Awaiting intelligence scan..."}</p>
                </div>
                <div className="bg-navy-900/50 border border-white/5 rounded-xl p-5 border-l-2 border-l-electric-blue">
                  <h4 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-2">Strategic Recommendation</h4>
                  <p className="text-gray-300">{insights ? insights.recommendation : "Awaiting intelligence scan..."}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FLOATING CHAT BOT */}
      <div className={`fixed bottom-0 right-8 w-80 bg-navy-800 border border-white/10 shadow-2xl rounded-t-2xl transition-transform duration-300 z-50 ${isChatOpen ? 'translate-y-0' : 'translate-y-[calc(100%-3rem)]'}`}>
        <div 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="h-12 bg-electric-blue text-white font-bold flex items-center justify-between px-4 cursor-pointer rounded-t-2xl"
        >
          <div className="flex items-center gap-2"><MessageSquare size={18}/> Chat with Pulse AI</div>
          {isChatOpen && <X size={18} />}
        </div>
        <div className="h-96 flex flex-col">
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-navy-900/50">
            {chatHistory.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-xl text-sm ${msg.role === 'user' ? 'bg-electric-blue text-white rounded-br-none' : 'bg-white/10 text-gray-200 rounded-bl-none'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isChatLoading && (
              <div className="flex justify-start">
                <div className="bg-white/10 p-3 rounded-xl rounded-bl-none"><Loader2 size={16} className="animate-spin text-electric-cyan"/></div>
              </div>
            )}
          </div>
          <form onSubmit={handleSendMessage} className="p-3 bg-navy-800 border-t border-white/10 flex gap-2">
            <input 
              type="text" 
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder="Ask about competitors..."
              className="flex-1 bg-navy-900 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-electric-cyan"
            />
            <button type="submit" disabled={isChatLoading || !chatMessage.trim()} className="bg-electric-blue p-2 rounded-lg text-white disabled:opacity-50">
              <Send size={16}/>
            </button>
          </form>
        </div>
      </div>

    </div>
  );
}
