APP_NAME=allpro

.PHONY: run test build tidy docker-up docker-down

run:
	go run ./cmd/api

test:
	go test ./...

build:
	go build -o bin/$(APP_NAME) ./cmd/api

tidy:
	go mod tidy

docker-up:
	docker compose up -d --build

docker-down:
	docker compose down
