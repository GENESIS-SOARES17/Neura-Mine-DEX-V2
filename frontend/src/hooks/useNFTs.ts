import { useState, useEffect, useCallback } from 'react';
import { useWeb3 } from './useWeb3';

export interface NFT {
  contractAddress: string;
  tokenId: string;
  name: string;
  image: string;
  collectionName: string;
}

// Função simulada – substitua por chamada real a uma API (ex: Moralis, Alchemy)
const fetchNFTsForWallet = async (walletAddress: string): Promise<NFT[]> => {
  // Simulação: retorna alguns NFTs fictícios
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          contractAddress: '0x123...',
          tokenId: '1',
          name: 'Neura Punk #1',
          image: 'https://via.placeholder.com/150',
          collectionName: 'Neura Punks',
        },
        {
          contractAddress: '0x456...',
          tokenId: '42',
          name: 'Gold Badge',
          image: 'https://via.placeholder.com/150',
          collectionName: 'Neura Achievements',
        },
      ]);
    }, 1000);
  });
};

export function useNFTs() {
  const { account } = useWeb3();
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNFTs = useCallback(async () => {
    if (!account) {
      setNfts([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // Aqui você chamaria a API real
      const data = await fetchNFTsForWallet(account);
      setNfts(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [account]);

  useEffect(() => {
    fetchNFTs();
  }, [fetchNFTs]);

  return { nfts, loading, error, refresh: fetchNFTs };
}