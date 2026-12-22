# yeezyRPC

Rich Presence personalizado para Endcord Mobile, com opções de plataforma experimentais.

## Instalação

No gerenciador de plugins externos do Endcord Mobile, instale usando:

```text
https://nxyeezy.github.io/plugin-yeezy/
```

## Recursos

* Tipos de atividade, nome, detalhes e estado personalizados
* Presets experimentais para imitar Spotify, YouTube e Steam com nome, tipo e ícone
* Imagens por URL ou asset ID, com textos alternativos
* Cronômetro opcional com continuidade após reabrir o Discord e até dois botões com links
* Opções experimentais de plataforma: Desktop, Android, iOS, Samsung, PS4, PS5 e Xbox

A plataforma é enviada no payload da atividade, mas o Discord pode ignorar esse campo. A exibição do selo de plataforma não é garantida. Spotify, YouTube e Steam não são valores documentados para o campo de plataforma. Para representar esses serviços, use os campos de nome, detalhes, estado e imagens da atividade.
