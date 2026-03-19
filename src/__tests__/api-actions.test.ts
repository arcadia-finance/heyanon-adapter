import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createMockOptions, MOCK_ACCOUNT, MOCK_TOKEN } from './helpers';

vi.mock('../helpers/api', () => ({
    apiGet: vi.fn(),
    apiPost: vi.fn(),
}));

import { apiGet, apiPost } from '../helpers/api';
import { addLiquidity } from '../functions/addLiquidity';
import { close } from '../functions/close';
import { swap } from '../functions/swap';
import { deleverage } from '../functions/deleverage';
import { removeLiquidity } from '../functions/removeLiquidity';
import { stake } from '../functions/stake';
import { ERC8021_SUFFIX } from '../constants';

const mockedApiGet = vi.mocked(apiGet);
const mockedApiPost = vi.mocked(apiPost);

beforeEach(() => {
    vi.clearAllMocks();
});

describe('addLiquidity', () => {
    it('builds add liquidity transaction via API', async () => {
        // Mock decimals read
        const options = createMockOptions({ readContractResults: new Map<string, unknown>([['decimals', 6]]) });

        // Mock API calls
        mockedApiGet
            .mockResolvedValueOnce({
                // /accounts
                accounts: [{ account_address: MOCK_ACCOUNT, creation_version: 3, numeraire: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' }],
            })
            .mockResolvedValueOnce([
                // /strategies
                { strategy_id: 42, asset_address: '0xdddddddddddddddddddddddddddddddddddddddd', asset_decimals: 18 },
            ])
            .mockResolvedValueOnce({
                // /accounts/overview
                creditor: '0x3ec4a293Fb906DD2Cd440c20dECB250DeF141dF1',
            })
            .mockResolvedValueOnce([
                // /assets
                { address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', decimals: 6 },
            ]);

        mockedApiPost.mockResolvedValueOnce({
            calldata: '0xabcdef',
            fx_call_to: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
            chain_id: 8453,
            tenderly_sim_status: 'true',
        });

        const result = await addLiquidity(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                strategyId: 42,
                tokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
                amount: '100',
                leverage: 0,
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('LP position opened');

        // Verify sendTransactions was called
        expect(options.evm.sendTransactions).toHaveBeenCalledTimes(1);
        const call = vi.mocked(options.evm.sendTransactions).mock.calls[0][0];
        // Should have approval + main tx
        expect(call.transactions.length).toBeGreaterThanOrEqual(1);

        // Verify ERC-8021 suffix is appended
        const lastTx = call.transactions[call.transactions.length - 1];
        expect(lastTx.data).toContain(ERC8021_SUFFIX);
    });

    it('rejects failed simulation', async () => {
        const options = createMockOptions({ readContractResults: new Map<string, unknown>([['decimals', 6]]) });

        mockedApiGet
            .mockResolvedValueOnce({ accounts: [{ account_address: MOCK_ACCOUNT, creation_version: 3, numeraire: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' }] })
            .mockResolvedValueOnce([{ strategy_id: 42, asset_address: '0xdddddddddddddddddddddddddddddddddddddddd', asset_decimals: 18 }])
            .mockResolvedValueOnce({ creditor: '0x3ec4a293Fb906DD2Cd440c20dECB250DeF141dF1' })
            .mockResolvedValueOnce([{ address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', decimals: 6 }]);

        mockedApiPost.mockResolvedValueOnce({
            calldata: '0xfail',
            fx_call_to: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
            chain_id: 8453,
            tenderly_sim_status: 'false',
        });

        const result = await addLiquidity(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                strategyId: 42,
                tokenAddress: MOCK_TOKEN,
                amount: '100',
                leverage: 0,
            },
            options,
        );

        expect(result.success).toBe(false);
        expect(result.data).toContain('simulation failed');
    });

    it('rejects leverage on spot account', async () => {
        const options = createMockOptions({ readContractResults: new Map<string, unknown>([['decimals', 6]]) });

        mockedApiGet
            .mockResolvedValueOnce({ accounts: [{ account_address: MOCK_ACCOUNT, creation_version: 3, numeraire: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' }] })
            .mockResolvedValueOnce([{ strategy_id: 42, asset_address: '0xdddddddddddddddddddddddddddddddddddddddd', asset_decimals: 18 }])
            .mockResolvedValueOnce({ creditor: '0x0000000000000000000000000000000000000000' });

        const result = await addLiquidity(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                strategyId: 42,
                tokenAddress: MOCK_TOKEN,
                amount: '100',
                leverage: 2,
            },
            options,
        );

        expect(result.success).toBe(false);
        expect(result.data).toContain('Spot accounts cannot use leverage');
    });
});

describe('close', () => {
    it('builds close position transaction via API', async () => {
        const options = createMockOptions();

        mockedApiGet
            .mockResolvedValueOnce({
                // /accounts/overview
                owner: '0x1234567890abcdef1234567890abcdef12345678',
                creditor: '0x3ec4a293Fb906DD2Cd440c20dECB250DeF141dF1',
                assets: [{ address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', id: 0, amount: '10000' }],
            })
            .mockResolvedValueOnce({
                // /accounts
                accounts: [{ account_address: MOCK_ACCOUNT, creation_version: 3, numeraire: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' }],
            })
            .mockResolvedValueOnce([
                // /assets
                { address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', decimals: 6 },
            ]);

        mockedApiPost.mockResolvedValueOnce({
            calldata: '0xclose',
            fx_call_to: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
            chain_id: 8453,
            tenderly_sim_status: 'true',
        });

        const result = await close(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                receiveTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Position closed');

        const call = vi.mocked(options.evm.sendTransactions).mock.calls[0][0];
        const lastTx = call.transactions[call.transactions.length - 1];
        expect(lastTx.data).toContain(ERC8021_SUFFIX);
    });

    it('rejects account with no assets', async () => {
        const options = createMockOptions();
        mockedApiGet.mockResolvedValueOnce({ owner: '0x1234', creditor: '0x3ec4a293Fb906DD2Cd440c20dECB250DeF141dF1', assets: [] });

        const result = await close({ chainName: 'base', accountAddress: MOCK_ACCOUNT, receiveTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' }, options);

        expect(result.success).toBe(false);
        expect(result.data).toContain('no assets');
    });
});

describe('swap', () => {
    it('builds swap transaction via API', async () => {
        const options = createMockOptions({ readContractResults: new Map<string, unknown>([['decimals', 18]]) });

        mockedApiGet.mockResolvedValueOnce({
            calldata: '0xswap',
            fx_call_to: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
            tenderly_sim_status: 'true',
        });

        const result = await swap(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                tokenFrom: '0x4200000000000000000000000000000000000006',
                tokenTo: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
                amount: '1.5',
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Swapped');
    });
});

describe('deleverage', () => {
    it('builds deleverage transaction via API', async () => {
        const options = createMockOptions({
            readContractResults: new Map<string, unknown>([
                ['creditor', '0x3ec4a293Fb906DD2Cd440c20dECB250DeF141dF1'],
                ['numeraire', '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'],
                ['decimals', 18],
            ]),
        });

        mockedApiGet.mockResolvedValueOnce({
            calldata: '0xdelev',
            fx_call_to: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
            tenderly_sim_status: 'true',
        });

        const result = await deleverage(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                tokenFrom: '0x4200000000000000000000000000000000000006',
                amount: '0.5',
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Deleveraged');
    });

    it('rejects spot accounts', async () => {
        const options = createMockOptions({
            readContractResults: new Map<string, unknown>([
                ['creditor', '0x0000000000000000000000000000000000000000'],
                ['numeraire', '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'],
            ]),
        });

        const result = await deleverage({ chainName: 'base', accountAddress: MOCK_ACCOUNT, tokenFrom: '0x4200000000000000000000000000000000000006', amount: '0.5' }, options);

        expect(result.success).toBe(false);
        expect(result.data).toContain('spot account');
    });
});

describe('removeLiquidity', () => {
    it('builds remove liquidity transaction via API', async () => {
        const options = createMockOptions();

        mockedApiGet.mockResolvedValueOnce({
            calldata: '0xremove',
            fx_call_to: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
            tenderly_sim_status: 'true',
        });

        const result = await removeLiquidity(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                assetAddress: '0xdddddddddddddddddddddddddddddddddddddddd',
                assetId: 12345,
                adjustment: '500000000000000000',
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Removed liquidity');

        const call = vi.mocked(options.evm.sendTransactions).mock.calls[0][0];
        const lastTx = call.transactions[call.transactions.length - 1];
        expect(lastTx.data).toContain(ERC8021_SUFFIX);
    });
});

describe('stake', () => {
    it('builds stake transaction via API', async () => {
        const options = createMockOptions();

        mockedApiGet.mockResolvedValueOnce({
            calldata: '0xstake',
            fx_call_to: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
            tenderly_sim_status: 'true',
        });

        const result = await stake(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                action: 'stake',
                assetAddress: '0xdddddddddddddddddddddddddddddddddddddddd',
                assetId: 12345,
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Staked');
    });

    it('builds claim transaction via API', async () => {
        const options = createMockOptions();

        mockedApiGet.mockResolvedValueOnce({
            calldata: '0xclaim',
            fx_call_to: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
            tenderly_sim_status: 'true',
        });

        const result = await stake(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                action: 'claim',
                assetAddress: '0xdddddddddddddddddddddddddddddddddddddddd',
                assetId: 12345,
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Claimed rewards');
    });

    it('rejects invalid action', async () => {
        const result = await stake(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                action: 'invalid',
                assetAddress: '0xdddddddddddddddddddddddddddddddddddddddd',
                assetId: 12345,
            },
            createMockOptions(),
        );

        expect(result.success).toBe(false);
        expect(result.data).toContain('Invalid action');
    });
});
