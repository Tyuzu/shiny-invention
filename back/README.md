# allPro

Production-oriented Go web scaffold using only the standard library.

## Layout

- `cmd/api`: application entrypoint
- `internal/bootstrap`: config, logger, router, infra, server, middleware
- `internal/app`: route registration
- `internal/modules/*`: feature modules
- `internal/platform/*`: shared platform types

## Run

```bash
cp .env.example .env
go run ./cmd/api
```

## Health

- `GET /health/live`
- `GET /health/ready`
