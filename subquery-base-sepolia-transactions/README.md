# Base Sepolia SubQuery Project

This SubQuery project indexes data from the Base Sepolia testnet blockchain, specifically tracking transfers and approvals from the [Wrapped ETH contract](https://sepolia.basescan.org/token/0xe377517b4d95555052346c789e5b2b1cf8e4189e).

## Overview

- **Network**: Base Sepolia (Chain ID: 84532)
- **Contract**: Wrapped ETH (`0xE377517b4D95555052346C789E5b2b1CF8E4189e`)
- **Start Block**: 6958775
- **Indexed Events**: Transfer, Approval

## Prerequisites

- [Node.js](https://nodejs.org/) v18+ 
- [Docker](https://www.docker.com/) and Docker Compose
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Generate Types

Generate TypeScript types from the GraphQL schema and contract ABIs:

```bash
npm run codegen
```

### 3. Build the Project

```bash
npm run build
```

### 4. Run Locally with Docker

```bash
npm run start:docker
```

This will start:
- PostgreSQL database (port 5432)
- SubQuery Node (indexer)
- GraphQL Query Service (port 3000)

### 5. Query Your Data

Open your browser and navigate to `http://localhost:3000` to access the GraphQL playground.

## Example Queries

### Get Recent Transfers

```graphql
{
  transfers(first: 10, orderBy: BLOCK_HEIGHT_DESC) {
    nodes {
      id
      blockHeight
      from
      to
      value
      contractAddress
    }
  }
}
```

### Get Approvals

```graphql
{
  approvals(first: 10, orderBy: BLOCK_HEIGHT_DESC) {
    nodes {
      id
      blockHeight
      owner
      spender
      value
      contractAddress
    }
  }
}
```

### Get Transfer Count

```graphql
{
  transfers {
    totalCount
  }
}
```

## Project Structure

```
├── abis/                    # Contract ABI files
│   └── erc20.abi.json
├── docker/                  # Docker configuration
│   └── pg-Dockerfile
├── src/
│   ├── mappings/           # Event handler functions
│   │   └── mappingHandlers.ts
│   └── index.ts
├── docker-compose.yml      # Docker services config
├── package.json
├── project.ts              # SubQuery manifest
├── schema.graphql          # GraphQL schema
└── tsconfig.json
```

## Configuration

### Network Endpoints

The project is configured to use these RPC endpoints:
- `https://sepolia.base.org`
- `https://base-sepolia-rpc.publicnode.com`

You can modify the endpoints in `project.ts` under `network.endpoint`.

### Adding More Contracts

To index additional contracts:

1. Add the contract ABI to the `abis/` directory
2. Add a new datasource in `project.ts`
3. Update `schema.graphql` with new entity types
4. Create corresponding handler functions in `src/mappings/`
5. Run `npm run codegen` and `npm run build`

## Useful Commands

| Command | Description |
|---------|-------------|
| `npm run codegen` | Generate types from schema and ABIs |
| `npm run build` | Build the project |
| `npm run start:docker` | Start all services with Docker |
| `npm run dev` | Build and start (development) |
| `npm run test` | Run tests |

## Resources

- [SubQuery Documentation](https://academy.subquery.network/)
- [Base Sepolia Block Explorer](https://sepolia.basescan.org/)
- [ERC-20 Token Standard](https://ethereum.org/en/developers/docs/standards/tokens/erc-20/)

## License

MIT
