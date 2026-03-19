import { FunctionOptions, FunctionReturn, toResult } from '@heyanon/sdk';
import { resolveChain } from '../helpers/chains';

import { apiGet } from '../helpers/api';

interface Props {
    chainName: string;
}

interface Pool {
    pool_address: string;
    asset_symbol: string;
    supply_apy: number;
    utilization: number;
    tvl: string;
}

export async function getPoolList({ chainName }: Props, _options: FunctionOptions): Promise<FunctionReturn> {
    const chainId = resolveChain(chainName);
    if (!chainId) {
        return toResult(`Unsupported chain: ${chainName}`, true);
    }

    const pools = await apiGet<Pool[]>('/pools', { chain_id: chainId });

    if (!pools || pools.length === 0) {
        return toResult(`No lending pools found on ${chainName}.`);
    }

    const lines = pools.map(
        (p) => `- ${p.asset_symbol} Pool (${p.pool_address})\n` + `  APY: ${(p.supply_apy * 100).toFixed(2)}% | Util: ${(p.utilization * 100).toFixed(1)}% | TVL: ${p.tvl}`,
    );

    return toResult(`Arcadia Lending Pools on ${chainName}:\n${lines.join('\n')}`);
}
