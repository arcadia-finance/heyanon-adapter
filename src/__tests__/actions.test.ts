import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createMockOptions, MOCK_ACCOUNT, MOCK_TOKEN, MOCK_SPENDER } from './helpers';
import { POOLS, TOKENS } from '../constants';

vi.mock('../helpers/api', () => ({
    apiGet: vi.fn(),
    apiPost: vi.fn(),
}));

import { createAccount } from '../functions/createAccount';
import { deposit } from '../functions/deposit';
import { withdraw } from '../functions/withdraw';
import { borrow } from '../functions/borrow';
import { repay } from '../functions/repay';
import { approve } from '../functions/approve';
import { setAssetManagers } from '../functions/setAssetManagers';

beforeEach(() => {
    vi.clearAllMocks();
});

describe('createAccount', () => {
    it('builds a createAccount transaction', async () => {
        const options = createMockOptions();
        const result = await createAccount({ chainName: 'base', creditor: '0x0000000000000000000000000000000000000000' }, options);

        expect(result.success).toBe(true);
        expect(result.data).toContain('created successfully');
        expect(options.evm.sendTransactions).toHaveBeenCalledTimes(1);

        const call = vi.mocked(options.evm.sendTransactions).mock.calls[0][0];
        expect(call.transactions.length).toBe(1);
        expect(call.chainId).toBe(8453);
    });

    it('rejects unsupported chain', async () => {
        const result = await createAccount({ chainName: 'solana', creditor: '0x0000000000000000000000000000000000000000' }, createMockOptions());
        expect(result.success).toBe(false);
    });
});

describe('deposit', () => {
    it('builds deposit with approval', async () => {
        const options = createMockOptions({
            readContractResults: new Map<string, unknown>([
                ['decimals', 6],
                ['allowance', 0n],
            ]),
        });

        const result = await deposit(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                tokenAddress: TOKENS.USDC.address,
                amount: '100',
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Deposited');
        expect(options.evm.sendTransactions).toHaveBeenCalledTimes(1);
    });

    it('rejects zero amount', async () => {
        const options = createMockOptions({ readContractResults: new Map<string, unknown>([['decimals', 6]]) });
        const result = await deposit(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                tokenAddress: MOCK_TOKEN,
                amount: '0',
            },
            options,
        );
        expect(result.success).toBe(false);
        expect(result.data).toContain('greater than 0');
    });
});

describe('withdraw', () => {
    it('builds withdraw transaction', async () => {
        const options = createMockOptions({ readContractResults: new Map<string, unknown>([['decimals', 18]]) });
        const result = await withdraw(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                tokenAddress: TOKENS.WETH.address,
                amount: '1.5',
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Withdrew');
        expect(options.evm.sendTransactions).toHaveBeenCalledTimes(1);
    });
});

describe('borrow', () => {
    it('builds borrow transaction', async () => {
        const options = createMockOptions({ readContractResults: new Map<string, unknown>([['decimals', 6]]) });
        const result = await borrow(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                poolAddress: POOLS.LP_USDC.address,
                amount: '1000',
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Borrowed');

        const call = vi.mocked(options.evm.sendTransactions).mock.calls[0][0];
        expect(call.transactions.length).toBe(1);
    });
});

describe('repay', () => {
    it('builds repay with approval', async () => {
        const options = createMockOptions({
            readContractResults: new Map<string, unknown>([
                ['decimals', 6],
                ['allowance', 0n],
            ]),
        });

        const result = await repay(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                poolAddress: POOLS.LP_USDC.address,
                amount: '500',
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Repaid');
    });
});

describe('approve', () => {
    it('builds approve transaction with amount', async () => {
        const options = createMockOptions({ readContractResults: new Map<string, unknown>([['decimals', 6]]) });
        const result = await approve(
            {
                chainName: 'base',
                tokenAddress: TOKENS.USDC.address,
                spender: MOCK_SPENDER,
                amount: '1000',
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Approved');
    });

    it('builds approve with max amount', async () => {
        const options = createMockOptions();
        const result = await approve(
            {
                chainName: 'base',
                tokenAddress: TOKENS.USDC.address,
                spender: MOCK_SPENDER,
                amount: 'max',
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Approved');
    });
});

describe('setAssetManagers', () => {
    it('builds setAssetManagers transaction', async () => {
        const options = createMockOptions();
        const result = await setAssetManagers(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                assetManagers: [MOCK_SPENDER],
                statuses: [true],
                datas: ['0x'],
            },
            options,
        );

        expect(result.success).toBe(true);
        expect(result.data).toContain('Set 1 asset manager');
        expect(options.evm.sendTransactions).toHaveBeenCalledTimes(1);
    });

    it('rejects mismatched array lengths', async () => {
        const result = await setAssetManagers(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                assetManagers: [MOCK_SPENDER, MOCK_TOKEN],
                statuses: [true],
                datas: ['0x'],
            },
            createMockOptions(),
        );

        expect(result.success).toBe(false);
        expect(result.data).toContain('Array lengths must match');
    });

    it('rejects empty arrays', async () => {
        const result = await setAssetManagers(
            {
                chainName: 'base',
                accountAddress: MOCK_ACCOUNT,
                assetManagers: [],
                statuses: [],
                datas: [],
            },
            createMockOptions(),
        );

        expect(result.success).toBe(false);
        expect(result.data).toContain('At least one');
    });
});
