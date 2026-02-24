import { useState, useEffect } from 'react';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  url: string;
  imageUrl?: string;
}

// Simulação de notícias - substituir por chamada real a API
const MOCK_NEWS: NewsItem[] = [
  {
    id: '1',
    title: 'Neura Protocol lança testnet com suporte a contratos inteligentes',
    summary: 'A Neura Testnet agora suporta contratos Solidity, permitindo a implantação de DEXs como o Neura Mine.',
    source: 'Neura Blog',
    publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    url: '#',
    imageUrl: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400',
  },
  {
    id: '2',
    title: 'Neura Mine DEX atinge R$ 1 milhão em liquidez total',
    summary: 'O DEX construído na Neura Testnet ultrapassou a marca de R$ 1 milhão em liquidez, com mais de 500 usuários ativos.',
    source: 'CoinDesk',
    publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    url: '#',
    imageUrl: 'https://images.unsplash.com/photo-1642790551116-18e150f248e3?w=400',
  },
  {
    id: '3',
    title: 'ANKR integra-se à Neura como moeda nativa',
    summary: 'A ANKR agora é a moeda oficial da Neura Testnet, usada para taxas de gás e staking.',
    source: 'ANKR Announcement',
    publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    url: '#',
    imageUrl: 'https://images.unsplash.com/photo-1642790109443-9e8c1e9e9b1a?w=400',
  },
  {
    id: '4',
    title: 'Novo recurso de previsões é lançado no Neura Mine',
    summary: 'Agora os usuários podem apostar na direção dos preços dos tokens usando o Prediction Market.',
    source: 'Neura Mine',
    publishedAt: new Date().toISOString(),
    url: '#',
    imageUrl: 'https://images.unsplash.com/photo-1642790109443-9e8c1e9e9b1a?w=400',
  },
];

export function useNews() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      try {
        // Simula um atraso de rede
        await new Promise(resolve => setTimeout(resolve, 800));
        // Aqui você pode substituir por uma chamada real:
        // const response = await fetch('https://api.neuraprotocol.io/news');
        // const data = await response.json();
        setNews(MOCK_NEWS);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  return { news, loading, error };
}