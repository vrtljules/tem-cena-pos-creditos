# Tem cena pós-créditos?

Site gratuito que mostra se os filmes em cartaz no Brasil têm cena durante ou depois dos créditos.
Free website that shows whether movies in Brazilian theaters have a scene during or after the credits.

**Site:** https://vrtljules.github.io/tem-cena-pos-creditos/

## Como funciona
Três vezes por dia, um GitHub Action busca no TMDB os filmes em cartaz e em breve no Brasil, verifica se eles têm as marcações de cena durante/após os créditos e publica o site.

Se um filme aparece como "Ainda não sabemos", é porque ninguém marcou isso no TMDB ainda. Você pode ajudar adicionando a palavra-chave `aftercreditsstinger` ou `duringcreditsstinger` na página do filme no TMDB.

## Como confirmar um filme à mão
As confirmações ficam em `data/confirmacoes.json` e valem mais que as marcações do TMDB.

1. Abra o filme no TMDB. O número no endereço é o id: em `themoviedb.org/movie/1234567-nome-do-filme`, o id é `1234567`.
2. No GitHub, abra `data/confirmacoes.json`, clique no lápis (Edit) e adicione uma linha:

```json
{
  "1234567": { "filme": "Nome do filme", "durante": false, "depois": true }
}
```

- `durante`: tem cena durante os créditos? `true` ou `false`
- `depois`: tem cena depois dos créditos? `true` ou `false`
- Os dois `false` = **Não tem cena extra** (confirmado).
- `filme` é só para você se lembrar; o site não usa.
- Para mais de um filme, separe com vírgula (sem vírgula depois do último).

3. Clique em **Commit changes**. Em uns 2 minutos o site atualiza sozinho.

Se aparecer um X vermelho em Actions, quase sempre é uma vírgula ou aspas faltando no arquivo. A mensagem do erro diz qual.

## Configuração (uma vez só)
1. Settings → Secrets and variables → Actions → secret `TMDB_TOKEN` com o "API Read Access Token" do TMDB.
2. Settings → Pages → Source: **GitHub Actions**.
3. Coloque o logo oficial do TMDB em `assets/tmdb-logo.svg`.

---

This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
