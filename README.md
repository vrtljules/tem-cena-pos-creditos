# Tem cena pós-créditos?

Site gratuito que mostra se os filmes em cartaz no Brasil têm cena durante ou depois dos créditos.
Free website that shows whether movies in Brazilian theaters have a scene during or after the credits.

**Site:** https://vrtljules.github.io/tem-cena-pos-creditos/

## Como funciona
Três vezes por dia, um GitHub Action busca no TMDB os filmes em cartaz e em breve no Brasil, verifica se eles têm as marcações de cena durante/após os créditos e publica o site.

Se um filme aparece como "Ainda não sabemos", é porque ninguém marcou isso no TMDB ainda. Você pode ajudar adicionando a palavra-chave `aftercreditsstinger` ou `duringcreditsstinger` na página do filme no TMDB.

## Configuração (uma vez só)
1. Settings → Secrets and variables → Actions → secret `TMDB_TOKEN` com o "API Read Access Token" do TMDB.
2. Settings → Pages → Source: **GitHub Actions**.
3. Coloque o logo oficial do TMDB em `assets/tmdb-logo.svg`.

---

This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
