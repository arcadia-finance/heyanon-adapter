import { FunctionOptions, FunctionReturn, toResult } from '@heyanon/sdk';
import { resolveChain } from '../helpers/chains';
import { apiGet } from '../helpers/api';

interface Props {
    chainName: string;
    poolAddress: string;
}

interface PoolData {
    pool_address: string;
    asset_symbol: string;
    supply_apy: number;
    borrow_apy: number;
    utilization: number;
    tvl: string;
    total_supplied: string;
    total_borrowed: string;
}

export async function getPoolInfo({ chainName, poolAddress }: Props, _options: FunctionOptions): Promise<FunctionReturn> {
    const chainId = resolveChain(chainName);
    if (!chainId) {
        return toResult(`Unsupported chain: ${chainName}`, true);
    }

    if (!poolAddress) return toResult('poolAddress is required', true);

    const data = await apiGet<PoolData>('/pools_data', {
        chain_id: chainId,
        pool_address: poolAddress,
    });

    return toResult(
        `Pool: ${data.asset_symbol} (${data.pool_address})\n` +
            `Supply APY: ${(data.supply_apy * 100).toFixed(2)}%\n` +
            `Borrow APY: ${(data.borrow_apy * 100).toFixed(2)}%\n` +
            `Utilization: ${(data.utilization * 100).toFixed(1)}%\n` +
            `TVL: ${data.tvl}\n` +
            `Total Supplied: ${data.total_supplied}\n` +
            `Total Borrowed: ${data.total_borrowed}`,
    );
}
