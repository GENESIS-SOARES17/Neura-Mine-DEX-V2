import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../hooks/useWeb3';
import { NEURA_TESTNET } from '../config/networks';
import { ThemeSelector } from './ThemeSelector';
import { useBalances } from '../hooks/useBalances';
import { ChevronDown, Wallet, Newspaper } from 'lucide-react';

export function Navbar() {
  const { account, chainId, connect, switchNetwork } = useWeb3();
  const { balances } = useBalances();
  const [showBalances, setShowBalances] = useState(false);
  const isCorrectNetwork = chainId === NEURA_TESTNET.chainId;

  return (
    <nav className="border-b border-border bg-surface/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <img src="/logo.png" alt="Neura Mine" className="h-10 w-10" /> {/* Aumentei o logo */}
          <span className="text-3xl font-bold text-primary">Neura Mine DEX</span> {/* Título maior */}
        </Link>

        <div className="flex items-center space-x-8"> {/* Aumentei o espaçamento */}
          <Link to="/amm" className="text-2xl hover:text-primary transition font-medium">Swap</Link> {/* Texto 2xl (antes era text-base) */}
          <Link to="/pool" className="text-2xl hover:text-primary transition font-medium">Liquidity</Link>
          <Link to="/prediction" className="text-2xl hover:text-primary transition font-medium">Prediction</Link>
          <Link to="/wallet" className="text-2xl hover:text-primary transition font-medium flex items-center space-x-1">
            <Wallet className="w-6 h-6" /> {/* Ícone maior */}
            <span>Wallet</span>
          </Link>
          <Link to="/news" className="text-2xl hover:text-primary transition font-medium flex items-center space-x-1">
            <Newspaper className="w-6 h-6" />
            <span>News</span>
          </Link>

          <ThemeSelector />

          <div className="ml-4 relative">
            {!account ? (
              <button onClick={connect} className="btn-primary text-xl px-6 py-3"> {/* Botão maior */}
                Connect Wallet
              </button>
            ) : !isCorrectNetwork ? (
              <button onClick={switchNetwork} className="btn-secondary text-xl px-6 py-3">
                Switch to Neura
              </button>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowBalances(!showBalances)}
                  className="flex items-center space-x-1 bg-surface px-4 py-2 rounded-lg hover:bg-border transition"
                >
                  <span className="text-xl">
                    {account.slice(0, 6)}...{account.slice(-4)}
                  </span>
                  <ChevronDown className="w-5 h-5" />
                </button>
                {showBalances && (
                  <div className="absolute right-0 top-14 w-72 bg-surface border border-border rounded-lg shadow-lg p-4 z-50"> {/* Aumentei largura e top */}
                    <h4 className="text-lg font-semibold mb-2">Balances</h4>
                    <div className="space-y-1 text-base max-h-60 overflow-y-auto">
                      {Object.entries(balances).map(([symbol, bal]) => (
                        <div key={symbol} className="flex justify-between">
                          <span>{symbol}:</span>
                          <span className="font-mono">{Number(bal).toFixed(4)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}