import React from 'react';
import { useWeb3 } from '../hooks/useWeb3';
import { useBalances } from '../hooks/useBalances';
import { useNFTs } from '../hooks/useNFTs';
import { Wallet as WalletIcon, RefreshCw } from 'lucide-react';

export function Wallet() {
  const { account, connect } = useWeb3();
  const { balances, loading: balancesLoading, refresh: refreshBalances } = useBalances();
  const { nfts, loading: nftsLoading, error: nftsError, refresh: refreshNFTs } = useNFTs();

  if (!account) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <div className="card p-8">
          <WalletIcon className="w-16 h-16 mx-auto text-primary mb-4" />
          <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
          <p className="text-gray-400 mb-6">
            Connect your wallet to view balances and NFTs
          </p>
          <button onClick={connect} className="btn-primary px-8 py-3 text-lg">
            Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Your Wallet</h2>
            <p className="text-sm text-gray-400 font-mono mt-1">{account}</p>
          </div>
          <button
            onClick={() => {
              refreshBalances();
              refreshNFTs();
            }}
            className="flex items-center space-x-2 bg-surface hover:bg-border px-4 py-2 rounded-lg transition"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="card">
        <h3 className="text-xl font-semibold mb-4">Balances</h3>
        {balancesLoading ? (
          <p className="text-gray-400">Loading balances...</p>
        ) : Object.keys(balances).length === 0 ? (
          <p className="text-gray-400">No balances found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(balances).map(([symbol, balance]) => (
              <div key={symbol} className="bg-surface p-4 rounded-lg flex justify-between items-center">
                <span className="font-medium">{symbol}:</span>
                <span className="font-mono text-lg">{Number(balance).toFixed(4)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="text-xl font-semibold mb-4">NFTs</h3>
        {nftsLoading ? (
          <p className="text-gray-400">Loading NFTs...</p>
        ) : nftsError ? (
          <p className="text-red-400">Error loading NFTs: {nftsError}</p>
        ) : nfts.length === 0 ? (
          <p className="text-gray-400">No NFTs found in this wallet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {nfts.map((nft, index) => (
              <div key={index} className="bg-surface rounded-lg overflow-hidden border border-border">
                <img src={nft.image} alt={nft.name} className="w-full h-40 object-cover" />
                <div className="p-3">
                  <div className="font-semibold">{nft.name}</div>
                  <div className="text-xs text-gray-400">{nft.collectionName}</div>
                  <div className="text-xs font-mono text-gray-500 mt-1 truncate">
                    {nft.contractAddress} #{nft.tokenId}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}