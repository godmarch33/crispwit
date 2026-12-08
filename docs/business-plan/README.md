# Crispwit: бизнес-план и финмодель

- `index.html` — бизнес-план (12 разделов + бизнес-канва), опубликован: https://claude.ai/artifact/SXGnb1J8bVdgdTrnPtYdNz
- `model.py` — финмодель на 24 месяца, 3 сценария (pess / base / opt). Пишет `model.json`.
- `sens.py` — чувствительность окупаемости к цене платящего клиента (CAC) и цене годового тарифа, 36 месяцев. Пишет `sens.json`.

```bash
python3 docs/business-plan/model.py   # таблица по месяцам + LTV
python3 docs/business-plan/sens.py    # CAC × годовая цена → пик денег, безубыточность, окупаемость
```

Все цифры после комиссии Paddle (5% + $0.50) и 8% возвратов, без зарплаты основателя.
Допущения — оценки по бенчмаркам RevenueCat и Adapty. После 14-дневного теста замените
`cac`, `org`, `annual_share`, `renew` и кривую удержания `surv()` фактическими данными.
