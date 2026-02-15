# DOCX Field Converter

Microserviço para converter campos dinâmicos em documentos DOCX de `[campo]` para `{{campo}}`.

## 🚀 Uso

Endpoint: `POST https://convert-files.contato-bg-tech2025.workers.dev`

### Request

```json
{
  "docx_base64": "UEsDBBQA..."
}
```

### Response

```json
{
  "docx_base64": "UEsDBBQA...",
  "total_substituicoes": 15,
  "campos_unicos": 12,
  "campos_encontrados": [
    "bairro-cliente",
    "cep-cliente",
    "cidade-cliente",
    "cpf-cliente",
    "email-cliente",
    "endereco-cliente",
    "estado-civil",
    "estado-cliente",
    "nacionalidade",
    "nome-cliente",
    "numero-residencial",
    "profissao",
    "rg-cliente",
    "telefone-cliente"
  ]
}
```

## 🔧 Deploy

Deploy automático via GitHub Actions quando há push na branch `main`.

Ou deploy manual:

```bash
npx wrangler deploy
```

## 📝 Funcionamento

1. Recebe arquivo DOCX em base64
2. Descompacta DOCX (que é um arquivo ZIP)
3. Processa XMLs internos buscando padrão `[campo]`
4. Substitui por `{{campo}}`
5. Recompacta e retorna em base64

## 🛠️ Tecnologias

- Cloudflare Workers
- JSZip (via CDN)
- Edge Computing
