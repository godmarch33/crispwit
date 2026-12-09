# Shortcuts for the Docker dev environment (compose.yaml, docs/environments.md). `make` lists them.
# The container runs as you, so files it writes in the repository stay yours.
export UID := $(shell id -u)
export GID := $(shell id -g)

COMPOSE := docker compose

.DEFAULT_GOAL := help
.PHONY: help build up down restart logs sh check start

help: ## List the shortcuts
	@grep -E '^[a-z]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-8s %s\n", $$1, $$2}'

build: ## Build the dev image (after a change in docker/dev)
	$(COMPOSE) build

up: ## Start the dev server in the background and wait until it answers
	$(COMPOSE) up --detach --build --wait
	@echo "Crispwit dev server: http://localhost:3000"

down: ## Stop the dev environment
	$(COMPOSE) down

restart: ## Recreate the dev server: picks up new dependencies and compose.yaml changes
	$(COMPOSE) up --detach --build --wait --force-recreate
	@echo "Crispwit dev server: http://localhost:3000"

logs: ## Follow the dev server output
	$(COMPOSE) logs --follow app

sh: ## Open a shell in a dev container (npm commands, one-off scripts)
	$(COMPOSE) run --rm app bash

check: ## Run the checks and the production build in a dev container (npm run check)
	$(COMPOSE) run --rm app npm run check

start: ## Build the app like CI and serve the production build: http://localhost:3001 (Ctrl+C stops)
	$(COMPOSE) run --rm --publish 3001:3000 --env HOSTNAME=0.0.0.0 app bash -c 'npm run build && npm start'
