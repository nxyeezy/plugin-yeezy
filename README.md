# yeezyRPC

Rich Presence personalizado para Endcord Mobile, com opções de plataforma experimentais.

## Instalação

No gerenciador de plugins externos do Endcord Mobile, instale usando:

```text
https://nxyeezy.github.io/plugin-yeezy/
```

## Recursos

* Tipos de atividade, nome, detalhes e estado personalizados
* Imagens por URL ou asset ID, com textos alternativos
* Cronômetro e até dois botões com links
* Opções experimentais de plataforma: Desktop, Android, iOS, Samsung, PS4, PS5, Xbox, Spotify, YouTube e Steam

A plataforma é enviada no payload da atividade, mas o Discord pode ignorar esse campo. A exibição do selo de plataforma não é garantida. Spotify, YouTube e Steam também estão disponíveis como valores experimentais nesse campo para teste. Esses três valores não fazem parte da lista documentada de plataformas do Discord e podem ser ignorados.
