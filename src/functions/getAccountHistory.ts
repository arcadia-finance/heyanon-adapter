import { FunctionOptions, FunctionReturn, toResult } from '@heyanon/sdk';
import { resolveChain } from '../helpers/chains';
import { apiGet } from '../helpers/api';

interface Props {
    chainName: string;
    accountAddress: string;
    days?: number;
}

interface HistoricValue {
    timestamp: number;
    value: string;
}

export async function getAccountHistory({ chainName, accountAddress, days }: Props, _options: FunctionOptions): Promise<FunctionReturn> {
    const chainId = resolveChain(chainName);
    if (!chainId) {
        return toResult(`Unsupported chain: ${chainName}`, true);
    }

    if (!accountAddress) return toResult('accountAddress is required', true);

    const numDays = days ?? 14;
    const end = Math.floor(Date.now() / 1000);
    const start = end - numDays * 86400;

    const data = await apiGet<HistoricValue[]>('/accounts/historic_account_values', {
        chain_id: chainId,
        account_address: accountAddress,
        start,
        end,
    });

    if (!data || data.length === 0) {
        return toResult(`No history found for account ${accountAddress} over the last ${numDays} days.`);
    }

    const lines = data.slice(-10).map((d) => {
        const date = new Date(d.timestamp * 1000).toISOString().slice(0, 10);
        return `  ${date}: $${d.value}`;
    });

    return toResult(`Account ${accountAddress} value history (last ${numDays} days, showing up to 10 points):\n${lines.join('\n')}`);
}
