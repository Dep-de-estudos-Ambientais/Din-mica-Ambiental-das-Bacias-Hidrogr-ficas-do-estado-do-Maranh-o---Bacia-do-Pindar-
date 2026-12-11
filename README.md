# Atlas Digital — Bacia Hidrográfica do Rio Pindaré

Projeto estático completo para GitHub Pages. Referência visual: Atlas Mearim v8.

## Publicação

1. Extraia o ZIP. Envie o CONTEÚDO para a raiz do repositório: index.html, css/, js/, data/ e docs/.
2. Em Settings → Pages, selecione a branch de publicação e a pasta raiz.
3. Aguarde o deploy; abra o site com Ctrl+F5.
4. Não abra index.html diretamente pelo explorador: a leitura dos GeoJSONs requer HTTP.

Para testar localmente: execute `python -m http.server 8000` nesta pasta e abra http://localhost:8000.

## Camadas

Limite, municípios, sedes e potencialidades abrem ativados. Hidrografia, geologia e solos
carregam sob demanda. Os vetores foram convertidos de EPSG:4674 para EPSG:4326 sem
simplificação. Cada GeoJSON tem menos de 25 MB descompactados.

Trocar Satélite/OSM altera apenas a visibilidade do mapa-base, mantendo os temas.
Um único pop-up oferece seletor de camada para consultar feições sobrepostas.
As cores são ilustrativas e precisam de validação com a simbologia oficial do Pindaré.

## Pendências

Leia docs/AUDITORIA_Pindare.txt: geomorfologia com classificação geológica, áreas sem
cobertura nas bases, divergência de atributos de área e créditos a validar.
Não foram adicionadas hipsometria, UCs, terras indígenas ou massas de água sem bases.
O app orbital externo, o WebGL e os provedores de tiles dependem de acesso à rede.
Não há fallback Leaflet implementado. O mapa mostra erro se WebGL não iniciar.
Não confundir erro 404 (caminho) com erro geométrico.

## Testes após publicar

- Abrir os três painéis e voltar ao mapa; conferir redimensionamento.
- Ativar cada camada e testar satélite → OSM → satélite.
- Conferir busca municipal, opacidade e legenda.
- Consultar tema com município e bacia ativos; trocar a camada no pop-up.
- Testar celular e computador; observar limites entre classes em vários zooms.
- Conferir o iframe orbital e abrir o link externo quando necessário.
- Validar arquivos na aba Rede e eventuais mensagens do Console.

Verificações locais: dados, sintaxe JS e interações simuladas. A renderização real
em navegador e a disponibilidade dos serviços externos ainda exigem confirmação.
