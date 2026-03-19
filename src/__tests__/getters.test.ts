import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createMockOptions } from './helpers';

vi.mock('../helpers/api', () => ({
    apiGet: vi.fn(),
    apiPost: vi.fn(),
}));

import { apiGet } from '../helpers/api';
import { getWalletAccounts } from '../functions/getWalletAccounts';
import { getAccountInfo } from '../functions/getAccountInfo';
import { getPoolList } from '../functions/getPoolList';
import { getStrategyList } from '../functions/getStrategyList';

const mockedApiGet = vi.mocked(apiGet);

beforeEach(() => {
    vi.clearAllMocks();
});

describe('getWalletAccounts', () => {
    it('returns accounts for a wallet', async () => {
        mockedApiGet.mockResolvedValueOnce({
            accounts: [
                { account_address: '0xaaa', creation_version: 3, numeraire: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' },
                { account_address: '0xbbb', creation_version: 4, numeraire: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' },
            ],
        });

        const result = await getWalletAccounts({ chainName: 'base' }, createMockOptions());
        expect(result.success).toBe(true);
        expect(result.data).toContain('2 Arcadia account(s)');
        expect(result.data).toContain('0xaaa');
        expect(result.data).toContain('0xbbb');
    });

    it('handles empty accounts', async () => {
        mockedApiGet.mockResolvedValueOnce({ accounts: [] });
        const result = await getWalletAccounts({ chainName: 'base' }, createMockOptions());
        expect(result.success).toBe(true);
        expect(result.data).toContain('No Arcadia accounts found');
    });

    it('rejects unsupported chain', async () => {
        const result = await getWalletAccounts({ chainName: 'solana' }, createMockOptions());
        expect(result.success).toBe(false);
        expect(result.data).toContain('Unsupported chain');
    });

    it('output is under 500 tokens', async () => {
        mockedApiGet.mockResolvedValueOnce({
            accounts: Array.from({ length: 10 }, (_, i) => ({
                account_address: `0x${i.toString().padStart(40, '0')}`,
                creation_version: 3,
                numeraire: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
            })),
        });
        const result = await getWalletAccounts({ chainName: 'base' }, createMockOptions());
        const wordCount = result.data.split(/\s+/).length;
        expect(wordCount).toBeLessThan(500);
    });
});

describe('getAccountInfo', () => {
    it('returns account details', async () => {
        mockedApiGet.mockResolvedValueOnce({
            owner: '0x1234',
            creditor: '0x803ea69c7e87D1d6C86adeB40CB636cC0E6B98E2',
            health_factor: 0.85,
            collateral_value: '10000',
            debt_value: '1500',
            assets: [{ address: '0xusdc', symbol: 'USDC', amount: '10000' }],
        });

        const result = await getAccountInfo({ chainName: 'base', accountAddress: '0xtest' }, createMockOptions());
        expect(result.success).toBe(true);
        expect(result.data).toContain('Health Factor: 85.0%');
        expect(result.data).toContain('Margin');
        expect(result.data).toContain('USDC');
    });

    it('identifies spot accounts', async () => {
        mockedApiGet.mockResolvedValueOnce({
            owner: '0x1234',
            creditor: '0x0000000000000000000000000000000000000000',
            health_factor: null,
            collateral_value: '5000',
            debt_value: '0',
            assets: [],
        });

        const result = await getAccountInfo({ chainName: 'base', accountAddress: '0xtest' }, createMockOptions());
        expect(result.success).toBe(true);
        expect(result.data).toContain('Spot');
    });

    it('rejects missing accountAddress', async () => {
        const result = await getAccountInfo({ chainName: 'base', accountAddress: '' }, createMockOptions());
        expect(result.success).toBe(false);
    });
});

describe('getPoolList', () => {
    it('returns pool data', async () => {
        mockedApiGet.mockResolvedValueOnce([
            { name: 'USDC', address: '0xpool1', apy: 0.045, utilisation: 0.72, total_realised_liquidity_usd: 5200000 },
            { name: 'WETH', address: '0xpool2', apy: 0.032, utilisation: 0.55, total_realised_liquidity_usd: 8100000 },
        ]);

        const result = await getPoolList({ chainName: 'base' }, createMockOptions());
        expect(result.success).toBe(true);
        expect(result.data).toContain('USDC Pool');
        expect(result.data).toContain('WETH Pool');
        expect(result.data).toContain('4.50%');
    });
});

describe('getStrategyList', () => {
    it('returns strategy data', async () => {
        mockedApiGet.mockResolvedValueOnce([
            {
                id: 42,
                display_name: 'sCL200-USDC-WETH',
                apy: 0.152,
                protocol: 'slipstream',
                numeraire: 'usdc',
                leverage: 3,
                is_spot: false,
            },
        ]);

        const result = await getStrategyList({ chainName: 'base' }, createMockOptions());
        expect(result.success).toBe(true);
        expect(result.data).toContain('#42');
        expect(result.data).toContain('sCL200-USDC-WETH');
        expect(result.data).toContain('15.20%');
    });
});
