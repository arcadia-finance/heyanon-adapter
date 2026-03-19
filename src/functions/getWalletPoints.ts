import { FunctionOptions, FunctionReturn, toResult } from '@heyanon/sdk';
import { resolveChain } from '../helpers/chains';
import { apiGet } from '../helpers/api';

interface Props {
    chainName: string;
}

interface PointsData {
    total_points: number;
    rank: number;
    breakdown: Array<{ source: string; points: number }>;
}

export async function getWalletPoints({ chainName }: Props, { evm: { getAddress } }: FunctionOptions): Promise<FunctionReturn> {
    const chainId = resolveChain(chainName);
    if (!chainId) {
        return toResult(`Unsupported chain: ${chainName}`, true);
    }

    const wallet = await getAddress();
    const data = await apiGet<PointsData>('/points', { wallet_address: wallet });

    const lines: string[] = [`Wallet: ${wallet}`, `Total Points: ${data.total_points}`, `Rank: ${data.rank}`];

    if (data.breakdown && data.breakdown.length > 0) {
        lines.push('Breakdown:');
        for (const b of data.breakdown) {
            lines.push(`  - ${b.source}: ${b.points}`);
        }
    }

    return toResult(lines.join('\n'));
}
