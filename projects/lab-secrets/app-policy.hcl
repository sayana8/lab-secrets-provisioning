# app-policy.hcl
path "secret/data/app" {
  capabilities = ["read", "list"]
}

path "secret/data/app/*" {
  capabilities = ["read", "list"]
}