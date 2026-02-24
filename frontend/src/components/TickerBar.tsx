import React from 'react';
import { useTokenPrices } from '../hooks/useTokenPrices';

export function TickerBar() {
  const { prices, lastUpdate } = useTokenPrices();

  const formatPrice = (price: number) => {
    if (price < 0.01) return price.toFixed(6);
    if (price < 1) return price.toFixed(4);
    if (price < 100) return price.toFixed(2);
    return price.toLocaleString(undefined, { maximumFractionDigits: 2 });
  };

  return (
    <div className="w-full bg-transparent border-b border-border/30 backdrop-blur-sm py-3">
      <div className="container mx-auto px-4">
        {/* Indicador de atualização */}
        <div className="text-xs text-gray-400 mb-1 flex items-center justify-end">
          <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
          Live prices · updated {lastUpdate.toLocaleTimeString()}
        </div>

        {/* Cards de preços */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {prices.map((token) => (
            <div
              key={token.symbol}
              className={`
                relative overflow-hidden rounded-xl border border-border/50 
                bg-gradient-to-br from-surface/80 to-surface/40 backdrop-blur-sm
                hover:from-surface hover:to-surface/80 transition-all duration-300
                group cursor-pointer
                ${token.symbol === 'ANKR' ? 'ring-2 ring-primary ring-opacity-50' : ''}
              `}
            >
              {token.symbol === 'ANKR' && (
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent animate-pulse"></div>
              )}

              <div className="relative p-3">
                <div className="flex items-center justify-between mb-1">
                  <span 
                    className="text-xl font-black tracking-tight"
                    style={{ color: token.color }}
                  >
                    {token.symbol}
                  </span>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider">
                    {token.name}
                  </span>
                </div>

                <div className="text-2xl font-bold text-white mb-1">
                  ${formatPrice(token.price)}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">24h</span>
                  <span
                    className={`
                      text-sm font-semibold px-2 py-0.5 rounded-full
                      ${token.change24h >= 0 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-red-500/20 text-red-400'
                      }
                    `}
                  >
                    {token.change24h >= 0 ? '+' : ''}{token.change24h.toFixed(2)}%
                  </span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-1">
                  <div 
                    className="h-full rounded-full"
                    style={{ 
                      width: '100%',
                      background: `linear-gradient(90deg, ${token.color}40, ${token.color})`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-2 text-xs text-gray-500">
          Dados em tempo real · ANKR em destaque como principal ativo da Neura Testnet
        </div>
      </div>
    </div>
  );
}