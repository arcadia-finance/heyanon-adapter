import { FunctionOptions, FunctionReturn, toResult } from '@heyanon/sdk';
import { resolveChain } from '../helpers/chains';
import { apiGet } from '../helpers/api';

interface Props {
    chainName: string;
    strategyId: number;
}

interface StrategyInfo {
    strategy_id: number;
    name: string;
    apy: number;
    tvl: string;
    dex_protocol: string;
    token0_symbol: string;
    token1_symbol: string;
    pool_address: string;
    fee_tier: number;
    tick_lower: number;
    tick_upper: number;
}

export async function getStrategyInfo({ chainName, strategyId }: Props, _options: FunctionOptions): Promise<FunctionReturn> {
    const chainId = resolveChain(chainName);
    if (!chainId) {
        return toResult(`Unsupported chain: ${chainName}`, true);
    }

    const data = await apiGet<StrategyInfo>(`/strategies/${strategyId}/info`, { chain_id: chainId });

    return toResult(
        `Strategy #${data.strategy_id}: ${data.name}\n` +
            `Pair: ${data.token0_symbol}/${data.token1_symbol}\n` +
            `DEX: ${data.dex_protocol}\n` +
            `APY: ${(data.apy * 100).toFixed(2)}%\n` +
            `TVL: ${data.tvl}\n` +
            `Pool: ${data.pool_address}\n` +
            `Fee Tier: ${data.fee_tier}\n` +
            `Range: [${data.tick_lower}, ${data.tick_upper}]`,
    );
}
