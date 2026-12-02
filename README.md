# Teste A/B – Kit Escritório Premium (OfficeSupply Online)

Prova P2 – Experiência do Usuário – DSM, Fatec Cotia (2026)
Aluno: **Fernando de Carvalho Silva**

## Hipótese

O Kit Escritório Premium Clássico (produto de alta margem) vende pouco porque a página de detalhes não mostra o valor que justifica o preço de R$ 299,90. O preço aparece sozinho, sem parcelamento, sem diferenciais (personalização, frete, troca, garantia), e a descrição é genérica. Se a página mostrar essa proposta de valor logo acima do botão, a taxa de adição ao carrinho vai aumentar.

## Estrutura

```
index.html                 → divisor de tráfego 50/50 (sorteia A ou B e mantém a mesma versão por usuário)
controle/index.html        → Versão A (página original da prova)
controle/style-control.css → CSS original
variante/index.html        → Versão B (proposta de valor)
variante/style-variant.css → apenas as regras CSS novas da variante
assets/js/ab-test.js       → GA4 + Microsoft Clarity + eventos do experimento
img001.jpeg, mouse.jpg     → imagens dos produtos
```

## O que muda na Versão B

Só o bloco entre o título e o botão "Adicionar ao Carrinho":

1. Selo "Personalização grátis com suas iniciais" (diferencial que já aparece na foto).
2. Parcelamento (10x de R$ 29,99 sem juros) e preço no Pix (R$ 284,90, 5% de desconto).
3. Lista de benefícios: gravação inclusa, frete grátis, troca grátis em 30 dias, garantia de 12 meses.
4. Descrição focada no benefício para o cliente.
5. Microtexto de segurança abaixo do botão.

Layout, imagem, preço principal, botão, características e recomendações continuam iguais.

## Como ver cada versão

- `/` → sorteio 50/50
- `/?v=a` ou `/controle/` → Versão A
- `/?v=b` ou `/variante/` → Versão B

## Medição

Preencha `ga4Id` e `clarityId` em `assets/js/ab-test.js`. Eventos enviados:

| Evento | Quando | Uso |
|---|---|---|
| `ab_exposicao` | ao abrir a página | quantos usuários viram cada versão |
| `add_to_cart` | clique em "Adicionar ao Carrinho" | **métrica primária** |
| `select_item` | clique em "Ver Detalhes" do mouse | métrica secundária |
| `rolagem` | 50% e 90% da página | métrica secundária |

Todos levam o parâmetro `ab_variant` (A ou B). No Clarity, a tag `ab_variant` filtra mapas de calor e gravações por versão.
