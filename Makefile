-include .env.local
export

WEB_PORT ?= 3000
DEV_PORT ?= 3000

.PHONY: help install dev serve build start lint typecheck test up down restart logs ps docker-build

help: ## Show the list of commands
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(firstword $(MAKEFILE_LIST)) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-14s %s\n", $$1, $$2}'

install: ## Install dependencies from the lockfile (pnpm install --frozen-lockfile)
	pnpm install --frozen-lockfile

dev: ## Next.js dev server with hot reload on the host (http://localhost:<DEV_PORT, default 3000>/)
	pnpm dev --port $(DEV_PORT)

serve: install dev ## Without Docker: install dependencies, then start the dev server

build: ## Production build into .next/
	pnpm build

start: ## Run the production build on the host (after make build)
	pnpm start --port $(DEV_PORT)

lint: ## Lint the code with ESLint
	pnpm lint

typecheck: ## Check TypeScript types without emitting files
	pnpm exec tsc --noEmit

test: ## Run the unit tests (Vitest)
	pnpm test

up: ## Production build + Next.js server in a container (http://localhost:<WEB_PORT, default 3000>/)
	docker compose up -d --build --wait

down: ## Stop the container
	docker compose down

restart: ## Restart the web container
	docker compose restart web

logs: ## Follow the web container logs
	docker compose logs -f web

ps: ## Show the container status
	docker compose ps

docker-build: ## Build the container image only
	docker build -t elektronik-web .
