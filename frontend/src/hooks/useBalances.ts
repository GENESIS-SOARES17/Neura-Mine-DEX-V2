import { useState, useEffect, useCallback } from 'react';
import { ethers, Contract } from 'ethers';
import { useWeb3 } from './useWeb3';
import { TOKENS } from '../config/contracts';

const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
];

export function useBalances() {
  const { account, provider } = useWeb3();
  const [balances, setBalances] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const fetchBalances = useCallback(async () => {
    if (!account || !provider) {
      setBalances({});
      return;
    }
    setLoading(true);
    try {
      const newBalances: Record<string, string> = {};

      // Buscar saldo nativo (ANKR)
      const nativeBalance = await provider.getBalance(account);
      newBalances['ANKR'] = ethers.formatEther(nativeBalance);

      // Buscar saldos de tokens ERC20
      for (const token of TOKENS) {
        try {
          const contract = new Contract(token.address, ERC20_ABI, provider);
          const balance = await contract.balanceOf(account);
          const decimals = token.decimals || 18;
          newBalances[token.symbol] = ethers.formatUnits(balance, decimals);
        } catch (err) {
          console.warn(`Erro ao buscar saldo de ${token.symbol}:`, err);
          newBalances[token.symbol] = '0';
        }
      }

      setBalances(newBalances);
    } catch (error) {
      console.error('Error fetching balances:', error);
    } finally {
      setLoading(false);
    }
  }, [account, provider]);

  useEffect(() => {
    fetchBalances();
    const interval = setInterval(fetchBalances, 10000); // atualiza a cada 10s
    return () => clearInterval(interval);
  }, [fetchBalances]);

  return { balances, loading, refresh: fetchBalances };
}