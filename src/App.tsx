/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { PineConfig, ScriptPreset } from './types';
import { defaultPineConfig, generatePineScriptCode } from './pineScriptGenerator';
import { Navbar } from './components/Navbar';
import { PineConfigPanel } from './components/PineConfigPanel';
import { PineCodeViewer } from './components/PineCodeViewer';
import { InteractiveChartSimulator } from './components/InteractiveChartSimulator';
import { PerformanceBacktestStats } from './components/PerformanceBacktestStats';
import { AlertSetupGuide } from './components/AlertSetupGuide';

export default function App() {
  const [config, setConfig] = useState<PineConfig>(defaultPineConfig);
  const [activeTab, setActiveTab] = useState<'code' | 'chart' | 'analytics' | 'guide'>('code');
  const [copied, setCopied] = useState<boolean>(false);

  // Dynamically generated Pine Script v5 code based on config state
  const generatedPineCode = useMemo(() => {
    return generatePineScriptCode(config);
  }, [config]);

  // Copy code handler
  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedPineCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Download .sc file handler
  const handleDownloadCode = () => {
    const element = document.createElement('a');
    const file = new Blob([generatedPineCode], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${config.scriptTitle.replace(/\s+/g, '_')}_v5.sc`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Preset applicator
  const handleApplyPreset = (preset: ScriptPreset) => {
    setConfig((prev) => ({
      ...prev,
      ...preset.config,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        config={config}
        onApplyPreset={handleApplyPreset}
        onCopyCode={handleCopyCode}
        onDownloadCode={handleDownloadCode}
        copied={copied}
      />

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        
        {/* Left Side: Interactive Parameter Inputs (4 cols on lg) */}
        <div className="lg:col-span-4 h-[650px] lg:h-auto">
          <PineConfigPanel
            config={config}
            onChange={setConfig}
          />
        </div>

        {/* Right Side: Tab Viewports (8 cols on lg) */}
        <div className="lg:col-span-8 h-[650px] lg:h-auto flex flex-col">
          
          {activeTab === 'code' && (
            <PineCodeViewer
              code={generatedPineCode}
              onCopy={handleCopyCode}
              onDownload={handleDownloadCode}
              copied={copied}
              scriptTitle={config.scriptTitle}
            />
          )}

          {activeTab === 'chart' && (
            <InteractiveChartSimulator
              config={config}
            />
          )}

          {activeTab === 'analytics' && (
            <PerformanceBacktestStats
              config={config}
            />
          )}

          {activeTab === 'guide' && (
            <AlertSetupGuide
              scriptTitle={config.scriptTitle}
              onCopyCode={handleCopyCode}
              copied={copied}
            />
          )}
        </div>
      </main>
    </div>
  );
}
