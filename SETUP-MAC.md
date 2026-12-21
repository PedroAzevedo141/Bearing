# Bearing no Mac com Apple Silicon

O app usa Expo SDK 54 e SQLite local. Você pode testar a interface sem configurar o Worker de IA. Para rodar no próprio Mac, use o simulador de iPhone.

## 1. Preparar o Xcode

Já existe um Xcode em `/Applications/Xcode.app`. Abra o aplicativo, leia e aceite a licença se concordar e conclua a instalação dos componentes iniciais.

```bash
open -a Xcode
```

Depois, no Terminal, confira a configuração e os simuladores disponíveis.

```bash
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
xcodebuild -checkFirstLaunchStatus && echo "Xcode configurado"
xcrun simctl list devices available
```

Se não aparecer nenhum iPhone, baixe o runtime do iOS. O download pode ocupar vários GB.

```bash
xcodebuild -downloadPlatform iOS
open "$(xcode-select -p)/../Applications/DeviceHub.app"
xcrun simctl list devices available
```

No Xcode 27, use Xcode → Open Developer Tool → Device Hub para gerenciar os simuladores. [Guia da Apple](https://developer.apple.com/documentation/xcode/managing-your-simulated-and-physical-devices-in-device-hub/)

## 2. Instalar Homebrew e Node.js

Execute no Terminal com zsh. Se o comando `brew` já funcionar, pule este primeiro bloco.

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
eval "$(/opt/homebrew/bin/brew shellenv)"
```

Se o Node do Homebrew falhar com `Library not loaded: libsimdjson.39.dylib`, use este mesmo procedimento. O fnm instala uma distribuição independente do Node. Não precisa remover o Node anterior.

```bash
brew install fnm watchman
grep -qxF 'eval "$(fnm env --shell zsh)"' ~/.zshrc 2>/dev/null || echo 'eval "$(fnm env --shell zsh)"' >> ~/.zshrc
eval "$(fnm env --shell zsh)"
fnm install 22
fnm default 22
fnm use 22
rehash
which node
node -v
npm -v
```

Use Node 22.13 ou superior na série 22. O npm acompanha o Node. O caminho de `which node` deve apontar para o fnm. Se recarregar o `~/.zprofile` antigo e o erro voltar, abra uma nova janela do Terminal para carregar o `~/.zshrc` em seguida.

Se o zsh ainda chamar o Node do Homebrew, remova a linha que prioriza `node@22` e recarregue o shell. O comando guarda uma cópia do perfil e preserva as demais linhas.

```bash
sed -i ".bearing-$(date +%s)" '/^export PATH="\/opt\/homebrew\/opt\/node@22\/bin:\$PATH"$/d' ~/.zprofile
exec zsh -l
```

Na nova sessão, rode `fnm use 22`, `rehash` e `node -p process.execPath`. O resultado deve incluir `fnm/node-versions`.

## 3. Instalar e verificar o app

```bash
cd ~/repositories/Ordep_Tech/Bearing
npm ci
npm run typecheck
npm test
```

O primeiro comando npm instala as versões do arquivo de lock e substitui o conteúdo de `node_modules`. Se falhar, resolva o erro antes de prosseguir.

## 4. Abrir no simulador

O Xcode 27 usa o Device Hub. A CLI instalada com o Expo SDK 54 ainda tenta abrir o aplicativo antigo Simulator. Para evitar essa etapa, use o Xcode para compilar e iniciar o app. Se o CocoaPods ainda não estiver instalado, execute `brew install cocoapods`.

O módulo de reconhecimento de texto RNMLKitTextRecognition exige iOS 15.5. O plugin `expo-build-properties` em `app.json` configura esse mínimo. Se o CocoaPods reclamar de `higher minimum deployment target`, execute os comandos abaixo também para atualizar um projeto iOS gerado anteriormente.

```bash
npx expo prebuild --platform ios --no-install
(cd ios && BEARING_IOS_SIMULATOR=1 pod install) && open ios/Bearing.xcworkspace
```

O Google ML Kit 8 exclui arm64 no simulador. A variável acima omite o OCR nessa instalação dos pods e libera os simuladores Apple Silicon. Para um iPhone físico ou distribuição com OCR, rode `(cd ios && pod install)` sem a variável antes de compilar. Ao voltar ao simulador, repita a instalação com a variável.

Inicie o Metro e deixe o Terminal aberto.

```bash
npx expo start --dev-client
```

No topo do Xcode, clique no destino à direita de Bearing (por exemplo, Any iOS Device) e escolha iPhone 17. Pressione ⌘R. Se aparecer a tela do cliente de desenvolvimento, selecione o servidor local do Metro. Nas próximas sessões, basta abrir o workspace e iniciar o Metro. Para encerrar o servidor, pressione Ctrl+C.

## IA opcional

As dicas de IA e a extração de PDF pelo Worker exigem configuração adicional. Para usar um Worker já configurado, copie o modelo sem sobrescrever um arquivo existente.

```bash
cp -n .env.example .env.local
```

Confira a URL e preencha `EXPO_PUBLIC_AI_APP_SECRET` com o valor esperado pelo Worker. Reinicie o Metro. Variáveis `EXPO_PUBLIC_*` ficam visíveis no app. Mantenha a chave da Anthropic exclusivamente no Worker.
