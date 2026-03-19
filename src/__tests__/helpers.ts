import { vi } from 'vitest';
import type { FunctionOptions } from '@heyanon/sdk';
import type { Address } from 'viem';

const MOCK_WALLET: Address = '0x1234567890abcdef1234567890abcdef12345678';
const MOCK_ACCOUNT: Address = '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const MOCK_TOKEN: Address = '0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
const MOCK_SPENDER: Address = '0xcccccccccccccccccccccccccccccccccccccccc';

export function createMockOptions(overrides?: { readContractResults?: Map<string, unknown> }): FunctionOptions {
    const readContractResults = overrides?.readContractResults ?? new Map();

    const mockProvider = {
        readContract: vi.fn(async ({ functionName }: { functionName: string }) => {
            if (readContractResults.has(functionName)) {
                return readContractResults.get(functionName);
            }
            if (functionName === 'decimals') return 18;
            if (functionName === 'symbol') return 'MOCK';
            if (functionName === 'latestAccountVersion') return 3n;
            if (functionName === 'allowance') return 0n;
            if (functionName === 'creditor') return '0x803ea69c7e87D1d6C86adeB40CB636cC0E6B98E2';
            if (functionName === 'numeraire') return '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
            return 0n;
        }),
        getChainId: vi.fn(async () => 8453),
    };

    return {
        evm: {
            getAddress: vi.fn(async () => MOCK_WALLET),
            getProvider: vi.fn(() => mockProvider),
            sendTransactions: vi.fn(async () => ({
                data: [{ message: 'tx confirmed', hash: '0xabc123' }],
            })),
            deployContracts: vi.fn(async () => []),
        },
        solana: {} as FunctionOptions['solana'],
        ton: {} as FunctionOptions['ton'],
        notify: vi.fn(async () => {}),
        getRecipient: vi.fn(async () => MOCK_WALLET),
        getUserTokens: vi.fn(async () => []),
        getCcxtExchange: vi.fn(),
        updateUserTokens: vi.fn(async () => ({})),
    } as unknown as FunctionOptions;
}

export { MOCK_WALLET, MOCK_ACCOUNT, MOCK_TOKEN, MOCK_SPENDER };
