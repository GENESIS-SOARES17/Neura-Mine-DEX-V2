import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../hooks/useWeb3';
import { useContract } from '../hooks/useContract';
import { TOKENS, CONTRACTS } from '../config/contracts';
import { useBalances } from '../hooks/useBalances';

export function Pool() {
  const { account, provider } = useWeb3();
  const { getMiniAMM, checkAllowance, approveToken, getSigner } = useContract();
  const { balances, refresh: refreshBalances } = useBalances();
  const [tokenA, setTokenA] = useState(TOKENS[0]);
  const [tokenB, setTokenB] = useState(TOKENS[1]);
  const [amountA, setAmountA] = useState('');
  const [amountB, setAmountB] = useState('');
  const [reserveA, setReserveA] = useState('');
  const [reserveB, setReserveB] = useState('');
  const [userLiquidity, setUserLiquidity] = useState({ liquidity: '0', depositedA: '0', depositedB: '0' });
  const [loading, setLoading] = useState(false);

  const fetchReserves = useCallback(async () => {
    if (!provider) return;
    const miniAMM = getMiniAMM();
    if (!miniAMM) return;
    try {
      const [rA, rB] = await miniAMM.getReserves(tokenA.address, tokenB.address);
      setReserveA(ethers.formatUnits(rA, tokenA.decimals));
      setReserveB(ethers.formatUnits(rB, tokenB.decimals));
    } catch (error) {
      console.error('Error fetching reserves:', error);
    }
  }, [tokenA, tokenB, provider, getMiniAMM]);

  const fetchUserLiquidity = useCallback(async () => {
    if (!account || !provider) return;
    const miniAMM = getMiniAMM();
    if (!miniAMM) return;
    try {
      const pairId = await miniAMM.getPairId(tokenA.address, tokenB.address);
      const [liquidity, depA, depB] = await miniAMM.getUserLiquidity(pairId, account);
      setUserLiquidity({
        liquidity: ethers.formatUnits(liquidity, 18), // liquidity é adimensional, mas representamos como número
        depositedA: ethers.formatUnits(depA, tokenA.decimals),
        depositedB: ethers.formatUnits(depB, tokenB.decimals),
      });
    } catch (error) {
      console.error('Error fetching user liquidity:', error);
    }
  }, [account, tokenA, tokenB, provider, getMiniAMM]);

  useEffect(() => {
    fetchReserves();
    fetchUserLiquidity();
  }, [fetchReserves, fetchUserLiquidity]);

  const handleAddLiquidity = async () => {
    if (!account || !provider) return;
    setLoading(true);
    try {
      const signer = await getSigner();
      const miniAMM = getMiniAMM(true);
      if (!miniAMM) throw new Error('MiniAMM not available');

      const amountAWei = ethers.parseUnits(amountA, tokenA.decimals);
      const amountBWei = ethers.parseUnits(amountB, tokenB.decimals);

      // Verificar e aprovar ambos os tokens
      for (const [token, amount] of [[tokenA, amountAWei], [tokenB, amountBWei]]) {
        const allowance = await checkAllowance(token.address, CONTRACTS.MiniAMM, account);
        if (allowance < amount) {
          await approveToken(token.address, CONTRACTS.MiniAMM, amount);
        }
      }

      const tx = await miniAMM.addLiquidity(tokenA.address, tokenB.address, amountAWei, amountBWei);
      await tx.wait();
      alert('Liquidity added!');
      refreshBalances();
      fetchReserves();
      fetchUserLiquidity();
    } catch (error: any) {
      console.error(error);
      alert(`Failed to add liquidity: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveLiquidity = async () => {
    if (!account || !provider || userLiquidity.liquidity === '0') return;
    setLoading(true);
    try {
      const signer = await getSigner();
      const miniAMM = getMiniAMM(true);
      if (!miniAMM) throw new Error('MiniAMM not available');

      const liquidityWei = ethers.parseUnits(userLiquidity.liquidity, 18); // liquidity token não tem decimais, mas representamos como 18 para facilitar
      const tx = await miniAMM.removeLiquidity(tokenA.address, tokenB.address, liquidityWei);
      await tx.wait();
      alert('Liquidity removed!');
      refreshBalances();
      fetchReserves();
      fetchUserLiquidity();
    } catch (error: any) {
      console.error(error);
      alert(`Failed to remove liquidity: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card mb-6">
        <h2 className="text-2xl font-bold mb-4">Pool Overview</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface p-4 rounded-lg">
            <div className="text-sm text-gray-400">Reserve {tokenA.symbol}</div>
            <div className="text-xl font-bold">{reserveA || '0'}</div>
          </div>
          <div className="bg-surface p-4 rounded-lg">
            <div className="text-sm text-gray-400">Reserve {tokenB.symbol}</div>
            <div className="text-xl font-bold">{reserveB || '0'}</div>
          </div>
        </div>
      </div>

      <div className="card mb-6">
        <h3 className="text-xl font-bold mb-4">Your Position</h3>
        {userLiquidity.liquidity === '0' ? (
          <p className="text-gray-400">No liquidity provided.</p>
        ) : (
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Liquidity tokens:</span>
              <span className="font-mono">{userLiquidity.liquidity}</span>
            </div>
            <div className="flex justify-between">
              <span>{tokenA.symbol} deposited:</span>
              <span className="font-mono">{userLiquidity.depositedA}</span>
            </div>
            <div className="flex justify-between">
              <span>{tokenB.symbol} deposited:</span>
              <span className="font-mono">{userLiquidity.depositedB}</span>
            </div>
            <button
              onClick={handleRemoveLiquidity}
              disabled={loading}
              className="w-full btn-secondary mt-4 disabled:opacity-50"
            >
              Remove All Liquidity
            </button>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="text-xl font-bold mb-4">Add Liquidity</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">{tokenA.symbol}</label>
            <div className="flex items-center space-x-2">
              <select
                value={tokenA.address}
                onChange={(e) => setTokenA(TOKENS.find(t => t.address === e.target.value)!)}
                className="flex-1 bg-darker border border-border rounded-lg p-3"
              >
                {TOKENS.map(t => (
                  <option key={t.address} value={t.address}>{t.symbol}</option>
                ))}
              </select>
              <span className="text-sm text-gray-400">
                Bal: {balances[tokenA.symbol] || '0'}
              </span>
            </div>
            <input
              type="number"
              value={amountA}
              onChange={(e) => setAmountA(e.target.value)}
              placeholder="0.0"
              className="w-full bg-darker border border-border rounded-lg p-3 mt-2"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">{tokenB.symbol}</label>
            <div className="flex items-center space-x-2">
              <select
                value={tokenB.address}
                onChange={(e) => setTokenB(TOKENS.find(t => t.address === e.target.value)!)}
                className="flex-1 bg-darker border border-border rounded-lg p-3"
              >
                {TOKENS.map(t => (
                  <option key={t.address} value={t.address}>{t.symbol}</option>
                ))}
              </select>
              <span className="text-sm text-gray-400">
                Bal: {balances[tokenB.symbol] || '0'}
              </span>
            </div>
            <input
              type="number"
              value={amountB}
              onChange={(e) => setAmountB(e.target.value)}
              placeholder="0.0"
              className="w-full bg-darker border border-border rounded-lg p-3 mt-2"
            />
          </div>

          <button
            onClick={handleAddLiquidity}
            disabled={!account || loading || !amountA || !amountB}
            className="w-full btn-primary disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Add Liquidity'}
          </button>
        </div>
      </div>
    </div>
  );
}