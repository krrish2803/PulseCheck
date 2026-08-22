'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Play, Database, LayoutDashboard, Zap, LogOut, Settings, 
  CheckCircle2, AlertTriangle, Loader2, Target, 
  Activity, Terminal, MessageSquare, Send, X
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const historicalData = [
  { month: 'Jan', price: 29 },
  { month: 'Feb', price: 29 },
  { month: 'Mar', price: 29 },
  { month: 'Apr', price: 35 },
  { month: 'May', price: 35 },
  { month: 'Jun', price: 39 },
];

export default function DashboardPage() {
  const [isScraping, setIsScraping] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [customWebhookUrl, setCustomWebhookUrl] = useState('');

  const [healthStatus, setHealthStatus] = useState<'healthy' | 'healing' | 'failed' | 'idle'>('idle');
  const [webhookFired, setWebhookFired] = useState(false);
  
  // Healing Proof State
  const [healLogs, setHealLogs] = useState<{time: string, msg: string}[]>([]);
  
  // Data State
  const [collectorId, setCollectorId] = useState('c_pending_setup...');
  const [rawJsonOutput, setRawJsonOutput] = useState<Record<string, unknown> | null>(null);
  const [insights, setInsights] = useState<Record<string, string> | null>(null);
  const [dataSource, setDataSource] = useState<'none' | 'mock_fallback' | 'bright_data_live'>('none');

  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'assistant', content: string}[]>([
    { role: 'assistant', content: 'Hi! I am Pulse AI. I have access to your competitor pricing data. What would you like to know?' }
  ]);

  const triggerScraper = async (demoMode = false) => {
    setIsScraping(true);
    setHealthStatus('healing');
    setWebhookFired(false);
    
    try {
      const res = await fetch('/api/trigger-scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ demoMode, customWebhookUrl })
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
          setWebhookFired(true);
          setTimeout(() => setWebhookFired(false), 5000);
        }
      } else {
        setRawJsonOutput({ error: result.error as string } as Record<string, unknown>);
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

    const newHistory = [...chatHistory, { role: 'user' as const, content: chatMessage }];
    setChatHistory(newHistory);
    setChatMessage('');
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: chatMessage,
          context: {
            pricingData: rawJsonOutput,
            insights: insights
          }
        })
      });

      const data = await res.json();
      if (data.reply) {
        setChatHistory([...newHistory, { role: 'assistant', content: data.reply }]);
      }
    } catch (err) {
      console.error("Chat error", err);
      setChatHistory([...newHistory, { role: 'assistant', content: 'Sorry, I encountered an error connecting to the NVIDIA NIM.' }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1c] text-white flex font-sans selection:bg-electric-blue/30 relative">
      
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-electric-blue rounded-full mix-blend-screen filter blur-[100px] animate-blob"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-electric-purple rounded-full mix-blend-screen filter blur-[100px] animate-blob animation-delay-2000"></div>
      </div>

      {/* Webhook Toast */}
      <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 transform ${webhookFired ? 'translate-y-0 opacity-100' : '-translate-y-12 opacity-0'}`}>
        <div className="bg-indigo-600/90 backdrop-blur-md text-white px-6 py-3 rounded-full shadow-[0_0_20px_rgba(79,70,229,0.5)] border border-indigo-400/50 flex items-center gap-3 font-medium">
          <div className="bg-white/20 p-1 rounded-full"><Zap size={16} className="text-yellow-300" /></div>
          AI Insights posted to Discord Webhook
        </div>
      </div>

      <aside className="w-64 bg-navy-900 border-r border-white/10 flex flex-col relative z-20">
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Target className="text-electric-blue" size={24} />
            <span className="font-bold text-xl tracking-tight">Pulse<span className="text-electric-blue">Watch</span></span>
          </div>
        </div>
        
        <nav className="p-4 space-y-2 flex-1">
          <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'overview' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><LayoutDashboard size={18} />Overview</button>
          <button onClick={() => setActiveTab('competitors')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'competitors' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><Database size={18} />Competitors</button>
          <button onClick={() => setActiveTab('insights')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'insights' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><Zap size={18} />Insights</button>
        </nav>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-navy-900/50 backdrop-blur-md z-10 relative">
          <h1 className="text-xl font-bold capitalize">{activeTab === 'overview' ? 'Dashboard Overview' : activeTab}</h1>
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
            <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-gray-400 hover:text-white transition-colors"><Settings size={20} /></button>
            <Link href="/" className="flex items-center gap-2 p-2 text-gray-400 hover:text-white transition-colors"><LogOut size={20} /></Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 relative z-10">
          <div className="max-w-7xl mx-auto">
            
            {activeTab === 'competitors' && (
              <div className="mb-8 p-6 bg-navy-800/30 border border-white/10 rounded-2xl">
                <h3 className="text-lg font-bold mb-4">Add Competitor Target</h3>
                <div className="flex gap-4">
                  <input type="text" readOnly value="https://pulsewatch.netlify.app/target-demo" className="flex-1 bg-navy-900 border border-white/10 rounded-lg px-4 py-2 text-gray-400 outline-none" />
                  <button onClick={() => triggerScraper(false)} disabled={isScraping} className="bg-electric-blue text-white px-6 py-2 rounded-lg font-bold disabled:opacity-50 flex items-center gap-2">
                    {isScraping ? <Loader2 size={16} className="animate-spin" /> : "Scrape Domain"}
                  </button>
                </div>
                <p className="text-xs text-electric-purple mt-3 font-medium flex items-center gap-2"><Zap size={14}/> Note: Target URL is locked to the mock domain during the demo to ensure Bright Data selector matching.</p>
              </div>
            )}

            {(activeTab === 'overview' || activeTab === 'competitors') && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                <div className="lg:col-span-2 bg-navy-800/50 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                    {dataSource === 'mock_fallback' && <span className="bg-orange-500/20 text-orange-400 text-xs px-2 py-1 rounded font-bold border border-orange-500/20">Mock Data Fallback</span>}
                    {dataSource === 'bright_data_live' && <span className="bg-electric-cyan/20 text-electric-cyan text-xs px-2 py-1 rounded font-bold border border-electric-cyan/20">Live Scrape Verified</span>}
                  </div>
                  
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-navy-900 rounded-xl flex items-center justify-center border border-white/10">
                      <Target className="text-electric-blue" size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">AcmeCRM Pricing</h2>
                      <p className="text-sm text-gray-400 font-mono text-xs">Target: https://pulsewatch.netlify.app/target-demo</p>
                    </div>
                  </div>

                  {healthStatus === 'idle' && (
                    <div className="h-40 flex flex-col items-center justify-center text-gray-500">
                      <Activity size={32} className="mb-2 opacity-50" />
                      <p>Click &quot;Run Live Scraper&quot; to fetch latest data</p>
                    </div>
                  )}

                  {healthStatus === 'healing' && (
                    <div className="h-40 flex flex-col items-center justify-center text-electric-blue">
                      <Loader2 size={32} className="mb-4 animate-spin" />
                      <p className="font-bold animate-pulse">Running extraction protocol...</p>
                    </div>
                  )}

                  {healthStatus === 'healthy' && rawJsonOutput && (
                    <div className="mt-4 animate-in fade-in slide-in-from-bottom-4">
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle2 className="text-green-400" size={18} />
                        <h3 className="text-green-400 font-bold text-sm">Extraction Successful</h3>
                      </div>
                      {Array.isArray(rawJsonOutput) ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                          {rawJsonOutput.map((item: { tier?: string, price?: string, features?: string[] }, idx: number) => (
                            <div key={idx} className="bg-navy-900 border border-white/10 p-4 rounded-xl flex flex-col">
                              <div className="flex justify-between items-center mb-3 pb-3 border-b border-white/10">
                                <h4 className="font-bold text-white text-base">{item.tier || 'Unknown Tier'}</h4>
                                <span className="text-electric-cyan font-bold text-lg">{item.price || 'N/A'}</span>
                              </div>
                              <ul className="text-sm text-gray-400 space-y-2 flex-1">
                                {(item.features || []).map((f: string, j: number) => (
                                  <li key={j} className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-electric-purple mt-1.5 flex-shrink-0"></span> 
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-black/50 rounded-xl p-4 border border-white/5 overflow-x-auto">
                          <pre className="text-xs font-mono text-gray-300">
                            {JSON.stringify(rawJsonOutput, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}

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
            )}

            {activeTab === 'overview' && (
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
            )}

            {(activeTab === 'overview' || activeTab === 'insights') && (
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
            )}
            
          </div>
        </div>
      </main>

      
      {/* SETTINGS MODAL */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold flex items-center gap-2"><Settings size={20}/> Settings</h3>
              <button onClick={() => setIsSettingsOpen(false)} className="text-gray-400 hover:text-white"><X size={20}/></button>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">Custom Discord Webhook URL</label>
              <input 
                type="text" 
                placeholder="https://discord.com/api/webhooks/..." 
                value={customWebhookUrl}
                onChange={(e) => setCustomWebhookUrl(e.target.value)}
                className="w-full bg-navy-800 border border-white/10 rounded-lg px-4 py-3 text-sm outline-none focus:border-electric-cyan text-white"
              />
              <p className="text-xs text-gray-500 mt-2">Leave blank to use the default environment webhook.</p>
            </div>
            
            <div className="flex justify-end gap-3">
              <button onClick={() => setIsSettingsOpen(false)} className="px-4 py-2 rounded-lg text-sm font-bold text-gray-400 hover:text-white transition-colors">Cancel</button>
              <button onClick={() => setIsSettingsOpen(false)} className="px-4 py-2 rounded-lg text-sm font-bold bg-electric-blue text-white hover:bg-blue-600 transition-colors">Save Changes</button>
            </div>
          </div>
        </div>
      )}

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
