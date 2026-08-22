"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, } from '@react-three/drei';
import { 
  Menu, X, CheckCircle, ChevronDown, 
  Activity, AlertTriangle, Clock, 
  Zap, Database, Eye, 
  Shield, Server, Globe, ChevronRight, Monitor,
  Sun, Moon, Cpu, ArrowRight, LayoutDashboard,
  BoxSelect, Bot
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

// --- 3D Components ---
function DataNetwork({ theme }: { theme: string }) {
  const pointsRef = useRef<React.ElementRef<"points"> | null>(null);
  const isDark = theme === 'dark';
  
  const positions = useMemo(() => {
    const pos = new Float32Array(1500 * 3);
    for (let i = 0; i < 1500; i++) {
      const theta = 2 * Math.PI * Math.random();
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 8 * Math.cbrt(Math.random());
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.03;
      pointsRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.1) * 0.2;
    }
  });

  return (
    <Float speed={1} rotationIntensity={0.5} floatIntensity={1}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.04}
          color={isDark ? "#00F0FF" : "#3b82f6"}
          transparent
          opacity={isDark ? 0.6 : 0.4}
          sizeAttenuation={true}
        />
      </points>
    </Float>
  );
}

// --- Main Landing Page Component ---
export default function PulseWatchLanding() {
  const container = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  
  // Theme state: dark by default
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    // Check initial scroll
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // GSAP Animations setup
  useGSAP(() => {
    // Hero Elements Reveal
    gsap.from('.hero-elem', {
      
      
      duration: 1.2,
      stagger: 0.1,
      ease: 'power3.out',
      delay: 0.1
    });

    // Fade up sections on scroll
    const fadeUps = gsap.utils.toArray('.gsap-fade-up');
    (fadeUps as Element[]).forEach((el: Element) => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
        },
        
        
        duration: 0.8,
        ease: 'power3.out'
      });
    });

    // Staggered lists/grids
    const staggerGroups = gsap.utils.toArray('.gsap-stagger-group');
    (staggerGroups as Element[]).forEach((group: Element) => {
      const children = group.querySelectorAll('.gsap-stagger-item');
      gsap.from(children, {
        scrollTrigger: {
          trigger: group,
          start: 'top 85%',
        },
        
        
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out'
      });
    });

  }, { scope: container });

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'How it Works', href: '#how-it-works' },
    { name: 'Comparison', href: '#comparison' },
    { name: 'FAQ', href: '#faq' },
  ];

  return (
    <div className={theme}>
      <div ref={container} className="min-h-screen bg-white dark:bg-navy-900 text-gray-900 dark:text-white font-sans transition-colors duration-500 overflow-x-hidden selection:bg-electric-cyan selection:text-white">
        
        {/* 1. Header / Navbar */}
        <header 
          className={`fixed top-0 w-full z-50 transition-all duration-300 ${
            isScrolled 
              ? 'bg-white/80 dark:bg-navy-900/80 backdrop-blur-xl shadow-sm border-b border-gray-200 dark:border-white/10 py-4' 
              : 'bg-transparent py-6'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center gap-2 group cursor-pointer">
              <div className="bg-gradient-to-br from-electric-blue to-electric-purple text-white p-2 rounded-xl shadow-[0_0_15px_rgba(0,240,255,0.3)] group-hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] transition-shadow">
                <Activity size={24} strokeWidth={2.5} />
              </div>
              <span className="font-extrabold text-2xl tracking-tight">
                PulseWatch
              </span>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-8">
              <div className="flex items-center gap-8">
                {navLinks.map((link) => (
                  <a 
                    key={link.name} 
                    href={link.href} 
                    className="text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-electric-blue dark:hover:text-electric-cyan transition-colors"
                  >
                    {link.name}
                  </a>
                ))}
              </div>
              
              <div className="flex items-center gap-4 border-l border-gray-200 dark:border-white/10 pl-6">
                <button 
                  onClick={toggleTheme}
                  className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                  aria-label="Toggle Dark Mode"
                >
                  {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <a 
                  href="/auth" 
                  className="bg-gray-900 dark:bg-white text-white dark:text-navy-900 px-6 py-2.5 rounded-full text-sm font-bold transition-all hover:scale-105 hover:shadow-lg dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                >
                  Start Monitoring
                </a>
              </div>
            </nav>

            {/* Mobile Menu Toggle */}
            <div className="flex items-center gap-4 lg:hidden">
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button 
                className="text-gray-900 dark:text-white"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>

          {/* Mobile Nav */}
          {mobileMenuOpen && (
            <div className="lg:hidden absolute top-full left-0 w-full bg-white dark:bg-navy-800 shadow-2xl border-t border-gray-200 dark:border-white/10 py-6 px-6 flex flex-col gap-4 backdrop-blur-xl">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href} 
                  className="block text-lg font-bold text-gray-900 dark:text-white py-3 border-b border-gray-100 dark:border-white/5"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <a 
                href="/auth" 
                className="bg-electric-blue text-white text-center w-full py-4 rounded-xl font-bold mt-4 shadow-lg shadow-electric-blue/30"
              >
                Start Monitoring
              </a>
            </div>
          )}
        </header>

        {/* 2. Hero Section */}
        <section className="relative min-h-screen flex items-center pt-24 pb-20 overflow-x-hidden">
          {/* 3D Abstract Network Background */}
          <div className="absolute inset-0 z-0">
            <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
              <DataNetwork theme={theme} />
            </Canvas>
            
            {/* Soft Gradients */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-white dark:from-navy-900/60 dark:via-transparent dark:to-navy-900 pointer-events-none"></div>
            
            {/* Glow spots */}
            <div className="absolute top-1/4 -left-32 w-96 h-96 bg-electric-cyan/20 dark:bg-electric-cyan/30 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-electric-purple/20 dark:bg-electric-purple/30 rounded-full blur-[120px] pointer-events-none"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-center lg:text-left flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 max-w-3xl">
              <div className="hero-elem inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100/80 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-sm font-semibold mb-8 backdrop-blur-md shadow-sm">
                <span className="flex h-2 w-2 rounded-full bg-electric-cyan shadow-[0_0_8px_#06b6d4]"></span>
                <span className="text-gray-700 dark:text-gray-300">Powered by Bright Data Scraper Studio</span>
              </div>
              
              <h1 className="hero-elem text-5xl sm:text-6xl lg:text-[5.5rem] font-extrabold tracking-tight mb-6 leading-[1.1]">
                Competitive intelligence <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-blue to-electric-purple drop-shadow-sm">
                  that never stops.
                </span>
              </h1>
              
              <p className="hero-elem mt-6 text-xl lg:text-2xl text-gray-600 dark:text-gray-400 font-light leading-relaxed mb-10 max-w-2xl mx-auto lg:mx-0">
                The only competitive intelligence tool with <b className="text-gray-900 dark:text-white font-semibold">self-healing scrapers</b>. When competitor websites change, our AI repairs the pipeline instantly.
              </p>
              
              <div className="hero-elem flex flex-col sm:flex-row gap-5 justify-center lg:justify-start mb-12">
                <a href="/auth" className="bg-gray-900 dark:bg-white text-white dark:text-navy-900 px-8 py-4 rounded-full font-extrabold text-lg transition-all hover:scale-105 hover:shadow-[0_10px_30px_rgba(0,0,0,0.15)] dark:hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] flex items-center justify-center gap-2">
                  Start Monitoring
                  <ArrowRight size={20} />
                </a>
                <a href="#demo" className="bg-white/50 dark:bg-navy-800/50 backdrop-blur-md border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 text-gray-900 dark:text-white px-8 py-4 rounded-full font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-sm">
                  <Monitor size={20} />
                  Watch Demo
                </a>
              </div>

              <div className="hero-elem flex flex-wrap items-center justify-center lg:justify-start gap-4 text-sm font-medium text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-1.5"><CheckCircle size={16} className="text-electric-cyan"/> Self-healing scrapers</div>
                <div className="hidden sm:block">•</div>
                <div className="flex items-center gap-1.5"><CheckCircle size={16} className="text-electric-cyan"/> Real-time insights</div>
                <div className="hidden sm:block">•</div>
                <div className="flex items-center gap-1.5"><CheckCircle size={16} className="text-electric-cyan"/> Built with Bright Data</div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Problem Statement Section */}
        <section id="problem" className="py-24 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-20 gsap-fade-up">
              <h2 className="text-electric-purple font-bold tracking-widest uppercase text-sm mb-4">The Reality</h2>
              <h3 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">Competitive intelligence still breaks</h3>
              <p className="text-xl text-gray-600 dark:text-gray-400 font-light leading-relaxed">
                Traditional scrapers fail the moment a competitor redesigns their site. Data goes missing, teams waste days fixing selectors, and expensive tools require constant babysitting.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 gsap-stagger-group">
              {[
                { icon: AlertTriangle, title: "Silent Failures", desc: "Data stops flowing without warning when class names change." },
                { icon: Clock, title: "Wasted Engineering", desc: "Developers spend hours manually repairing brittle CSS selectors." },
                { icon: Database, title: "Expensive but Broken", desc: "Legacy tools charge thousands but rely on the same fragile scrapers." }
              ].map((card, i) => (
                <div key={i} className={`gsap-stagger-item group bg-gray-50 dark:bg-navy-800 p-10 rounded-[2rem] border border-gray-200 dark:border-white/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl`}>
                  <div className={`bg-gray-200/50 dark:bg-navy-900 text-gray-700 dark:text-electric-cyan w-16 h-16 rounded-2xl flex items-center justify-center mb-8 transition-transform group-hover:scale-110 duration-300`}>
                    <card.icon size={32} strokeWidth={2} />
                  </div>
                  <h4 className="text-2xl font-bold mb-4">{card.title}</h4>
                  <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Solution Section */}
        <section className="py-24 bg-gray-50/50 dark:bg-navy-800/30 relative overflow-x-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-24 gsap-fade-up">
              <h2 className="text-electric-cyan font-bold tracking-widest uppercase text-sm mb-4">The Solution</h2>
              <h3 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">Meet PulseWatch — Intelligence that heals itself</h3>
              <p className="text-xl text-gray-600 dark:text-gray-400 font-light leading-relaxed">
                Our AI continuously validates data structure. When a site changes, it automatically analyzes the new DOM, identifies the target data, and rewrites its own extraction logic.
              </p>
            </div>

            <div className="max-w-5xl mx-auto relative gsap-fade-up">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
                {[
                  { icon: BoxSelect, title: "1. Scrape", desc: "Collect data seamlessly via Bright Data." },
                  { icon: AlertTriangle, title: "2. Detect Break", desc: "Layout changes trigger AI analysis." },
                  { icon: Bot, title: "3. Auto-Heal", desc: "Selectors are rewritten dynamically." },
                  { icon: CheckCircle, title: "4. Data Continues", desc: "Zero downtime in your intelligence feed." }
                ].map((step, i) => (
                  <div key={i} className="relative flex flex-col items-center">
                    <div className="w-20 h-20 rounded-full bg-white dark:bg-navy-800 shadow-xl border border-gray-100 dark:border-white/10 flex items-center justify-center mb-6 text-electric-blue z-10">
                      <step.icon size={32} />
                    </div>
                    <h4 className="text-xl font-bold mb-2">{step.title}</h4>
                    <p className="text-gray-600 dark:text-gray-400">{step.desc}</p>
                    
                    {/* Connecting arrows */}
                    {i < 3 && (
                      <div className="hidden md:block absolute top-10 left-[60%] w-full h-px bg-gradient-to-r from-electric-blue/50 to-transparent z-0">
                        <ChevronRight className="absolute right-0 top-1/2 -translate-y-1/2 text-electric-blue/50" size={20}/>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Clear USP Section */}
        <section className="py-32 relative overflow-x-hidden bg-electric-blue dark:bg-navy-800 text-white">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-electric-cyan/40 rounded-full blur-[100px] pointer-events-none"></div>
          
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center gsap-fade-up">
            <h2 className="text-4xl md:text-6xl font-black mb-10 leading-tight">
              The only competitive intelligence platform where the data <span className="text-navy-900 dark:text-electric-cyan">never stops flowing.</span>
            </h2>
            <p className="text-xl md:text-2xl font-light text-white/90 max-w-3xl mx-auto">
              Focus on strategy, not maintenance. PulseWatch guarantees reliable, highly-structured insights regardless of how often your competitors overhaul their digital presence.
            </p>
          </div>
        </section>

        {/* 6. Features Section */}
        <section id="features" className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-20 gsap-fade-up">
              <h2 className="text-electric-purple font-bold tracking-widest uppercase text-sm mb-4">Capabilities</h2>
              <h3 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">Everything you need to outpace them</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 gsap-stagger-group">
              {[
                { icon: Zap, title: "True Self-Healing", desc: "Our AI adapts to DOM changes instantly." },
                { icon: Activity, title: "Real-time Detection", desc: "Get notified the moment a competitor makes a move." },
                { icon: Eye, title: "Visual Diffs", desc: "See exactly what changed with before/after screenshots." },
                { icon: Cpu, title: "AI Insight Cards", desc: "We summarize what changed and why it matters." },
                { icon: Shield, title: "Health Dashboard", desc: "Monitor the status of all your automated collectors." },
                { icon: Clock, title: "Scheduled Monitoring", desc: "Set polling frequencies from weekly to sub-minute." },
                { icon: Database, title: "Clean Structured Data", desc: "Export perfect JSON/CSV to your CRM or warehouse." },
                { icon: LayoutDashboard, title: "Modern Dashboard", desc: "A beautiful, lightning-fast UI to manage intel." }
              ].map((feature, i) => (
                <div key={i} className="gsap-stagger-item bg-gray-50 dark:bg-navy-800/50 p-8 rounded-[2rem] border border-gray-100 dark:border-white/5 hover:border-electric-cyan/50 transition-all duration-300">
                  <div className="bg-white dark:bg-navy-900 shadow-sm border border-gray-100 dark:border-white/10 text-electric-blue dark:text-electric-cyan w-12 h-12 rounded-xl flex items-center justify-center mb-6">
                    <feature.icon size={24} strokeWidth={2} />
                  </div>
                  <h4 className="text-lg font-bold mb-3">{feature.title}</h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Why PulseWatch vs Other Tools */}
        <section className="py-24 bg-gray-50/50 dark:bg-navy-800/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center gsap-fade-up">
              <div>
                <h2 className="text-electric-cyan font-bold tracking-widest uppercase text-sm mb-4">Why Us</h2>
                <h3 className="text-4xl font-extrabold mb-6 tracking-tight">Built for reliability, not just reporting.</h3>
                <p className="text-xl text-gray-600 dark:text-gray-400 font-light leading-relaxed mb-8">
                  Legacy CI tools like Crayon, Klue, and Kompyte are great at organizing intel, but their underlying data collection breaks constantly. PulseWatch is an engineering-grade solution wrapped in a product team&apos;s dream UI.
                </p>
                <ul className="space-y-4">
                  {[
                    "Zero maintenance required on data pipelines",
                    "A fraction of the cost of enterprise CI platforms",
                    "Developer-friendly API and webhook architecture",
                    "Unstoppable data collection via Bright Data proxies"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-lg font-medium">
                      <CheckCircle className="text-electric-purple" size={24} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-electric-blue to-electric-purple rounded-[3rem] blur-2xl opacity-20"></div>
                <div className="relative bg-white dark:bg-navy-900 border border-gray-200 dark:border-white/10 rounded-[3rem] p-10 shadow-2xl">
                  <div className="flex flex-col gap-8">
                    <div>
                      <h4 className="text-gray-500 uppercase tracking-wider text-sm font-bold mb-2">Traditional Tools</h4>
                      <div className="w-full h-2 bg-gray-200 dark:bg-navy-800 rounded-full overflow-x-hidden">
                        <div className="w-1/3 h-full bg-red-500 rounded-full"></div>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">High maintenance, frequent breakage</p>
                    </div>
                    <div>
                      <h4 className="text-gray-500 uppercase tracking-wider text-sm font-bold mb-2">PulseWatch</h4>
                      <div className="w-full h-2 bg-gray-200 dark:bg-navy-800 rounded-full overflow-x-hidden">
                        <div className="w-full h-full bg-gradient-to-r from-electric-blue to-electric-cyan rounded-full shadow-[0_0_10px_#00F0FF]"></div>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">Self-healing, 99.9% reliable</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Comparison Table */}
        <section id="comparison" className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16 gsap-fade-up">
              <h3 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">The ultimate comparison</h3>
            </div>

            <div className="overflow-x-auto pb-4 gsap-fade-up">
              <table className="w-full min-w-[900px] border-collapse bg-white dark:bg-navy-800/50 shadow-xl rounded-3xl overflow-x-hidden border border-gray-200 dark:border-white/10">
                <thead className="bg-gray-50 dark:bg-navy-900 border-b border-gray-200 dark:border-white/10">
                  <tr>
                    <th className="text-left p-6 text-lg font-bold w-1/4">Features</th>
                    <th className="p-6 text-center w-1/4 border-x border-gray-200 dark:border-white/10 bg-electric-blue/5 dark:bg-electric-blue/10">
                      <div className="text-electric-blue dark:text-electric-cyan font-extrabold text-2xl">PulseWatch</div>
                    </th>
                    <th className="p-6 text-center text-gray-500 dark:text-gray-400 font-semibold w-1/6">Crayon</th>
                    <th className="p-6 text-center text-gray-500 dark:text-gray-400 font-semibold w-1/6">Klue</th>
                    <th className="p-6 text-center text-gray-500 dark:text-gray-400 font-semibold w-1/6">Kompyte</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-white/5">
                  {[
                    { name: "Self-healing capability", pw: "AI Auto-Healing", others: ["Manual Fixes", "Manual Fixes", "Manual Fixes"], highlight: true },
                    { name: "Price range", pw: "$49 - $299/mo", others: ["$500+/mo", "$800+/mo", "$400+/mo"] },
                    { name: "Maintenance required", pw: "Near Zero", others: ["High", "High", "High"] },
                    { name: "Data reliability", pw: "99.9% Uptime", others: ["Prone to breaking", "Prone to breaking", "Prone to breaking"] },
                    { name: "Ease of setup", pw: "Minutes (No Code)", others: ["Weeks (Implementation)", "Weeks (Implementation)", "Weeks"] },
                    { name: "AI Insights", pw: "Yes (GPT-4 Analysis)", others: ["Basic", "Advanced", "Basic"] },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                      <td className={`p-6 font-semibold ${row.highlight ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                        {row.name}
                      </td>
                      <td className="p-6 text-center font-bold text-gray-900 dark:text-white border-x border-gray-200 dark:border-white/10 bg-electric-blue/5 dark:bg-electric-blue/10">
                        {row.pw}
                      </td>
                      {row.others.map((val, j) => (
                        <td key={j} className="p-6 text-center text-gray-500 dark:text-gray-400 font-medium">
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="bg-gray-50 dark:bg-navy-900">
                    <td className="p-6 font-extrabold text-lg">Best for</td>
                    <td className="p-6 text-center font-extrabold text-electric-blue dark:text-electric-cyan border-x border-gray-200 dark:border-white/10 bg-electric-blue/10 dark:bg-electric-blue/20">
                      Product & Strategy Teams
                    </td>
                    <td className="p-6 text-center text-gray-500 dark:text-gray-400 font-bold">Enterprise Sales</td>
                    <td className="p-6 text-center text-gray-500 dark:text-gray-400 font-bold">Enterprise Sales</td>
                    <td className="p-6 text-center text-gray-500 dark:text-gray-400 font-bold">Mid-market Sales</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 9. How it Works */}
        <section id="how-it-works" className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16 gsap-fade-up">
              <h3 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">How it works</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 gsap-stagger-group">
              {[
                { step: "01", title: "Add Target", desc: "Enter a competitor&apos;s URL." },
                { step: "02", title: "Describe Data", desc: "Type what you want to extract in English." },
                { step: "03", title: "Set Schedule", desc: "Choose hourly, daily, or weekly." },
                { step: "04", title: "Get Insights", desc: "Receive clean data and AI summaries." }
              ].map((item, i) => (
                <div key={i} className="gsap-stagger-item text-center">
                  <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-gray-200 to-transparent dark:from-navy-700 dark:to-transparent mb-4">{item.step}</div>
                  <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                  <p className="text-gray-600 dark:text-gray-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10. FAQ Section */}
        <section id="faq" className="py-24 bg-gray-50/50 dark:bg-navy-800/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16 gsap-fade-up">
              <h3 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">Frequently asked questions</h3>
            </div>

            <div className="space-y-4 gsap-stagger-group">
              {[
                { q: "What is self-healing?", a: "Self-healing means that when a competitor changes their website code (which breaks normal scrapers), our AI automatically detects the change, finds where the data moved to, and fixes the scraper—all without you doing anything." },
                { q: "Which sites can I track?", a: "Because PulseWatch is built on Bright Data&apos;s infrastructure, we can bypass captchas, blocks, and region-locks to monitor virtually any public website globally." },
                { q: "How is this different from Crayon or Klue?", a: "Crayon and Klue are massive platforms built mainly for sales enablement. PulseWatch focuses entirely on flawless, automated data collection and synthesis at a fraction of the price, built for product and strategy teams." },
                { q: "Do I need to know how to code?", a: "No. You just paste a URL and describe what you want (e.g., &apos;Extract the pricing tiers&apos;). Our AI writes the selectors." },
                { q: "How fast are the updates?", a: "Depending on your plan, you can poll competitors as frequently as every minute." },
                { q: "Can I export the data?", a: "Yes. You can push data directly via Webhooks, API, or export as CSV/JSON." }
              ].map((faq, i) => (
                <div key={i} className="gsap-stagger-item bg-white dark:bg-navy-900 border border-gray-200 dark:border-white/10 rounded-2xl overflow-x-hidden shadow-sm hover:shadow-md transition-shadow">
                  <button 
                    className="w-full px-8 py-6 text-left flex justify-between items-center font-bold text-lg hover:bg-gray-50 dark:hover:bg-white/5 focus:outline-none"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  >
                    <span className="pr-8">{faq.q}</span>
                    <div className={`p-2 rounded-full transition-colors ${openFaq === i ? 'bg-electric-cyan/10 text-electric-cyan' : 'bg-gray-100 dark:bg-navy-800 text-gray-500 dark:text-gray-400'}`}>
                      <ChevronDown 
                        className={`transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`} 
                        size={20} 
                      />
                    </div>
                  </button>
                  <div 
                    className={`px-8 overflow-x-hidden transition-all duration-300 ease-in-out ${
                      openFaq === i ? 'max-h-96 pb-6 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-base pt-4 border-t border-gray-100 dark:border-white/10">{faq.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 11. Final CTA Section */}
        <section className="py-32 relative overflow-x-hidden">
          {/* Background Elements */}
          <div className="absolute inset-0 bg-gray-900 dark:bg-navy-900 z-0"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-electric-blue/20 to-electric-purple/20 z-0"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] mix-blend-overlay z-0"></div>
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-electric-cyan/20 rounded-full blur-[150px] pointer-events-none"></div>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center text-white gsap-fade-up">
            <h2 className="text-5xl md:text-7xl font-black mb-8 tracking-tight">Ready to never miss a beat?</h2>
            <p className="text-2xl text-gray-300 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
              Join leading product teams who rely on PulseWatch for unbreakable competitive intelligence.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-5 justify-center">
              <button className="bg-white text-navy-900 px-10 py-5 rounded-full font-extrabold text-lg hover:bg-gray-100 transition-all shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] hover:-translate-y-1">
                Start Monitoring
              </button>
              <button className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-10 py-5 rounded-full font-bold text-lg hover:bg-white/20 hover:border-white/40 transition-all flex items-center justify-center gap-2">
                <Monitor size={20} />
                Watch Demo
              </button>
            </div>
            <p className="mt-8 text-sm text-gray-400 font-medium">No credit card required. 14-day full-featured trial.</p>
          </div>
        </section>

        {/* 12. Footer */}
        <footer className="bg-white dark:bg-navy-900 text-gray-600 dark:text-gray-400 py-20 border-t border-gray-200 dark:border-white/10 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
              <div className="lg:col-span-4">
                <div className="flex items-center gap-2 mb-6">
                  <div className="bg-gradient-to-br from-electric-blue to-electric-purple text-white p-2 rounded-xl shadow-lg shadow-electric-blue/20">
                    <Activity size={24} strokeWidth={2.5} />
                  </div>
                  <span className="font-extrabold text-2xl text-gray-900 dark:text-white tracking-tight">PulseWatch</span>
                </div>
                <p className="text-base mb-8 max-w-sm leading-relaxed">
                  Competitive intelligence that never stops.
                </p>
                <div className="flex gap-4">
                  <a href="#" className="hover:text-electric-cyan transition-all p-3 bg-gray-100 dark:bg-white/5 rounded-full hover:bg-gray-200 dark:hover:bg-white/10"><Globe size={20} /></a>
                  <a href="#" className="hover:text-electric-cyan transition-all p-3 bg-gray-100 dark:bg-white/5 rounded-full hover:bg-gray-200 dark:hover:bg-white/10"><Monitor size={20} /></a>
                  <a href="#" className="hover:text-electric-cyan transition-all p-3 bg-gray-100 dark:bg-white/5 rounded-full hover:bg-gray-200 dark:hover:bg-white/10"><Server size={20} /></a>
                </div>
              </div>
              
              <div className="lg:col-span-2 lg:col-start-6">
                <h4 className="text-gray-900 dark:text-white font-bold mb-6 uppercase text-xs tracking-widest">Product</h4>
                <ul className="space-y-4">
                  <li><a href="#" className="hover:text-electric-blue dark:hover:text-electric-cyan transition-colors font-medium">Features</a></li>
                  <li><a href="#" className="hover:text-electric-blue dark:hover:text-electric-cyan transition-colors font-medium">Pricing</a></li>
                  <li><a href="#" className="hover:text-electric-blue dark:hover:text-electric-cyan transition-colors font-medium">Documentation</a></li>
                </ul>
              </div>
              
              <div className="lg:col-span-2">
                <h4 className="text-gray-900 dark:text-white font-bold mb-6 uppercase text-xs tracking-widest">Company</h4>
                <ul className="space-y-4">
                  <li><a href="#" className="hover:text-electric-blue dark:hover:text-electric-cyan transition-colors font-medium">About Us</a></li>
                  <li><a href="#" className="hover:text-electric-blue dark:hover:text-electric-cyan transition-colors font-medium">Blog</a></li>
                  <li><a href="#" className="hover:text-electric-blue dark:hover:text-electric-cyan transition-colors font-medium">Contact</a></li>
                </ul>
              </div>
              
              <div className="lg:col-span-2">
                <h4 className="text-gray-900 dark:text-white font-bold mb-6 uppercase text-xs tracking-widest">Legal</h4>
                <ul className="space-y-4">
                  <li><a href="#" className="hover:text-electric-blue dark:hover:text-electric-cyan transition-colors font-medium">Privacy Policy</a></li>
                  <li><a href="#" className="hover:text-electric-blue dark:hover:text-electric-cyan transition-colors font-medium">Terms of Service</a></li>
                  <li><a href="#" className="hover:text-electric-blue dark:hover:text-electric-cyan transition-colors font-medium">Security</a></li>
                </ul>
              </div>
            </div>
            
            <div className="pt-8 border-t border-gray-200 dark:border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm font-medium">© 2026 PulseWatch Inc. All rights reserved.</p>
              <div className="text-sm font-medium flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-white/5 rounded-full border border-gray-200 dark:border-white/5 text-gray-700 dark:text-gray-300">
                <span className="w-2 h-2 rounded-full bg-electric-cyan shadow-[0_0_8px_#06b6d4]"></span>
                All systems operational
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
