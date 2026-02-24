import { Contract, BrowserProvider, JsonRpcSigner } from 'ethers';
import { useWeb3 } from './useWeb3';
import { CONTRACTS } from '../config/contracts';

// ABIs completas (apenas as funções que usamos)
const FEE_POOL_ABI = [
  'function addAllowedToken(address token) external',
  'function depositFee(address token, uint256 amount) external',
  'function distributeReward(address winner, address token) external returns (uint256)',
  'function getPoolBalance(address token) view returns (uint256)',
];

const MINI_AMM_ABI = [
  'function swap(address tokenIn, address tokenOut, uint256 amountIn) external returns (uint256)',
  'function addLiquidity(address tokenA, address tokenB, uint256 amountA, uint256 amountB) external returns (uint256)',
  'function removeLiquidity(address tokenA, address tokenB, uint256 liquidity) external returns (uint256, uint256)',
  'function getReserves(address tokenA, address tokenB) view returns (uint256, uint256)',
  'function getAmountOut(address tokenIn, address tokenOut, uint256 amountIn) view returns (uint256, uint256)',
  'function getUserLiquidity(bytes32 pairId, address user) view returns (uint256 liquidity, uint256 depositedA, uint256 depositedB)',
  'function getPairId(address tokenA, address tokenB) view returns (bytes32)',
];

const PREDICTION_ABI = [
  'function placeBet(address token, uint256 amount, bool predictUp, uint256 duration) external returns (uint256)',
  'function resolveBet(uint256 betId) external',
  'function cancelBet(uint256 betId) external',
  'function getBet(uint256 betId) view returns (tuple(address user, address token, uint256 amount, uint256 initialPrice, uint256 finalPrice, uint256 startTime, uint256 endTime, bool predictUp, uint8 status))',
  'function currentPrices(address token) view returns (uint256)',
  'function getUserBets(address user) view returns (uint256[])',
];

const ERC20_ABI = [
  'function approve(address spender, uint256 amount) external returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
];

export function useContract() {
  const { provider, account } = useWeb3();

  const getSigner = async () => {
    if (!provider) throw new Error('No provider');
    return await provider.getSigner();
  };

  const getFeePool = (withSigner = false) => {
    if (!provider) return null;
    const contract = new Contract(CONTRACTS.FeePool, FEE_POOL_ABI, provider);
    return withSigner ? contract.connect(provider) : contract;
  };

  const getMiniAMM = (withSigner = false) => {
    if (!provider) return null;
    const contract = new Contract(CONTRACTS.MiniAMM, MINI_AMM_ABI, provider);
    return withSigner ? contract.connect(provider) : contract;
  };

  const getPredictionMarket = (withSigner = false) => {
    if (!provider) return null;
    const contract = new Contract(CONTRACTS.PredictionMarket, PREDICTION_ABI, provider);
    return withSigner ? contract.connect(provider) : contract;
  };

  const getTokenContract = (tokenAddress: string, withSigner = false) => {
    if (!provider) return null;
    const contract = new Contract(tokenAddress, ERC20_ABI, provider);
    return withSigner ? contract.connect(provider) : contract;
  };

  const approveToken = async (tokenAddress: string, spender: string, amount: bigint) => {
    if (!account) throw new Error('No account');
    const signer = await getSigner();
    const token = new Contract(tokenAddress, ERC20_ABI, signer);
    const tx = await token.approve(spender, amount);
    await tx.wait();
  };

  const checkAllowance = async (tokenAddress: string, spender: string, owner: string) => {
    if (!provider) throw new Error('No provider');
    const token = new Contract(tokenAddress, ERC20_ABI, provider);
    return await token.allowance(owner, spender);
  };

  return {
    getFeePool,
    getMiniAMM,
    getPredictionMarket,
    getTokenContract,
    approveToken,
    checkAllowance,
    getSigner,
  };
}