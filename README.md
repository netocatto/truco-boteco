# Truco do Boteco

Truco paulista online no celular, 1 contra 1 ou em duplas: https://netocatto.github.io/truco-boteco/

- `jogo.js`: regras e robô. `sala.js`: cadeiras, tempo e vez. `rede.js`: salas por código no Firebase.
- `avatares.js`, `sons.js`, `app.js`, `estilo.css`: figuras do boteco, sons e telas.
- O celular de quem cria a sala toca o jogo. Se ele cair, outro celular da mesa assume: o placar continua e a mão é dada de novo.
- Usa o mesmo projeto Firebase do Desenha Aí (`firebase-config.js`), na mesma estrutura `salas/CODIGO`.
- **Na TV** (`tv.html`, `tv.js`, `tv.css`): a TV toca a mesa e os celulares (`celular.html`) só recebem a própria mão. `rede-tv.js` faz a ligação e usa o código da sessão de `netocatto.github.io`.
- Para testar duas pessoas no mesmo computador, abra cada aba com `?aba=1`.
