const express = require('express');
const fs = require('fs');
const yaml = require('js-yaml');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// Helper: load config-file (YAML)
function loadConfigFile(path = './config.yaml') {
  try {
    const text = fs.readFileSync(path, 'utf8');
    return yaml.load(text);
  } catch (e) {
    return null;
  }
}

// Helper: get secret from Vault (KV v2)
async function getSecretFromVault(path = 'secret/data/app') {
  try {
    const vaultAddr = process.env.VAULT_ADDR || 'http://127.0.0.1:8200';
    const token = process.env.VAULT_TOKEN;
    if (!token) return null;
    const url = `${vaultAddr}/v1/${path}`;
    const res = await axios.get(url, { headers: { 'X-Vault-Token': token } });
    // Для KV v2 данные находятся внутри data.data
    if (res.data && res.data.data && res.data.data.data) return res.data.data.data;
    return null;
  } catch (err) {
    console.error('Vault read error:', err.message);
    return null;
  }
}

app.get('/', async (req, res) => {
  // 1) From ENV
  const envSecret = {
    DB_USER: process.env.DB_USER || null,
    DB_PASS: process.env.DB_PASS || null,
    API_KEY: process.env.API_KEY || null,
  };

  // 2) From config file (plain text) — expect config.yaml exist (or decrypted)
  const fileConfig = loadConfigFile();

  // 3) From Vault
  const vaultSecrets = await getSecretFromVault();

  res.json({
    env: envSecret,
    config_file: fileConfig,
    vault: vaultSecrets
  });
});

app.listen(PORT, () => console.log(`App listening on http://localhost:${PORT}`));
