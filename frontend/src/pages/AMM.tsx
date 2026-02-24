import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../hooks/useWeb3';
import { useContract } from '../hooks/useContract';
import { TOKENS } from '../config/contracts';
import { useBalances } from '../hooks/useBalances';

export function AMM() {
  const { account, provider } = useWeb3();
  const { getMiniAMM, checkAllowance, approveToken, getSigner } = useContract();
  const { balances, refresh: refreshBalances } = useBalances();
  const [tokenIn, setTokenIn] = useState(TOKENS[0]);
  const [tokenOut, setTokenOut] = useState(TOKENS[1]);
  const [amountIn, setAmountIn] = useState('');
  const [amountOut, setAmountOut] = useState('');
  const [loading, setLoading] = useState(false);
  const [slippage, setSlippage] = useState(0.5); // 0.5%

  // Buscar taxa de câmbio real
  const fetchAmountOut = useCallback(async () => {
    if (!amountIn || !provider || !account) return;
    const miniAMM = getMiniAMM();
    if (!miniAMM) return;
    try {
      const [out, fee] = await miniAMM.getAmountOut(
        tokenIn.address,
        tokenOut.address,
        ethers.parseUnits(amountIn, tokenIn.decimals)
      );
      setAmountOut(ethers.formatUnits(out, tokenOut.decimals));
    } catch (error) {
      console.error('Error fetching amount out:', error);
      setAmountOut('');
    }
  }, [amountIn, tokenIn, tokenOut, provider, account, getMiniAMM]);

  useEffect(() => {
    fetchAmountOut();
  }, [fetchAmountOut]);

  const handleSwap = async () => {
    if (!account || !provider) return;
    setLoading(true);
    try {
      const signer = await getSigner();
      const miniAMM = getMiniAMM(true);
      if (!miniAMM) throw new Error('MiniAMM not available');

      const amountInWei = ethers.parseUnits(amountIn, tokenIn.decimals);
      const amountOutMin = ethers.parseUnits(
        (Number(amountOut) * (1 - slippage / 100)).toFixed(tokenOut.decimals),
        tokenOut.decimals
      );

      // Verificar allowance
      const allowance = await checkAllowance(tokenIn.address, CONTRACTS.MiniAMM, account);
      if (allowance < amountInWei) {
        // Aprovar
        await approveToken(tokenIn.address, CONTRACTS.MiniAMM, amountInWei);
      }

      const tx = await miniAMM.swap(tokenIn.address, tokenOut.address, amountInWei);
      await tx.wait();
      alert('Swap successful!');
      refreshBalances();
    } catch (error: any) {
      console.error(error);
      alert(`Swap failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="card">
        <h2 className="text-2xl font-bold mb-6">Swap</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">From</label>
            <div className="flex items-center space-x-2">
              <select
                value={tokenIn.address}
                onChange={(e) => setTokenIn(TOKENS.find(t => t.address === e.target.value)!)}
                className="flex-1 bg-darker border border-border rounded-lg p-3"
              >
                {TOKENS.map(t => (
                  <option key={t.address} value={t.address}>{t.symbol}</option>
                ))}
              </select>
              <span className="text-sm text-gray-400">
                Bal: {balances[tokenIn.symbol] || '0'}
              </span>
            </div>
            <input
              type="number"
              value={amountIn}
              onChange={(e) => setAmountIn(e.target.value)}
              placeholder="0.0"
              className="w-full bg-darker border border-border rounded-lg p-3 mt-2"
            />
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => {
                setTokenIn(tokenOut);
                setTokenOut(tokenIn);
              }}
              className="p-2 rounded-full bg-surface hover:bg-border"
            >
              ↓↑
            </button>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">To</label>
            <div className="flex items-center space-x-2">
              <select
                value={tokenOut.address}
                onChange={(e) => setTokenOut(TOKENS.find(t => t.address === e.target.value)!)}
                className="flex-1 bg-darker border border-border rounded-lg p-3"
              >
                {TOKENS.map(t => (
                  <option key={t.address} value={t.address}>{t.symbol}</option>
                ))}
              </select>
              <span className="text-sm text-gray-400">
                Bal: {balances[tokenOut.symbol] || '0'}
              </span>
            </div>
            <input
              type="number"
              value={amountOut}
              readOnly
              placeholder="0.0"
              className="w-full bg-darker border border-border rounded-lg p-3 mt-2 opacity-70"
            />
          </div>

          <div className="flex justify-between text-sm">
            <span>Slippage tolerance:</span>
            <input
              type="number"
              value={slippage}
              onChange={(e) => setSlippage(Number(e.target.value))}
              className="w-20 bg-surface border border-border rounded px-2 py-1 text-right"
              step="0.1"
              min="0.1"
              max="5"
            />%
          </div>

          <button
            onClick={handleSwap}
            disabled={!account || loading || !amountIn}
            className="w-full btn-primary disabled:opacity-50"
          >
            {loading ? 'Swapping...' : 'Swap'}
          </button>
        </div>
      </div>
    </div>
  );
}