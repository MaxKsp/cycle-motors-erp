# Deploy em Produção — Cycle Motors ERP

## Pré-requisitos no servidor

- VPS com Ubuntu 22.04+ (mínimo 2 vCPU / 2 GB RAM recomendado)
- Docker + Docker Compose instalados
- Domínios apontando para o IP do servidor (ou subdomínios)

### Instalar Docker (se ainda não tiver)

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER   # reinicie a sessão SSH após isso
```

---

## 1. Enviar o código para o servidor

```bash
# No seu computador
scp -r C:\cYCLE usuario@SEU_IP:/home/usuario/cyclemotors

# OU use git
git init && git add . && git commit -m "deploy"
git remote add origin https://github.com/SEU_USUARIO/cyclemotors.git
git push -u origin main

# No servidor
git clone https://github.com/SEU_USUARIO/cyclemotors.git
cd cyclemotors
```

---

## 2. Criar o arquivo .env

```bash
cp .env.example .env
nano .env
```

Preencha com valores reais:

```env
# OBRIGATÓRIO — gere uma chave longa e aleatória
JWT_SECRET=mude-para-uma-chave-secreta-de-pelo-menos-64-caracteres-aqui

# URL pública do portal do cliente (com https se tiver certificado)
FRONTEND_URL=https://cliente.suaoficina.com.br

# Banco de dados — troque a senha padrão
POSTGRES_PASSWORD=SenhaForteAqui123

# E-mail (opcional — notificações de status de OS)
MAIL_ENABLED=true
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=oficina@gmail.com
MAIL_PASSWORD=xxxx-xxxx-xxxx-xxxx   # senha de app do Gmail
MAIL_FROM=contato@suaoficina.com.br
```

---

## 3. Ajustar senhas do banco no docker-compose.yml

O `docker-compose.yml` usa `cyclepass` como padrão. Em produção, use a variável:

```yaml
# No docker-compose.yml, troque nas seções postgres e backend:
POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
SPRING_DATASOURCE_PASSWORD: ${POSTGRES_PASSWORD}
```

---

## 4. Subir a stack

```bash
# Primeira vez — faz build de tudo (demora ~5 min)
docker compose up -d --build

# Acompanhar logs
docker compose logs -f backend

# Verificar status
docker compose ps
```

Saída esperada:
```
NAME                        STATUS
cyclemotors-db              running (healthy)
cyclemotors-backend         running (healthy)
cyclemotors-portal-cliente  running
cyclemotors-portal-admin    running
```

---

## 5. Expor com HTTPS via Caddy (mais simples)

O Caddy obtém certificado SSL automaticamente.

```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update && sudo apt install caddy
```

Crie `/etc/caddy/Caddyfile`:

```
cliente.suaoficina.com.br {
    reverse_proxy localhost:3000
}

admin.suaoficina.com.br {
    reverse_proxy localhost:3001
}

api.suaoficina.com.br {
    reverse_proxy localhost:8080
}
```

```bash
sudo systemctl reload caddy
```

**Alternativa — Nginx com Certbot:** se preferir nginx, há um exemplo no fim deste documento.

---

## 6. Atualizar depois (deploy contínuo)

```bash
# No servidor
cd /home/usuario/cyclemotors
git pull
docker compose up -d --build
```

Apenas os serviços com imagem alterada são reconstruídos.

---

## 7. Backup do banco de dados

```bash
# Backup manual
docker exec cyclemotors-db pg_dump -U cycleuser cyclemotors > backup_$(date +%Y%m%d).sql

# Restaurar
cat backup_20260101.sql | docker exec -i cyclemotors-db psql -U cycleuser cyclemotors
```

Para backup automático diário, adicione ao cron (`crontab -e`):

```
0 3 * * * docker exec cyclemotors-db pg_dump -U cycleuser cyclemotors > /backups/cyclemotors_$(date +\%Y\%m\%d).sql
```

---

## 8. Portas usadas

| Serviço           | Porta interna | Porta exposta |
|-------------------|---------------|---------------|
| PostgreSQL        | 5432          | 5433          |
| Backend (API)     | 8080          | 8080          |
| Portal cliente    | 80            | 3000          |
| Portal admin      | 80            | 3001          |

Com Caddy/Nginx na frente, feche as portas 3000, 3001 e 8080 ao mundo externo:

```bash
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS
sudo ufw enable
```

---

## 9. Alternativa Nginx + Certbot

```nginx
# /etc/nginx/sites-available/cyclemotors
server {
    server_name cliente.suaoficina.com.br;
    location / { proxy_pass http://localhost:3000; proxy_set_header Host $host; }
}
server {
    server_name admin.suaoficina.com.br;
    location / { proxy_pass http://localhost:3001; proxy_set_header Host $host; }
}
server {
    server_name api.suaoficina.com.br;
    location / { proxy_pass http://localhost:8080; proxy_set_header Host $host; }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/cyclemotors /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d cliente.suaoficina.com.br -d admin.suaoficina.com.br -d api.suaoficina.com.br
```

---

## Checklist rápido

- [ ] `.env` criado com JWT_SECRET forte
- [ ] Senha do banco trocada
- [ ] DNS dos domínios apontando para o servidor
- [ ] `docker compose up -d --build` executado
- [ ] `docker compose ps` mostra todos `healthy`
- [ ] Caddy ou Nginx configurado com HTTPS
- [ ] Firewall ativo (portas 80 e 443 abertas, 3000/3001/8080 fechadas externamente)
- [ ] Backup automático do banco agendado
