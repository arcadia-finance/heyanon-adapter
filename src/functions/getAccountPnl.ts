import { FunctionOptions, FunctionReturn, toResult } from '@heyanon/sdk';
import { resolveChain } from '../helpers/chains';
import { apiGet } from '../helpers/api';

interface Props {
    chainName: string;
    accountAddress: string;
}

interface PnlData {
    total_pnl: string;
    cost_basis: string;
    current_value: string;
}

interface YieldData {
    total_yield: string;
    yield_breakdown: Array<{ source: string; amount: string }>;
}

export async function getAccountPnl({ chainName, accountAddress }: Props, _options: FunctionOptions): Promise<FunctionReturn> {
    const chainId = resolveChain(chainName);
    if (!chainId) {
        return toResult(`Unsupported chain: ${chainName}`, true);
    }

    if (!accountAddress) return toResult('accountAddress is required', true);

    const params = { chain_id: chainId, account_address: accountAddress };

    const [pnl, yieldData] = await Promise.all([apiGet<PnlData>('/accounts/pnl_cost_basis', params), apiGet<YieldData>('/accounts/yield_earned', params)]);

    const lines: string[] = [`Account: ${accountAddress}`];

    if (pnl) {
        lines.push(`Cost Basis: $${pnl.cost_basis}`);
        lines.push(`Current Value: $${pnl.current_value}`);
        lines.push(`Total PnL: $${pnl.total_pnl}`);
    }

    if (yieldData) {
        lines.push(`Total Yield Earned: $${yieldData.total_yield}`);
        if (yieldData.yield_breakdown && yieldData.yield_breakdown.length > 0) {
            lines.push('Yield Breakdown:');
            for (const y of yieldData.yield_breakdown) {
                lines.push(`  - ${y.source}: $${y.amount}`);
            }
        }
    }

    return toResult(lines.join('\n'));
}
