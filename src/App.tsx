/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { PineConfig, ScriptPreset } from './types';
import { defaultPineConfig, generatePineScriptCode } from './pineScriptGenerator';
import { Navbar, MainTab } from './components/Navbar';
import { PineConfigPanel } from './components/PineConfigPanel';
import { PineCodeViewer } from './components/PineCodeViewer';
import { InteractiveChartSimulator } from './components/InteractiveChartSimulator';
import { PerformanceBacktestStats } from './components/PerformanceBacktestStats';
import { AlertSetupGuide } from './components/AlertSetupGuide';
import { PythonCodeExplorer } from './components/PythonCodeExplorer';
import { PythonLiveRunner } from './components/PythonLiveRunner';
import { SignalHistoryTable } from './components/SignalHistoryTable';

export default function App() {
  const [config, setConfig] = useState<PineConfig>(defaultPineConfig);
  const [activeTab, setActiveTab] = useState<MainTab>('python-code');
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

  const isPineTab = activeTab.startsWith('pine-');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      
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
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        
        {/* Python Repository Explorer */}
        {activeTab === 'python-code' && (
          <PythonCodeExplorer onSwitchToRunner={() => setActiveTab('python-runner')} />
        )}

        {/* Python Live 24/7 Bot Terminal */}
        {activeTab === 'python-runner' && (
          <PythonLiveRunner />
        )}

        {/* SQLite Signal History Database */}
        {activeTab === 'signal-history' && (
          <SignalHistoryTable />
        )}

        {/* Pine Script v5 Generator & Simulators */}
        {isPineTab && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Side: Interactive Parameter Inputs */}
            <div className="lg:col-span-4 min-h-[650px]">
              <PineConfigPanel
                config={config}
                onChange={setConfig}
              />
            </div>

            {/* Right Side: Tab Viewports */}
            <div className="lg:col-span-8 min-h-[650px] flex flex-col">
              {activeTab === 'pine-code' && (
                <PineCodeViewer
                  code={generatedPineCode}
                  onCopy={handleCopyCode}
                  onDownload={handleDownloadCode}
                  copied={copied}
                  scriptTitle={config.scriptTitle}
                />
              )}

              {activeTab === 'pine-chart' && (
                <InteractiveChartSimulator
                  config={config}
                  onConfigChange={setConfig}
                />
              )}

              {activeTab === 'pine-analytics' && (
                <PerformanceBacktestStats
                  config={config}
                />
              )}

              {activeTab === 'pine-guide' && (
                <AlertSetupGuide
                  scriptTitle={config.scriptTitle}
                  onCopyCode={handleCopyCode}
                  copied={copied}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

