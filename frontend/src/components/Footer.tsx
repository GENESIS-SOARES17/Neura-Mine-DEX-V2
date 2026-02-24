import React from 'react';
import { Mail, Twitter, MessageCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/50 mt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-gray-400 text-sm">
            Built on Neura Testnet · {new Date().getFullYear()}
          </div>

          {/* DNA do criador */}
          <div className="flex items-center space-x-6 bg-primary/10 px-6 py-2 rounded-full border border-primary/30">
            <span className="text-gray-300 text-sm hidden md:inline">Criado por:</span>
            
            <a 
              href="mailto:EDGARDSILVASOARES@GMAIL.COM" 
              className="flex items-center space-x-2 text-gray-300 hover:text-primary transition group"
              title="Email"
            >
              <Mail className="w-4 h-4 group-hover:scale-110 transition" />
              <span className="text-sm hidden sm:inline">EDGARD SILVA</span>
            </a>

            <a 
              href="https://twitter.com/EDSOSI" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center space-x-2 text-gray-300 hover:text-primary transition group"
              title="Twitter/X"
            >
              <Twitter className="w-4 h-4 group-hover:scale-110 transition" />
              <span className="text-sm hidden sm:inline">@EDSOSI</span>
            </a>

            <div className="flex items-center space-x-2 text-gray-300 group" title="Discord">
              <MessageCircle className="w-4 h-4 group-hover:scale-110 transition" />
              <span className="text-sm hidden sm:inline">1genesis17</span>
            </div>
          </div>

          <div className="text-xs text-gray-500">
            <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
            v1.0.0 · Mainnet Ready
          </div>
        </div>
      </div>
    </footer>
  );
}