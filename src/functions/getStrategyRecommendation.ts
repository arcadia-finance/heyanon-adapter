import { FunctionOptions, FunctionReturn, toResult } from '@heyanon/sdk';
import { resolveChain } from '../helpers/chains';
import { apiGet } from '../helpers/api';

interface Props {
    chainName: string;
    accountAddress: string;
}

interface Recommendation {
    strategy_id: number;
    name: string;
    apy: number;
    reasoning: string;
}

export async function getStrategyRecommendation({ chainName, accountAddress }: Props, _options: FunctionOptions): Promise<FunctionReturn> {
    const chainId = resolveChain(chainName);
    if (!chainId) {
        return toResult(`Unsupported chain: ${chainName}`, true);
    }

    if (!accountAddress) return toResult('accountAddress is required', true);

    const data = await apiGet<Recommendation>('/recommendation', {
        chain_id: chainId,
        account: accountAddress,
    });

    return toResult(
        `Recommended Strategy for ${accountAddress}:\n` +
            `Strategy #${data.strategy_id}: ${data.name}\n` +
            `APY: ${(data.apy * 100).toFixed(2)}%\n` +
            `Reasoning: ${data.reasoning}`,
    );
}
