import { FunctionOptions, FunctionReturn, toResult } from '@heyanon/sdk';
import { resolveChain } from '../helpers/chains';
import { apiGet } from '../helpers/api';

interface Props {
    chainName: string;
}

interface Asset {
    address: string;
    symbol: string;
    decimals: number;
}

export async function getAssetList({ chainName }: Props, _options: FunctionOptions): Promise<FunctionReturn> {
    const chainId = resolveChain(chainName);
    if (!chainId) {
        return toResult(`Unsupported chain: ${chainName}`, true);
    }

    const assets = await apiGet<Asset[]>('/assets', { chain_id: chainId });

    if (!assets || assets.length === 0) {
        return toResult(`No supported assets found on ${chainName}.`);
    }

    const lines = assets.slice(0, 30).map((a) => `  ${a.symbol} (${a.address}, ${a.decimals} decimals)`);
    const suffix = assets.length > 30 ? `\n  ... and ${assets.length - 30} more` : '';

    return toResult(`Supported assets on ${chainName} (${assets.length} total):\n${lines.join('\n')}${suffix}`);
}
