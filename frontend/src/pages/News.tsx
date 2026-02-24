import React, { useEffect, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';

interface NewsItem {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  source: string;
}

// Simulação de notícias – substitua por chamada a uma API real (ex: CoinGecko, CryptoPanic, etc.)
const MOCK_NEWS: NewsItem[] = [
  {
    title: 'Neura Testnet lança nova versão com suporte a DEX',
    description: 'A Neura Testnet agora oferece suporte nativo a DEXs, permitindo maior liquidez e trocas descentralizadas.',
    url: '#',
    publishedAt: new Date().toISOString(),
    source: 'Neura Blog',
  },
  {
    title: 'ANKR atinge novo recorde de staking',
    description: 'O token ANKR alcançou mais de 1 bilhão de dólares em valor total staked, impulsionado pelo crescimento do ecossistema.',
    url: '#',
    publishedAt: new Date(Date.now() - 86400000).toISOString(),
    source: 'CoinDesk',
  },
  {
    title: 'Integração de oráculos na Neura Testnet',
    description: 'A rede agora conta com oráculos descentralizados para alimentar o mercado de predições com dados confiáveis.',
    url: '#',
    publishedAt: new Date(Date.now() - 172800000).toISOString(),
    source: 'Neura Dev',
  },
];

export function News() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchNews = async () => {
    setLoading(true);
    // Simulação – substitua por fetch real
    setTimeout(() => {
      setNews(MOCK_NEWS);
      setLoading(false);
    }, 1000);
  };

  useEffect(() => {
    fetchNews();
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">📰 Notícias do Ecossistema</h1>
        <button
          onClick={fetchNews}
          className="flex items-center space-x-2 bg-surface hover:bg-border px-4 py-2 rounded-lg transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Atualizar</span>
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400 text-center py-12">Carregando notícias...</p>
      ) : (
        <div className="space-y-4">
          {news.map((item, index) => (
            <div key={index} className="card hover:border-primary transition group">
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="block">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 text-sm text-gray-400 mb-1">
                      <span>{item.source}</span>
                      <span>•</span>
                      <span>{new Date(item.publishedAt).toLocaleDateString('pt-BR')}</span>
                    </div>
                    <h3 className="text-xl font-semibold group-hover:text-primary transition">
                      {item.title}
                    </h3>
                    <p className="text-gray-400 mt-2">{item.description}</p>
                  </div>
                  <ExternalLink className="w-5 h-5 text-gray-400 group-hover:text-primary ml-4" />
                </div>
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}