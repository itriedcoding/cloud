# Cloud VM Platform (Monorepo)

This monorepo contains a minimal but advanced scaffold for a browser-based cloud VM platform:

- `services/api-gateway`: Public API with auth and routing to orchestrator and console proxy
- `services/compute-orchestrator`: Orchestrates VM lifecycle via pluggable providers (mock included)
- `services/console-proxy`: Token-gated WebSocket proxy for VM consoles (placeholder TCP bridge)
- `apps/web`: Next.js web app (dashboard, create, console viewer)
- `apps/desktop`: Electron shell for Windows/macOS/Linux packaging
- `packages/shared`: Shared TypeScript types
- `infra/compose`: Docker Compose for local

## Quickstart (local)

```bash
./scripts/setup-local.sh
pnpm -w dev
```

Or with Docker:

```bash
cd infra/compose
docker compose up --build
```

Open `http://localhost:3000`.

## Notes
- Security/auth are placeholders; integrate your IdP and sign console tokens.
- Console proxy currently bridges to a local TCP endpoint; integrate VNC/SPICE/RFB.
- Orchestrator uses an in-memory mock provider; add real providers (KVM, cloud, etc.).
