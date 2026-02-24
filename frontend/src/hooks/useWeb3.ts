import { useEffect, useState } from 'react';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import { NEURA_TESTNET } from '../config/networks';

declare global {
  interface Window {
    ethereum?: Eip1193Provider;
  }
}

export function useWeb3() {
  const [account, setAccount] = useState<string | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);

  const connect = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask!');
      return;
    }

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const network = await provider.getNetwork();
      setAccount(accounts[0]);
      setProvider(provider);
      setChainId(Number(network.chainId));
    } catch (error) {
      console.error('Failed to connect:', error);
    }
  };

  const switchNetwork = async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: NEURA_TESTNET.chainIdHex }],
      });
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: NEURA_TESTNET.chainIdHex,
                chainName: NEURA_TESTNET.name,
                nativeCurrency: { name: 'ANKR', symbol: 'ANKR', decimals: 18 },
                rpcUrls: [NEURA_TESTNET.rpcUrl],
                blockExplorerUrls: [NEURA_TESTNET.explorerUrl],
              },
            ],
          });
        } catch (addError) {
          console.error('Failed to add network:', addError);
        }
      } else {
        console.error('Failed to switch network:', switchError);
      }
    }
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        setAccount(accounts[0] || null);
      });
      window.ethereum.on('chainChanged', (chainIdHex: string) => {
        setChainId(parseInt(chainIdHex, 16));
      });
    }
  }, []);

  return { account, provider, chainId, connect, switchNetwork };
}