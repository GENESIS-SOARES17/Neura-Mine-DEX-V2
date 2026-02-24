import { useState, useEffect } from 'react';

export interface TokenPrice {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  color: string;
}

// Simulação de dados (substituir por chamada real à API futuramente)
const MOCK_PRICES: TokenPrice[] = [
  { symbol: 'ANKR', name: 'Ankr', price: 0.02545, change24h: 0.39, color: '#8B5CF6' },
  { symbol: 'SOL', name: 'Solana', price: 142.35, change24h: 2.45, color: '#00FFB2' },
  { symbol: 'ETH', name: 'Ethereum', price: 3245.67, change24h: -1.23, color: '#627EEA' },
  { symbol: 'ARB', name: 'Arbitrum', price: 1.23, change24h: 5.67, color: '#28A0F0' },
  { symbol: 'OP', name: 'Optimism', price: 2.45, change24h: 3.21, color: '#FF5A5F' },
  { symbol: 'TRX', name: 'TRON', price: 0.29, change24h: 0.58, color: '#EF476F' },
  { symbol: 'POL', name: 'Polygon', price: 0.78, change24h: -0.45, color: '#8247E5' },
  { symbol: 'SUI', name: 'Sui', price: 1.67, change24h: 4.32, color: '#4B83F0' },
];

export function useTokenPrices() {
  const [prices, setPrices] = useState<TokenPrice[]>(MOCK_PRICES);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Simula atualização em tempo real a cada 5 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      setPrices(prev => prev.map(token => ({
        ...token,
        price: token.price * (1 + (Math.random() * 0.02 - 0.01)), // variação de ±1%
        change24h: token.change24h + (Math.random() * 0.5 - 0.25),
      })));
      setLastUpdate(new Date());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Garantir que ANKR sempre apareça primeiro
  const sortedPrices = [...prices].sort((a, b) => {
    if (a.symbol === 'ANKR') return -1;
    if (b.symbol === 'ANKR') return 1;
    return 0;
  });

  return { prices: sortedPrices, loading, lastUpdate };
}