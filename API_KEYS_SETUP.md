# Como Configurar as Chaves de API (Raindrop e Vultr)

## ⚠️ Importante: Você NÃO precisa baixar nada!

As APIs são serviços online. Você só precisa:
1. Obter as chaves de API (API keys)
2. Configurá-las no servidor como variáveis de ambiente

## Opção 1: Usar sem APIs (Recomendado para agora)

**O sistema já funciona sem as APIs!** Ele usa métodos de fallback:
- **Raindrop SmartInference**: Usa truncamento inteligente de texto
- **Vultr AI Inference**: Usa explicações baseadas em regras

**Vantagem**: Funciona imediatamente, sem configuração
**Desvantagem**: Não usa IA real, mas o resultado é similar

## Opção 2: Configurar as APIs Reais

### Para Raindrop SmartInference:

1. **Obter a chave de API:**
   - Acesse: https://raindrop.ai (ou a URL fornecida pelo hackathon)
   - Crie uma conta ou faça login
   - Vá para a seção de API/Developer
   - Gere uma chave de API (API Key)

2. **Configurar no servidor:**
   ```bash
   # Editar o arquivo de configuração do PM2 ou criar .env
   cd ~/indielens/web/server
   nano .env
   ```

   Adicione:
   ```
   RAINDROP_API_KEY=sua_chave_aqui
   RAINDROP_API_URL=https://api.raindrop.ai/v1
   ```

3. **Reiniciar o servidor:**
   ```bash
   pm2 restart indielens-api --update-env
   ```

### Para Vultr AI Inference:

1. **Obter a chave de API:**
   - Acesse: https://www.vultr.com
   - Faça login na sua conta (você tem $500 de créditos do hackathon)
   - Vá para API Settings
   - Gere uma chave de API

2. **Configurar no servidor:**
   ```bash
   cd ~/indielens/web/server
   nano .env
   ```

   Adicione:
   ```
   VULTR_API_KEY=sua_chave_aqui
   VULTR_AI_ENDPOINT=https://api.vultr.com/v2/ai/inference
   ```

3. **Reiniciar o servidor:**
   ```bash
   pm2 restart indielens-api --update-env
   ```

## Configuração Completa (.env)

Crie o arquivo `~/indielens/web/server/.env`:

```bash
# Database (já configurado)
DB_HOST=localhost
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_NAME=indielens

# Steam API (já configurado)
STEAM_API_KEY=sua_chave_steam

# Raindrop Platform (opcional)
RAINDROP_API_KEY=sua_chave_raindrop
RAINDROP_API_URL=https://api.raindrop.ai/v1

# Vultr AI (opcional)
VULTR_API_KEY=sua_chave_vultr
VULTR_AI_ENDPOINT=https://api.vultr.com/v2/ai/inference

# Server
PORT=5179
```

## Verificar se está funcionando

```bash
# Ver logs do servidor
pm2 logs indielens-api --lines 50

# Você deve ver mensagens como:
# [RAINDROP] API key configured
# [VULTR] API key configured
```

## Recomendação

**Para o hackathon:**
- Se você tem acesso fácil às chaves → Configure e use as APIs reais
- Se não tem tempo ou acesso → Deixe como está (fallback funciona bem)

**O sistema está funcionando perfeitamente com fallback!** As APIs são um "nice to have", não um requisito.










