import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Command, 
  Bell, 
  Home,
  ChevronRight,
  Search,
  GitBranch,
  Bug,
  Files,
  Settings,
  Play,
  Save,
  FolderOpen,
  Menu
} from 'lucide-react';

export const SimpleEnhancedIDE = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('files');
  
  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white">
      {/* Top Toolbar */}
      <div className="h-12 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link to="/">
            <button className="px-2 py-1 hover:bg-gray-700 rounded">
              <ArrowLeft className="h-4 w-4" />
            </button>
          </Link>
          <button 
            className="px-2 py-1 hover:bg-gray-700 rounded"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            <Menu className="h-4 w-4" />
          </button>
          <h1 className="text-lg font-semibold">Enhanced Pixel Workbench</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm flex items-center gap-1">
            <Command className="h-4 w-4" />
            Command Palette
            <kbd className="ml-1 px-1 py-0.5 bg-gray-700 rounded text-xs">⌘⇧P</kbd>
          </button>
          <button className="relative px-2 py-1 hover:bg-gray-700 rounded">
            <Bell className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs flex items-center justify-center">3</span>
          </button>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="h-8 bg-gray-850 border-b border-gray-700 flex items-center px-3 text-sm">
        <button className="flex items-center px-2 py-1 hover:bg-gray-700 rounded">
          <Home className="h-3 w-3 mr-1" />
          Project
        </button>
        <ChevronRight className="h-3 w-3 text-gray-500 mx-1" />
        <button className="flex items-center px-2 py-1 hover:bg-gray-700 rounded">
          <Files className="h-3 w-3 mr-1" />
          src
        </button>
        <ChevronRight className="h-3 w-3 text-gray-500 mx-1" />
        <button className="px-2 py-1 bg-gray-700 rounded font-medium">
          App.tsx
        </button>
        <div className="ml-auto text-gray-400">
          • TypeScript • 4 symbols
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex">
        {/* Sidebar */}
        {!sidebarCollapsed && (
          <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
            <div className="p-2 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium">Explorer</h2>
              </div>
            </div>

            {/* Sidebar Tabs */}
            <div className="flex border-b border-gray-700">
              {['files', 'search', 'git', 'debug', 'extensions'].map((tab) => {
                const icons = {
                  files: Files,
                  search: Search,
                  git: GitBranch,
                  debug: Bug,
                  extensions: Settings
                };
                const Icon = icons[tab as keyof typeof icons];
                
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 p-2 flex items-center justify-center ${
                      activeTab === tab ? 'bg-blue-600' : 'hover:bg-gray-700'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>

            {/* Sidebar Content */}
            <div className="flex-1 overflow-auto p-3">
              {activeTab === 'files' && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-gray-400 uppercase">Files</div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2 hover:bg-gray-700 p-1 rounded cursor-pointer">
                      <Files className="h-4 w-4 text-blue-500" />
                      <span>src</span>
                    </div>
                    <div className="ml-6 space-y-1">
                      <div className="flex items-center space-x-2 hover:bg-gray-700 p-1 rounded cursor-pointer bg-gray-700">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <span>App.tsx</span>
                      </div>
                      <div className="flex items-center space-x-2 hover:bg-gray-700 p-1 rounded cursor-pointer">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span>main.py</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 hover:bg-gray-700 p-1 rounded cursor-pointer">
                      <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                      <span>README.md</span>
                    </div>
                  </div>
                </div>
              )}
              
              {activeTab === 'search' && (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-gray-400 uppercase">Search</div>
                  <input 
                    type="text" 
                    placeholder="Search files..." 
                    className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-sm"
                  />
                  <div className="text-sm text-gray-400">0 results</div>
                </div>
              )}
              
              {activeTab === 'git' && (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-gray-400 uppercase">Source Control</div>
                  <div className="space-y-2">
                    <div className="text-sm">
                      <div className="flex items-center space-x-2 mb-2">
                        <GitBranch className="h-4 w-4" />
                        <span>main</span>
                        <span className="text-blue-400">↑2</span>
                      </div>
                      <div className="text-xs text-gray-400 mb-2">Changes (3)</div>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 text-sm">
                          <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                          <span>App.tsx</span>
                          <span className="text-xs text-gray-400">M</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span>NewFile.tsx</span>
                          <span className="text-xs text-gray-400">A</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col">
          {/* Editor Tabs */}
          <div className="h-10 bg-gray-800 border-b border-gray-700 flex items-center">
            <div className="flex">
              <div className="px-4 py-2 bg-gray-700 border-r border-gray-600 text-sm flex items-center">
                <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
                App.tsx
                <button className="ml-2 hover:bg-gray-600 rounded w-4 h-4 flex items-center justify-center">×</button>
              </div>
              <div className="px-4 py-2 hover:bg-gray-700 border-r border-gray-600 text-sm flex items-center">
                <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                main.py
              </div>
            </div>
            <div className="ml-auto px-4">
              <button className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-sm flex items-center gap-1">
                <Play className="h-3 w-3" />
                Run
              </button>
            </div>
          </div>

          {/* Editor Content */}
          <div className="flex-1 flex">
            <div className="flex-1 bg-gray-900 p-4 font-mono text-sm overflow-auto">
              <div className="text-gray-300">
                <div className="mb-4">
                  <span className="text-purple-400">import</span>{' '}
                  <span className="text-blue-400">React</span>{' '}
                  <span className="text-purple-400">from</span>{' '}
                  <span className="text-green-400">'react'</span>;
                </div>
                <div className="mb-4">
                  <span className="text-purple-400">import</span>{' '}
                  <span className="text-blue-400">{'{ BrowserRouter, Routes, Route }'}</span>{' '}
                  <span className="text-purple-400">from</span>{' '}
                  <span className="text-green-400">'react-router-dom'</span>;
                </div>
                <div className="mb-4">
                  <span className="text-purple-400">const</span>{' '}
                  <span className="text-yellow-400">App</span>{' '}
                  <span className="text-white">=</span>{' '}
                  <span className="text-blue-400">()</span>{' '}
                  <span className="text-purple-400">=&gt;</span>{' '}
                  <span className="text-white">{'{'}</span>
                </div>
                <div className="ml-4 mb-2">
                  <span className="text-purple-400">return</span>{' '}
                  <span className="text-white">(</span>
                </div>
                <div className="ml-8 mb-2">
                  <span className="text-red-400">&lt;BrowserRouter&gt;</span>
                </div>
                <div className="ml-12 mb-2">
                  <span className="text-red-400">&lt;Routes&gt;</span>
                </div>
                <div className="ml-16 mb-2">
                  <span className="text-red-400">&lt;Route</span>{' '}
                  <span className="text-blue-400">path</span>
                  <span className="text-white">=</span>
                  <span className="text-green-400">"/"</span>{' '}
                  <span className="text-blue-400">element</span>
                  <span className="text-white">=</span>
                  <span className="text-white">{'{'}</span>
                  <span className="text-red-400">&lt;HomePage /&gt;</span>
                  <span className="text-white">{'}'}</span>{' '}
                  <span className="text-red-400">/&gt;</span>
                </div>
                <div className="ml-12 mb-2">
                  <span className="text-red-400">&lt;/Routes&gt;</span>
                </div>
                <div className="ml-8 mb-2">
                  <span className="text-red-400">&lt;/BrowserRouter&gt;</span>
                </div>
                <div className="ml-4 mb-2">
                  <span className="text-white">);</span>
                </div>
                <div className="mb-4">
                  <span className="text-white">{'};'}</span>
                </div>
                <div className="mb-4">
                  <span className="text-purple-400">export default</span>{' '}
                  <span className="text-yellow-400">App</span>;
                </div>
              </div>
            </div>

            {/* Terminal Panel */}
            <div className="w-full h-48 bg-black border-t border-gray-700">
              <div className="h-8 bg-gray-800 border-b border-gray-700 flex items-center px-3">
                <span className="text-sm">Terminal</span>
              </div>
              <div className="p-3 font-mono text-sm text-green-400 h-40 overflow-auto">
                <div>$ npm run dev</div>
                <div className="text-gray-400">VITE v5.4.21 ready in 172 ms</div>
                <div className="text-blue-400">➜ Local: http://localhost:8080/</div>
                <div className="text-green-400">✓ Enhanced IDE loaded successfully!</div>
                <div className="cursor">_</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="h-6 bg-blue-600 flex items-center justify-between px-2 text-xs">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <GitBranch className="h-3 w-3" />
            <span>main</span>
            <span className="text-blue-200">↑2</span>
          </div>
          <div className="flex items-center space-x-1">
            <Files className="h-3 w-3" />
            <span>App.tsx (2.1 KB)</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div>Ln 5, Col 12</div>
          <div>Spaces: 2</div>
          <div>UTF-8</div>
          <div>TypeScript</div>
          <div>5:51 PM</div>
        </div>
      </div>
    </div>
  );
};