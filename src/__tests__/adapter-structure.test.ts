import { describe, it, expect } from 'vitest';
import adapter from '../index';

describe('Adapter structure', () => {
    it('exports a valid AdapterExport', () => {
        expect(adapter.tools).toBeDefined();
        expect(adapter.functions).toBeDefined();
        expect(adapter.description).toBeTruthy();
        expect(adapter.tags.length).toBeGreaterThan(0);
        expect(adapter.chains.length).toBeGreaterThan(0);
        expect(adapter.executableFunctions.length).toBeGreaterThan(0);
    });

    it('every tool has a matching exported function', () => {
        for (const tool of adapter.tools) {
            const name = tool.function.name;
            expect(adapter.functions).toHaveProperty(name);
            expect(typeof (adapter.functions as Record<string, unknown>)[name]).toBe('function');
        }
    });

    it('every executableFunction has a matching tool', () => {
        const toolNames = new Set(adapter.tools.map((t) => t.function.name));
        for (const fn of adapter.executableFunctions) {
            expect(toolNames.has(fn)).toBe(true);
        }
    });

    it('every executableFunction has a matching exported function', () => {
        for (const fn of adapter.executableFunctions) {
            expect(adapter.functions).toHaveProperty(fn);
            expect(typeof (adapter.functions as Record<string, unknown>)[fn]).toBe('function');
        }
    });

    it('no duplicate tool names', () => {
        const names = adapter.tools.map((t) => t.function.name);
        expect(new Set(names).size).toBe(names.length);
    });

    it('all tools have type "function"', () => {
        for (const tool of adapter.tools) {
            expect(tool.type).toBe('function');
        }
    });

    it('all tool parameters are valid objects with required fields', () => {
        for (const tool of adapter.tools) {
            const fn = tool.function;
            expect(fn.name).toBeTruthy();
            expect(fn.description).toBeTruthy();
            expect(fn.parameters).toBeDefined();
            expect(fn.parameters.type).toBe('object');
            expect(fn.parameters.properties).toBeDefined();
            expect(fn.parameters.required).toBeDefined();
            expect(Array.isArray(fn.parameters.required)).toBe(true);
            expect(fn.parameters.additionalProperties).toBe(false);
        }
    });

    it('all tools include chainName as a required parameter (except parameterless tools)', () => {
        for (const tool of adapter.tools) {
            const params = tool.function.parameters;
            if (Object.keys(params.properties).length === 0) continue;
            expect(params.properties).toHaveProperty('chainName');
            expect(params.required).toContain('chainName');
        }
    });

    it('getter functions are NOT in executableFunctions', () => {
        const getters = [
            'getWalletAccounts',
            'getAccountInfo',
            'getAccountHistory',
            'getAccountPnl',
            'getWalletBalances',
            'getWalletAllowances',
            'getWalletPoints',
            'getPoolList',
            'getPoolInfo',
            'getStrategyList',
            'getStrategyInfo',
            'getStrategyRecommendation',
            'getAssetManagerIntents',
            'getAssetList',
            'getAssetPrices',
            'getPointLeaderboard',
            'getGuides',
            'getProtocolDescription',
        ];
        for (const getter of getters) {
            expect(adapter.executableFunctions).not.toContain(getter);
        }
    });

    it('encode functions are NOT in executableFunctions', () => {
        const encoders = [
            'encodeRebalancer',
            'encodeCompounder',
            'encodeCompounderStaked',
            'encodeYieldClaimer',
            'encodeYieldClaimerCowswap',
            'encodeCowSwapper',
            'encodeMerklOperator',
        ];
        for (const encoder of encoders) {
            expect(adapter.executableFunctions).not.toContain(encoder);
        }
    });

    it('has exactly 38 tools and 38 functions', () => {
        expect(adapter.tools.length).toBe(38);
        expect(Object.keys(adapter.functions).length).toBe(38);
    });

    it('description does not contain em dashes', () => {
        expect(adapter.description).not.toContain('\u2014');
        expect(adapter.description).not.toContain('\u2013');
    });
});
