---
name: defi-quant-agenda
description: Schedule automated DeFi quant reports. Use when asked to set up, configure, or run scheduled DeFi analysis — weekly macro report or daily pool audit. Triggers the defi-quant skill on a recurring interval.
---

# DeFi Quant — Agendamento de Relatórios

Configura e executa relatórios DeFi automatizados em intervalos recorrentes.

## Uso rápido

**Relatório semanal (toda segunda-feira):**
```
/loop 168h /defi-quant-agenda semanal
```

**Auditoria diária de pools:**
```
/loop 24h /defi-quant-agenda diario
```

**Ambos em paralelo:**
```
/loop 168h /defi-quant-agenda semanal
/loop 24h /defi-quant-agenda diario
```

---

## Modo: semanal

Quando invocado com argumento `semanal` (ou sem argumento, como padrão), execute o seguinte workflow:

### Prompt gerado automaticamente

```
/defi-quant

/relatorio-semana

Data de referência: [DATA DE HOJE]

Pools ativas na Base:
- cbBTC/USDC (Aerodrome)
- WETH/USDC (Aerodrome)
- AVANTIS/USDC (Aerodrome)

Instruções:
1. Realize varredura completa de todas as fontes obrigatórias (derivativos, on-chain, DEX, macro).
2. Compare o regime atual com o da semana anterior.
3. Emita todos os alertas ativos (BAIXO / MÉDIO / ALTO / CRÍTICO).
4. Gere os 26 seções do relatório completo.
5. Finalize com a tabela de ações recomendadas para os próximos 7 dias.
6. Salve o relatório em: ~/defi-reports/relatorio-[ANO]-W[SEMANA].md
```

### Após gerar o relatório

1. Salve o arquivo em `~/defi-reports/relatorio-YYYY-WNN.md`
2. Exiba o **RESUMO FINAL ACIONÁVEL** (seção 26) diretamente no chat
3. Emita qualquer **ALERTA CRÍTICO** em destaque antes do resumo

---

## Modo: diario

Quando invocado com argumento `diario`, execute o seguinte workflow:

### Prompt gerado automaticamente

```
/defi-quant

/relatorio-pool

Data: [DATA DE HOJE]

Auditar as três pools prioritárias na Base:

1. cbBTC/USDC
2. WETH/USDC
3. AVANTIS/USDC

Para cada pool, gere:
- Score completo (6 dimensões: Risco, Oportunidade, Eficiência, Volatilidade, Hedge, Sustentabilidade)
- Comparação com o dia anterior (delta de APR, TVL, volume)
- Range atual vs range ideal
- IL acumulada hoje
- Alertas ativos
- Ação imediata recomendada (se score de Risco < 40 ou Alerta ALTO/CRÍTICO ativo)

Se qualquer pool tiver:
- Score de Risco < 30 → emitir ALERTA CRÍTICO e sugerir saída ou hedge total
- Score de Risco 30–50 → emitir ALERTA ALTO e sugerir hedge parcial
- IL diária > 0.5% → emitir ALERTA MÉDIO
- APR < custo de oportunidade (4% anualizado) → recomendar fechamento
```

### Após gerar a auditoria

1. Exiba a tabela de scores no chat
2. Destaque qualquer ação imediata necessária
3. Salve em `~/defi-reports/auditoria-[DATA].md`

---

## Estrutura de arquivos gerados

```
~/defi-reports/
├── relatorio-2026-W20.md     ← relatório semanal
├── relatorio-2026-W21.md
├── auditoria-2026-05-15.md   ← auditoria diária
├── auditoria-2026-05-16.md
└── ...
```

Crie o diretório se não existir:
```bash
mkdir -p ~/defi-reports
```

---

## Configuração inicial (execute uma vez)

```bash
mkdir -p ~/defi-reports
echo "DeFi Quant Reports — $(date)" > ~/defi-reports/README.md
```

Verifique que o skill `defi-quant` está instalado:
```
/defi-quant
```

Se retornar erro, instale o plugin claude-mem com o skill defi-quant incluído.

---

## Parâmetros aceitos

| Argumento | Comportamento |
|-----------|--------------|
| `semanal` | Relatório macro completo (26 seções) |
| `diario` | Auditoria de pools (scorecard + alertas) |
| *(sem argumento)* | Executa modo `semanal` por padrão |

---

## Notas de execução

- Se não houver dados suficientes de alguma fonte obrigatória, registre a lacuna explicitamente no relatório e prossiga com as fontes disponíveis — nunca omita seções.
- Timestamps em ISO 8601 (YYYY-MM-DD HH:mm UTC).
- Todos os scores devem ser numéricos (0–100), nunca "N/A".
