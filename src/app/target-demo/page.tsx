"use client";
import React, { useState } from 'react';

export default function TargetDemoPage() {
  const [isRedesigned, setIsRedesigned] = useState(false);

  // Original clean structure
  const OriginalLayout = () => (
    <div className="max-w-6xl mx-auto px-4 py-24">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">AcmeCRM Pricing</h1>
        <p className="text-xl text-gray-600">Simple, transparent pricing for growing teams.</p>
      </div>
      
      <div className="grid md:grid-cols-3 gap-8">
        <div className="pricing-card border rounded-2xl p-8 bg-white shadow-sm">
          <h3 className="plan-name text-2xl font-bold text-gray-900 mb-2">Starter</h3>
          <div className="plan-price text-4xl font-extrabold mb-6">$29<span className="text-sm font-normal text-gray-500">/mo</span></div>
          <ul className="features-list space-y-3 mb-8">
            <li className="feature-item">Up to 3 users</li>
            <li className="feature-item">Basic CRM pipeline</li>
            <li className="feature-item">Email support</li>
          </ul>
          <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold">Get Started</button>
        </div>

        <div className="pricing-card border-2 border-blue-600 rounded-2xl p-8 bg-white shadow-xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-bold">Most Popular</div>
          <h3 className="plan-name text-2xl font-bold text-gray-900 mb-2">Professional</h3>
          <div className="plan-price text-4xl font-extrabold mb-6">$99<span className="text-sm font-normal text-gray-500">/mo</span></div>
          <ul className="features-list space-y-3 mb-8">
            <li className="feature-item">Up to 10 users</li>
            <li className="feature-item">Advanced automation</li>
            <li className="feature-item">Priority support</li>
            <li className="feature-item">API Access</li>
          </ul>
          <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold">Get Started</button>
        </div>

        <div className="pricing-card border rounded-2xl p-8 bg-white shadow-sm">
          <h3 className="plan-name text-2xl font-bold text-gray-900 mb-2">Enterprise</h3>
          <div className="plan-price text-4xl font-extrabold mb-6">Custom</div>
          <ul className="features-list space-y-3 mb-8">
            <li className="feature-item">Unlimited users</li>
            <li className="feature-item">Dedicated success manager</li>
            <li className="feature-item">SLA guarantee</li>
          </ul>
          <button className="w-full bg-gray-900 text-white py-3 rounded-lg font-bold">Contact Sales</button>
        </div>
      </div>
    </div>
  );

  // Scrambled structure (simulating a competitor pushing a major redesign)
  // Tags, classes, and hierarchy are entirely different to break standard scrapers
  const RedesignedLayout = () => (
    <main className="w-full bg-gray-50 py-20 px-6">
      <header className="flex flex-col items-center justify-center pb-12">
        <h2 className="title-text-hero text-5xl font-black text-slate-800">AcmeCRM Plans</h2>
        <span className="sub-caption mt-4 text-slate-500">New pricing effective Q3 2026.</span>
      </header>

      <section className="flex flex-col gap-6 max-w-4xl mx-auto">
        {/* Tier 1 */}
        <article className="tier-box bg-white p-6 rounded shadow flex justify-between items-center border-l-4 border-slate-300">
          <div>
            <h4 className="tier-title text-xl font-bold text-slate-800">Starter</h4>
            <p className="tier-cost text-3xl font-black text-slate-900 mt-2">$39<span className="text-xs">/monthly</span></p>
          </div>
          <div className="tier-benefits text-sm text-slate-600">
            <p>• 5 users</p>
            <p>• Core Pipeline</p>
            <p>• Standard Support</p>
          </div>
          <a href="#" className="btn-buy bg-slate-800 text-white px-6 py-2 rounded">Buy</a>
        </article>

        {/* Tier 2 */}
        <article className="tier-box bg-white p-6 rounded shadow-lg flex justify-between items-center border-l-4 border-indigo-600">
          <div>
            <h4 className="tier-title text-xl font-bold text-indigo-700">Pro</h4>
            <p className="tier-cost text-3xl font-black text-indigo-900 mt-2">$149<span className="text-xs">/monthly</span></p>
          </div>
          <div className="tier-benefits text-sm text-slate-600">
            <p>• 15 users</p>
            <p>• Advanced AI automation</p>
            <p>• Premium Support</p>
            <p>• Webhooks</p>
          </div>
          <a href="#" className="btn-buy bg-indigo-600 text-white px-6 py-2 rounded">Buy</a>
        </article>
      </section>
    </main>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Dev toolbar (not part of the target site, just for our hackathon demo) */}
      <div className="bg-navy-900 text-white p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="text-sm font-bold">Hackathon Demo Control Panel</div>
        <button 
          onClick={() => setIsRedesigned(!isRedesigned)}
          className={`px-4 py-2 rounded font-bold text-sm ${isRedesigned ? 'bg-red-500 hover:bg-red-600' : 'bg-electric-blue hover:bg-blue-600'}`}
        >
          {isRedesigned ? 'Revert to V1' : 'Simulate Competitor Redesign (Break Scraper)'}
        </button>
      </div>

      {isRedesigned ? <RedesignedLayout /> : <OriginalLayout />}
    </div>
  );
}
