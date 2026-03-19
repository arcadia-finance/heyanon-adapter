import { FunctionOptions, FunctionReturn, toResult } from '@heyanon/sdk';
import { resolveChain } from '../helpers/chains';

import { apiGet } from '../helpers/api';

interface Props {
    chainName: string;
}

interface Strategy {
    strategy_id: number;
    name: string;
    apy: number;
    tvl: string;
    dex_protocol: string;
    token0_symbol: string;
    token1_symbol: string;
}

export async function getStrategyList({ chainName }: Props, _options: FunctionOptions): Promise<FunctionReturn> {
    const chainId = resolveChain(chainName);
    if (!chainId) {
        return toResult(`Unsupported chain: ${chainName}`, true);
    }

    const strategies = await apiGet<Strategy[]>('/featured', { chain_id: chainId });

    if (!strategies || strategies.length === 0) {
        return toResult(`No featured strategies found on ${chainName}.`);
    }

    const lines = strategies.map((s) => `- #${s.strategy_id}: ${s.token0_symbol}/${s.token1_symbol} (${s.dex_protocol})\n` + `  APY: ${(s.apy * 100).toFixed(2)}% | TVL: ${s.tvl}`);

    return toResult(`Featured LP Strategies on ${chainName}:\n${lines.join('\n')}`);
}
