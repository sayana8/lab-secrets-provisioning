Run with env: export DB_USER=... export DB_PASS=... npm start

Run with config-file (sops): sops -d secrets.enc.yaml > config.yaml && npm start

Run with Vault: export VAULT_ADDR=... export VAULT_TOKEN=... npm start
