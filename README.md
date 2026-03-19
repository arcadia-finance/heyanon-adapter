# Arcadia Finance - Hey Anon AUTOMATE Integration

[Hey Anon AUTOMATE](https://github.com/RealWagmi/anon-integration-guide) adapter for [Arcadia Finance](https://arcadia.finance) on Base.

Deploy and manage concentrated liquidity positions on Uniswap and Aerodrome with automated rebalancing, compounding, and yield optimization.

## Tools

**Getters** (read-only):
- `getWalletAccounts` - List Arcadia accounts owned by a wallet
- `getAccountInfo` - Account health factor, collateral, debt, positions
- `getPoolList` - Lending pools with APY, utilization, TVL
- `getStrategyList` - Featured LP strategies with APY

**Actions** (transactions):
- `createAccount` - Create margin or spot account
- `deposit` / `withdraw` - Move tokens in/out of account
- `borrow` / `repay` - Borrow from or repay to lending pools
- `approve` - Approve token spending
- `addLiquidity` - Open LP position (deposit + swap + mint, optional leverage)
- `close` - Close position (burn LP + swap + repay debt)
- `swap` - Swap tokens within account
- `deleverage` - Sell collateral to repay debt
- `removeLiquidity` - Partially decrease LP position liquidity
- `stake` - Stake, unstake, or claim rewards for LP positions
- `setAssetManagers` - Enable/disable automations (rebalancer, compounder, yield claimer)

## Development

```bash
yarn install
yarn build          # tsup (CJS + ESM + DTS)
yarn test           # vitest
yarn format:check   # prettier
yarn tsc --noEmit   # type check
```

## Submission

This adapter is submitted as a PR to [RealWagmi/anon-integration-guide](https://github.com/RealWagmi/anon-integration-guide) under `projects/arcadia/`.

## License

MIT
