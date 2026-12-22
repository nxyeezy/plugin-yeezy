(function () {
  const api = vendetta;
  if (!api) throw new Error('Vendetta compatibility API indisponível');

  const { findByProps } = api.metro;
  const { React, ReactNative, FluxDispatcher } = api.metro.common;
  const { storage } = api.plugin;
  const dispatcher = FluxDispatcher || findByProps('dispatch', 'subscribe');
  const http = findByProps('getAPIBaseURL', 'get');
  const padrao = {
    name: 'yeezyRPC',
    type: '0',
    platform: '',
    details: '',
    state: '',
    appId: '',
    largeImage: '',
    largeText: '',
    smallImage: '',
    smallText: '',
    showElapsed: true,
    keepElapsed: false,
    elapsedStartedAt: 0,
    button1Text: '',
    button1Url: '',
    button2Text: '',
    button2Url: '',
  };

  for (const chave of Object.keys(padrao)) {
    if (storage[chave] === undefined) storage[chave] = padrao[chave];
  }

  async function imagem(valor, appid) {
    const url = valor.trim();
    if (!url || !/^https?:\/\//.test(url)) return url || undefined;
    if (imagem.cache.has(url)) return imagem.cache.get(url);
    if (!http?.post) throw new Error('Módulo HTTP do Discord indisponível');
    const retorno = await http.post({
      url: `/applications/${appid || '1108588077900898414'}/external-assets`,
      body: { urls: [url] },
      oldFormErrors: true,
    });
    const caminho = (retorno?.body ?? retorno)?.[0]?.external_asset_path;
    if (!caminho) return undefined;
    const resultado = `mp:${caminho.replace(/^https:\/\/media\.discordapp\.net\//, '')}`;
    imagem.cache.set(url, resultado);
    return resultado;
  }
  imagem.cache = new Map();

  async function publicar(limpar = false) {
    if (!dispatcher?.dispatch) throw new Error('Dispatcher de atividades indisponível');
    if (limpar) {
      dispatcher.dispatch({ type: 'LOCAL_ACTIVITY_UPDATE', socketId: 'yeezyRPC', activity: {} });
      return;
    }

    const atual = ++publicar.versao;
    const appid = storage.appId.trim() || '0';
    const [grande, pequena] = await Promise.all([
      imagem(storage.largeImage, appid === '0' ? '1108588077900898414' : appid),
      imagem(storage.smallImage, appid === '0' ? '1108588077900898414' : appid),
    ]);
    if (atual !== publicar.versao) return;

    const botoes = [1, 2]
      .map(numero => [storage[`button${numero}Text`], storage[`button${numero}Url`]])
      .filter(([texto, url]) => texto.trim() && /^https?:\/\//.test(url.trim()));
    const atividade = {
      name: storage.name.trim() || 'yeezyRPC',
      application_id: appid,
      type: Number(storage.type),
      flags: 1,
      platform: storage.platform || undefined,
      details: storage.details.trim() || undefined,
      state: storage.state.trim() || undefined,
      timestamps: storage.showElapsed ? { start: publicar.inicio } : undefined,
      assets: {
        large_image: grande,
        large_text: grande ? storage.largeText.trim() || undefined : undefined,
        small_image: pequena,
        small_text: pequena ? storage.smallText.trim() || undefined : undefined,
      },
      buttons: botoes.length ? botoes.map(botao => botao[0].trim()) : undefined,
      metadata: botoes.length
        ? { button_urls: botoes.map(botao => botao[1].trim()) }
        : undefined,
    };

    dispatcher.dispatch({ type: 'LOCAL_ACTIVITY_UPDATE', socketId: 'yeezyRPC', activity: atividade });
  }

  function configuracoes() {
    const [, atualizar] = React.useReducer(valor => valor + 1, 0);
    const [status, definirstatus] = React.useState('');
    const [buscaJogo, definirBuscaJogo] = React.useState('');
    const [jogos, definirJogos] = React.useState([]);
    const [erroJogos, definirErroJogos] = React.useState('');
    const { ScrollView, View, Text, Pressable, Switch } = ReactNative;
    const criar = React.createElement;
    const entrada = api.metro.findByProps('TextInput')?.TextInput ?? ReactNative.TextInput;
    const seletor = api.metro.findByProps('CompatSegmentedControl')?.CompatSegmentedControl;
    const definir = (chave, valor) => {
      storage[chave] = valor;
      atualizar();
    };
    const carregarJogos = async () => {
      if (jogos.length) return;
      if (!http?.get) {
        definirErroJogos('Catálogo de jogos indisponível neste cliente.');
        return;
      }
      try {
        const resposta = await http.get({ url: '/applications/detectable' });
        const lista = resposta?.body ?? resposta;
        if (!Array.isArray(lista)) throw new Error('Resposta inválida do catálogo.');
        definirJogos(lista.filter(jogo => jogo?.id && jogo?.name));
        definirErroJogos('');
      } catch (erro) {
        definirErroJogos(String(erro?.message ?? 'Não foi possível carregar os jogos.'));
      }
    };
    const escolherJogo = jogo => {
      storage.name = jogo.name;
      storage.appId = String(jogo.id);
      definirBuscaJogo('');
      atualizar();
    };
    const rotulo = texto =>
      criar(Text, { style: { color: '#aaa', marginTop: 14, marginBottom: 6 } }, texto);
    const opcoes = (chave, lista) =>
      seletor
        ? criar(seletor, {
            values: lista.map(([nome]) => nome),
            selectedSegmentIndex: Math.max(0, lista.findIndex(([, valor]) => storage[chave] === valor)),
            onValueChange: indice =>
              chave === 'servicePreset' ? definirServico(lista[indice][1]) : definir(chave, lista[indice][1]),
          })
        : criar(
            View,
            { style: { flexDirection: 'row', flexWrap: 'wrap' } },
            ...lista.map(([nome, valor]) =>
              criar(
                Pressable,
                {
                  key: valor,
                  onPress: () =>
                    chave === 'servicePreset' ? definirServico(valor) : definir(chave, valor),
                  style: {
                    padding: 10,
                    margin: 3,
                    borderRadius: 8,
                    backgroundColor: storage[chave] === valor ? '#5865f2' : '#444',
                  },
                },
                criar(Text, { style: { color: '#fff' } }, nome),
              ),
            ),
          );
    const campo = (chave, nome, placeholder) =>
      criar(
        View,
        { key: chave },
        criar(entrada, {
          label: nome,
          value: String(storage[chave] ?? ''),
          onChange: valor => definir(chave, valor),
          placeholder,
          autoCapitalize: 'none',
        }),
      );
    const campos = {
      name: ['Nome'],
      details: ['Detalhes'],
      state: ['Estado'],
      appId: ['Application ID'],
      largeImage: ['Imagem grande (asset ID ou URL)', 'https://yeezy.exemple'],
      largeText: ['Texto da imagem grande'],
      smallImage: ['Imagem pequena (asset ID ou URL)', 'https://yeezy.exemple'],
      smallText: ['Texto da imagem pequena'],
      button1Text: ['Texto do botão 1'],
      button1Url: ['Link do botão 1', 'https://yeezy.exemple'],
      button2Text: ['Texto do botão 2'],
      button2Url: ['Link do botão 2', 'https://yeezy.exemple'],
    };

    return criar(
      ScrollView,
      { contentContainerStyle: { padding: 16 } },
      rotulo('Buscar jogo no catálogo do Discord'),
      criar(entrada, {
        label: 'Nome do jogo',
        value: buscaJogo,
        onChange: valor => {
          definirBuscaJogo(valor);
          carregarJogos();
        },
        placeholder: 'Ex.: Minecraft',
        autoCapitalize: 'none',
      }),
      ...jogos
        .filter(jogo => jogo.name.toLowerCase().includes(buscaJogo.trim().toLowerCase()))
        .slice(0, 8)
        .map(jogo => criar(Pressable, {
          key: jogo.id,
          onPress: () => escolherJogo(jogo),
          style: { padding: 10, marginTop: 4, borderRadius: 8, backgroundColor: '#333' },
        }, criar(Text, { style: { color: '#fff' } }, jogo.name))),
      erroJogos ? criar(Text, { style: { color: '#aaa', marginTop: 8 } }, erroJogos) : null,
      rotulo('Tipo de atividade'),
      opcoes('type', [
        ['Jogando', '0'],
        ['Ouvindo', '2'],
        ['Assistindo', '3'],
        ['Competindo', '5'],
      ]),
      rotulo('Plataforma experimental, pode ser ignorada pelo Discord'),
      opcoes('platform', [
        ['Padrão', ''],
        ['Desktop', 'desktop'],
        ['Android', 'android'],
        ['iOS', 'ios'],
        ['Samsung', 'samsung'],
        ['PS4', 'ps4'],
        ['PS5', 'ps5'],
        ['Xbox', 'xbox'],
      ]),
      ...Object.entries(campos).map(([chave, item]) => campo(chave, item[0], item[1])),
      rotulo('Mostrar tempo decorrido'),
      criar(Switch, {
        value: storage.showElapsed,
        onValueChange: valor => definir('showElapsed', valor),
      }),
      rotulo('Continuar cronômetro após reabrir o Discord'),
      criar(Switch, {
        value: storage.keepElapsed,
        onValueChange: valor => {
          storage.keepElapsed = valor;
          publicar.inicio = valor && Number(storage.elapsedStartedAt)
            ? Number(storage.elapsedStartedAt)
            : Date.now();
          storage.elapsedStartedAt = publicar.inicio;
          atualizar();
        },
      }),
      criar(
        Pressable,
        {
          style: { backgroundColor: '#5865f2', padding: 14, marginTop: 20, borderRadius: 8 },
          onPress: () => {
            publicar()
              .then(() => {
                definirstatus('Atividade enviada.');
              })
              .catch(erro => definirstatus(String(erro?.message ?? erro)));
          },
        },
        criar(Text, { style: { color: '#fff', textAlign: 'center' } }, 'Aplicar atividade'),
      ),
      criar(Text, { style: { color: '#aaa', marginTop: 12 } }, status),
    );
  }

  publicar.versao = 0;
  publicar.inicio = storage.keepElapsed && Number(storage.elapsedStartedAt)
    ? Number(storage.elapsedStartedAt)
    : Date.now();
  storage.elapsedStartedAt = publicar.inicio;
  publicar.timer = undefined;
  publicar.observar = undefined;

  return {
    onLoad() {
      publicar().catch(erro => console.error('[yeezyRPC]', erro));
      const emissor = storage[Symbol.for('vendetta.storage.emitter')];
      publicar.observar = () => {
        clearTimeout(publicar.timer);
        publicar.timer = setTimeout(() => {
          publicar().catch(erro => console.error('[yeezyRPC]', erro));
        }, 1500);
      };
      emissor?.on('SET', publicar.observar);
    },
    onUnload() {
      clearTimeout(publicar.timer);
      const emissor = storage[Symbol.for('vendetta.storage.emitter')];
      publicar.versao++;
      if (publicar.observar) emissor?.off('SET', publicar.observar);
      publicar(true);
    },
    settings: configuracoes,
  };
})();
