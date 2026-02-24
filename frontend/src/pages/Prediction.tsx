import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../hooks/useWeb3';
import { useContract } from '../hooks/useContract';
import { TOKENS, CONTRACTS } from '../config/contracts';
import { useBalances } from '../hooks/useBalances';

interface Bet {
  id: number;
  token: string;
  amount: string;
  predictUp: boolean;
  startTime: number;
  endTime: number;
  status: number; // 0 Active, 1 Won, 2 Lost, 3 Cancelled
  initialPrice: string;
  finalPrice: string;
}

export function Prediction() {
  const { account, provider } = useWeb3();
  const { getPredictionMarket, checkAllowance, approveToken, getSigner } = useContract();
  const { balances, refresh: refreshBalances } = useBalances();
  const [token, setToken] = useState(TOKENS[0]);
  const [amount, setAmount] = useState('');
  const [duration, setDuration] = useState('3600'); // 1 hora
  const [predictUp, setPredictUp] = useState(true);
  const [currentPrice, setCurrentPrice] = useState('');
  const [userBets, setUserBets] = useState<Bet[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingBets, setLoadingBets] = useState(false);

  const fetchPrice = useCallback(async () => {
    if (!provider) return;
    const prediction = getPredictionMarket();
    if (!prediction) return;
    try {
      const price = await prediction.currentPrices(token.address);
      setCurrentPrice(ethers.formatUnits(price, 18)); // preços em 18 decimais
    } catch (error) {
      console.error('Error fetching price:', error);
    }
  }, [token, provider, getPredictionMarket]);

  const fetchUserBets = useCallback(async () => {
    if (!account || !provider) return;
    setLoadingBets(true);
    try {
      const prediction = getPredictionMarket();
      if (!prediction) return;
      const betIds = await prediction.getUserBets(account);
      const betsData = await Promise.all(
        betIds.map(async (id: bigint) => {
          const bet = await prediction.getBet(id);
          return {
            id: Number(id),
            token: bet.token,
            amount: ethers.formatUnits(bet.amount, 18),
            predictUp: bet.predictUp,
            startTime: Number(bet.startTime),
            endTime: Number(bet.endTime),
            status: bet.status,
            initialPrice: ethers.formatUnits(bet.initialPrice, 18),
            finalPrice: ethers.formatUnits(bet.finalPrice, 18),
          };
        })
      );
      setUserBets(betsData);
    } catch (error) {
      console.error('Error fetching user bets:', error);
    } finally {
      setLoadingBets(false);
    }
  }, [account, provider, getPredictionMarket]);

  useEffect(() => {
    fetchPrice();
    fetchUserBets();
    const interval = setInterval(fetchPrice, 10000);
    return () => clearInterval(interval);
  }, [fetchPrice, fetchUserBets]);

  const handlePlaceBet = async () => {
    if (!account || !provider) return;
    setLoading(true);
    try {
      const signer = await getSigner();
      const prediction = getPredictionMarket(true);
      if (!prediction) throw new Error('PredictionMarket not available');

      const amountWei = ethers.parseUnits(amount, token.decimals);

      // Aprovar
      const allowance = await checkAllowance(token.address, CONTRACTS.PredictionMarket, account);
      if (allowance < amountWei) {
        await approveToken(token.address, CONTRACTS.PredictionMarket, amountWei);
      }

      const tx = await prediction.placeBet(token.address, amountWei, predictUp, duration);
      await tx.wait();
      alert('Bet placed!');
      refreshBalances();
      fetchUserBets();
    } catch (error: any) {
      console.error(error);
      alert(`Failed to place bet: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleResolveBet = async (betId: number) => {
    if (!account) return;
    setLoading(true);
    try {
      const signer = await getSigner();
      const prediction = getPredictionMarket(true);
      if (!prediction) throw new Error('PredictionMarket not available');
      const tx = await prediction.resolveBet(betId);
      await tx.wait();
      alert('Bet resolved!');
      fetchUserBets();
      refreshBalances();
    } catch (error: any) {
      console.error(error);
      alert(`Failed to resolve bet: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBet = async (betId: number) => {
    if (!account) return;
    setLoading(true);
    try {
      const signer = await getSigner();
      const prediction = getPredictionMarket(true);
      if (!prediction) throw new Error('PredictionMarket not available');
      const tx = await prediction.cancelBet(betId);
      await tx.wait();
      alert('Bet cancelled!');
      fetchUserBets();
      refreshBalances();
    } catch (error: any) {
      console.error(error);
      alert(`Failed to cancel bet: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="card">
        <h2 className="text-2xl font-bold mb-6">Prediction Market</h2>
        <div className="mb-4 p-4 bg-surface rounded-lg">
          <div className="text-sm text-gray-400">Current Price ({token.symbol})</div>
          <div className="text-3xl font-bold text-primary">${currentPrice || '...'}</div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Token</label>
            <select
              value={token.address}
              onChange={(e) => setToken(TOKENS.find(t => t.address === e.target.value)!)}
              className="w-full bg-darker border border-border rounded-lg p-3"
            >
              {TOKENS.map(t => (
                <option key={t.address} value={t.address}>{t.symbol}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Amount</label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.0"
                className="flex-1 bg-darker border border-border rounded-lg p-3"
              />
              <span className="text-sm text-gray-400">
                Bal: {balances[token.symbol] || '0'}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Duration (seconds)</label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="3600"
              className="w-full bg-darker border border-border rounded-lg p-3"
            />
          </div>

          <div className="flex space-x-4">
            <button
              onClick={() => setPredictUp(true)}
              className={`flex-1 py-3 rounded-lg transition ${
                predictUp ? 'bg-green-600' : 'bg-surface hover:bg-border'
              }`}
            >
              Up 🚀
            </button>
            <button
              onClick={() => setPredictUp(false)}
              className={`flex-1 py-3 rounded-lg transition ${
                !predictUp ? 'bg-red-600' : 'bg-surface hover:bg-border'
              }`}
            >
              Down 📉
            </button>
          </div>

          <button
            onClick={handlePlaceBet}
            disabled={!account || loading || !amount}
            className="w-full btn-primary disabled:opacity-50"
          >
            {loading ? 'Placing...' : 'Place Bet'}
          </button>
        </div>
      </div>

      <div className="card">
        <h3 className="text-xl font-bold mb-4">Your Bets</h3>
        {loadingBets ? (
          <p className="text-gray-400">Loading...</p>
        ) : userBets.length === 0 ? (
          <p className="text-gray-400">No bets placed yet.</p>
        ) : (
          <div className="space-y-4">
            {userBets.map((bet) => (
              <div key={bet.id} className="bg-surface p-4 rounded-lg border border-border">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-bold text-lg">
                      {bet.token} {bet.predictUp ? '↑' : '↓'}
                    </div>
                    <div className="text-sm text-gray-400">
                      Amount: {bet.amount} · {new Date(bet.endTime * 1000).toLocaleString()}
                    </div>
                    <div className="text-sm">
                      Initial: ${bet.initialPrice} · Final: ${bet.finalPrice || 'pending'}
                    </div>
                  </div>
                  <div>
                    {bet.status === 0 && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleResolveBet(bet.id)}
                          className="text-xs bg-green-600 hover:bg-green-700 px-3 py-1 rounded"
                        >
                          Resolve
                        </button>
                        <button
                          onClick={() => handleCancelBet(bet.id)}
                          className="text-xs bg-red-600 hover:bg-red-700 px-3 py-1 rounded"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                    {bet.status === 1 && <span className="text-green-500 font-semibold">Won</span>}
                    {bet.status === 2 && <span className="text-red-500 font-semibold">Lost</span>}
                    {bet.status === 3 && <span className="text-gray-500 font-semibold">Cancelled</span>}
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