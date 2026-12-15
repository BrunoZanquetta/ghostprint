// Ghostprint i18n — PT-BR / EN
const DICT = {
  pt: {
    'a11y.skip': 'Pular para o conteúdo',
    'nav.how': 'Como funciona', 'nav.defense': 'Defesa', 'nav.privacy': 'Privacidade',
    'hero.eyebrow': 'Laboratório de browser fingerprinting',
    'hero.t1': 'Você não é', 'hero.t2': 'anônimo.',
    'hero.lead': 'Sem cookies, sem login, sem pedir permissão. Em 4 segundos seu navegador entrega uma identidade única — e qualquer site pode lê-la. Veja o que ele está dizendo sobre você.',
    'hero.cta': 'Iniciar varredura', 'hero.cta2': 'Como funciona',
    'hero.f1': 'cookies', 'hero.f2': 'permissões', 'hero.f3': 'sinais coletados', 'hero.f4': 'no seu navegador',
    'hero.tagA': 'SUJEITO: DESCONHECIDO', 'hero.tagC': 'AGUARDANDO VARREDURA', 'hero.tagA2': 'SUJEITO: IDENTIFICADO', 'hero.tagC2': 'DIGITAL CAPTURADA',

    'scan.title': 'Varredura em andamento', 'scan.skip': 'Pular animação',
    'scan.boot': 'iniciando sondas passivas', 'scan.hash': 'calculando hash SHA-256', 'scan.sync': 'consultando base de digitais', 'scan.done': 'identidade construída',
    'scan.blocked': 'bloqueado', 'scan.na': 'indisponível',

    'res.eyebrow': 'Sua identidade fantasma', 'res.title': 'Seu navegador é',
    'res.m1': 'Entropia', 'res.m2': 'Identificável entre', 'res.m3': 'Sinais expostos', 'res.m4': 'Vezes visto',
    'res.bits': 'bits', 'res.browsers': 'navegadores', 'res.local': 'local', 'res.server': 'servidor',
    'res.copy': 'Copiar resultado', 'res.rescan': 'Escanear de novo', 'res.forget': 'Esquecer-me',
    'res.copied': 'Copiado para a área de transferência.', 'res.forgotten': 'Registro apagado. Você foi esquecido.',
    'res.forgetFail': 'Não foi possível apagar no servidor agora. Os dados locais foram removidos.',
    'res.share': 'Meu navegador tem {bits} bits de entropia — identificável entre 1 em {n}. Sem cookies. Teste o seu:',
    'v.unique': 'único.', 'v.rare': 'raro.', 'v.common': 'comum.',

    'ch.newT': 'O teste definitivo',
    'ch.newTxt': 'Abra esta página numa janela anônima (ou limpe todos os cookies) e escaneie de novo. Sem nada salvo no seu navegador, ainda assim saberemos que é você.',
    'ch.newTxtLocal': 'Volte depois e escaneie de novo: sua digital será a mesma. Com o servidor ativo, isso funciona até em janela anônima.',
    'ch.backT': 'Bem-vindo de volta. Você foi reconhecido.',
    'ch.backTxt': 'Esta digital já passou por aqui {n} vezes. Primeira vez: {first}.',
    'ch.ghostT': 'Você limpou tudo. Não adiantou.',
    'ch.ghostTxt': 'Seu navegador não tinha nenhum dado nosso salvo — modo anônimo ou cookies apagados. Mesmo assim reconhecemos você pela digital: {n} visitas desde {first}. É assim que rastreadores te seguem.',

    'dos.eyebrow': 'Motor de inferência', 'dos.t1': 'O que um rastreador', 'dos.t2': 'deduz', 'dos.t3': 'sobre você',
    'dos.lead': 'Nenhum dado pessoal foi pedido. Tudo abaixo foi inferido cruzando sinais técnicos — exatamente como redes de anúncios e antifraude fazem.',
    'dos.conf': 'confiança',

    'sig.eyebrow': 'Evidências', 'sig.t1': 'Os sinais que', 'sig.t2': 'te entregam',
    'f.all': 'Todos', 'f.hardware': 'Hardware', 'f.software': 'Software', 'f.locale': 'Local', 'f.privacy': 'Privacidade',
    'sig.shared': '{p}% dos visitantes compartilham', 'sig.random': 'aleatorizado', 'sig.none': 'nenhuma',

    'how.eyebrow': 'Como funciona', 'how.t1': 'Cookies são coisa do', 'how.t2': 'passado.',
    'how.lead': 'Bloquear cookies não te torna invisível. Fingerprinting identifica o dispositivo pela forma como ele funciona — e não deixa nada salvo para você apagar.',
    'how.s1t': 'Coleta silenciosa', 'how.s1d': 'APIs comuns do navegador revelam GPU, fontes instaladas, fuso, idiomas, teclado e como seu hardware desenha pixels e processa áudio.',
    'how.s2t': 'Entropia somada', 'how.s2d': 'Cada sinal sozinho é comum. Juntos, os bits se multiplicam: 33 bits bastam para distinguir cada pessoa do planeta.',
    'how.s3t': 'Identidade persistente', 'how.s3d': 'O hash resultante sobrevive a limpeza de cookies, janelas anônimas e VPNs. Você leva sua digital para todo site que visita.',

    'def.eyebrow': 'Defesa', 'def.t1': 'Como', 'def.t2': 'desaparecer', 'def.t3': 'na multidão',
    'def.lead': 'O paradoxo: cada extensão de privacidade extra te deixa mais raro. A defesa real é parecer igual a todo mundo — ou embaralhar os sinais a cada visita.',
    'def.score': 'Índice de blindagem',
    'tip1.t': 'Tor Browser', 'tip1.d': 'Todos os usuários parecem idênticos: mesma janela, mesmas fontes, mesmo canvas. A multidão é a camuflagem.',
    'tip2.t': 'Brave · Farbling', 'tip2.d': 'Injeta ruído imperceptível em canvas, áudio e WebGL. Sua digital muda a cada sessão e a cada site.',
    'tip3.t': 'Firefox · resistFingerprinting', 'tip3.d': 'Ative privacy.resistFingerprinting em about:config: padroniza fuso, fontes, tela e user-agent.',
    'tip4.t': 'Menos é mais', 'tip4.d': 'Fontes raras, extensões exóticas e configurações únicas são combustível. Padrão de fábrica é anonimato.',

    'priv.eyebrow': 'Transparência', 'priv.t1': 'Feito por quem', 'priv.t2': 'defende',
    'priv.l1': 'Todas as sondas rodam no seu navegador. Os valores brutos nunca saem do seu dispositivo.',
    'priv.l2': 'O servidor recebe apenas hashes SHA-256, que ainda são re-assinados com HMAC e um segredo do servidor.',
    'priv.l3': 'Sem IP, sem cookies, sem analytics de terceiros. Política CSP estrita.',
    'priv.l4': 'Botão "Esquecer-me" apaga seu registro na hora (LGPD, art. 18).',
    'foot.by': 'Projetado e construído por', 'foot.note': 'Projeto educacional de segurança · Full Stack & Cybersecurity',

    // signals
    's.gpu': 'GPU', 's.gpu.d': 'O WebGL expõe o modelo exato da sua placa de vídeo e driver.',
    's.cpu': 'Processador e memória', 's.cpu.d': 'Núcleos lógicos e faixa de RAM diferenciam máquinas parecidas.',
    's.screen': 'Tela', 's.screen.d': 'Resolução, área útil e densidade de pixels — inclusive se há mais de um monitor.',
    's.display': 'Capacidades de cor', 's.display.d': 'HDR, gama P3 e profundidade de cor indicam a qualidade do monitor.',
    's.input': 'Entrada', 's.input.d': 'Pontos de toque e tipo de ponteiro separam notebooks touch, tablets e desktops.',
    's.battery': 'Bateria', 's.battery.d': 'Nível e carregamento: muda pouco entre sites abertos ao mesmo tempo, ligando-os.',
    's.browser': 'Navegador', 's.browser.d': 'Marca, versão completa e motor de renderização.',
    's.os': 'Sistema (Client Hints)', 's.os.d': 'O user-agent é congelado, mas os Client Hints revelam a versão real do sistema e a arquitetura.',
    's.canvas': 'Canvas', 's.canvas.d': 'O mesmo desenho gera pixels diferentes em cada combinação de GPU, driver, fonte e antialiasing.',
    's.webgl': 'Parâmetros WebGL', 's.webgl.d': 'Limites de textura e extensões suportadas formam uma assinatura do driver.',
    's.audio': 'Áudio', 's.audio.d': 'Um sinal processado offline sai com variações mínimas e estáveis por dispositivo.',
    's.fonts': 'Fontes instaladas', 's.fonts.d': 'Cada app instalado (Office, Adobe, IDEs) deixa fontes. Medimos larguras de texto para detectá-las.',
    's.math': 'Motor matemático', 's.math.d': 'Diferenças de precisão em funções trigonométricas revelam o motor JavaScript.',
    's.codecs': 'Codecs de mídia', 's.codecs.d': 'Formatos de vídeo e áudio suportados variam por sistema e licença.',
    's.voices': 'Vozes de síntese', 's.voices.d': 'Pacotes de voz instalados revelam idiomas do sistema operacional.',
    's.storage': 'Cota de armazenamento', 's.storage.d': 'A cota é proporcional ao disco: permite estimar o tamanho do seu SSD.',
    's.prefs': 'Preferências visuais', 's.prefs.d': 'Modo escuro, movimento reduzido e contraste são escolhas pessoais visíveis.',
    's.timezone': 'Fuso horário', 's.timezone.d': 'Localiza você por região, mesmo atrás de uma VPN.',
    's.languages': 'Idiomas', 's.languages.d': 'A ordem dos idiomas preferidos é surpreendentemente individual.',
    's.keyboard': 'Layout do teclado', 's.keyboard.d': 'O mapa de teclas revela o layout físico — ABNT2, AZERTY, QWERTZ.',
    's.intl': 'Formatos regionais', 's.intl.d': 'Formato de data, número e calendário do sistema.',
    's.webrtc': 'WebRTC', 's.webrtc.d': 'Pode expor endereços IP locais da sua rede sem nenhuma permissão.',
    's.adblock': 'Bloqueador de anúncios', 's.adblock.d': 'Detectável por iscas no DOM — e vira mais um bit de identificação.',
    's.tracking': 'Sinais de privacidade', 's.tracking.d': 'Do Not Track, Global Privacy Control e cookies: ironicamente, também identificam.',

    // values
    'val.yes': 'sim', 'val.no': 'não', 'val.charging': 'carregando', 'val.discharging': 'na bateria',
    'val.detected': 'detectado', 'val.notDetected': 'não detectado', 'val.dark': 'escuro', 'val.light': 'claro',
    'val.reduced': 'movimento reduzido', 'val.threads': '{n} threads', 'val.multi': 'múltiplos monitores',
    'val.mdns': 'protegido por mDNS', 'val.noIp': 'nenhum IP exposto', 'val.unknown': 'desconhecido',
    'val.fontsN': '{n} de {t} fontes testadas',

    // inference
    'inf.device': 'Dispositivo', 'inf.machine': 'Perfil da máquina', 'inf.display': 'Configuração de tela',
    'inf.location': 'Localização provável', 'inf.langs': 'Idiomas', 'inf.keyboard': 'Teclado',
    'inf.persona': 'Perfil profissional', 'inf.habits': 'Hábitos', 'inf.power': 'Energia', 'inf.network': 'Rede', 'inf.storage': 'Armazenamento',
    'inf.uaLie': 'Seu user-agent mente: diz "{ua}", mas os Client Hints revelam {real}.',
    'inf.mWorkstation': 'Estação de trabalho de alto desempenho', 'inf.mGamer': 'Máquina gamer / criação de conteúdo',
    'inf.mApple': 'Mac com Apple Silicon', 'inf.mOffice': 'Notebook de uso geral', 'inf.mMobile': 'Smartphone ou tablet', 'inf.mMid': 'Computador intermediário',
    'inf.mDetail': '{threads} threads, {mem} de RAM, GPU {gpu}',
    'inf.multi': 'Usa mais de um monitor', 'inf.hdr': 'tela HDR', 'inf.p3': 'gama de cores P3', 'inf.hidpi': 'tela de alta densidade',
    'inf.region': 'Região de {city}', 'inf.regionNote': 'Fuso {tz} (UTC{off}). VPNs não escondem isso.',
    'inf.speaks': 'Fala {list}', 'inf.primary': 'Idioma principal: {lang}',
    'inf.kbAbnt': 'Teclado brasileiro ABNT2 (tem a tecla Ç)', 'inf.kbAzerty': 'Teclado AZERTY (França/Bélgica)', 'inf.kbQwertz': 'Teclado QWERTZ (Alemanha/Europa Central)',
    'inf.kbEs': 'Teclado espanhol (tem a tecla Ñ)', 'inf.kbUs': 'Teclado QWERTY padrão americano', 'inf.kbOther': 'Layout {k}',
    'inf.dev': 'Provável desenvolvedor de software', 'inf.devNote': 'Fontes de programação instaladas: {f}.',
    'inf.designer': 'Provável designer ou criativo', 'inf.designerNote': 'Fontes da Adobe Creative Cloud detectadas: {f}.',
    'inf.office': 'Usuário do Microsoft 365', 'inf.officeNote': 'A fonte Aptos só chega com o Office recente.',
    'inf.linux': 'Usuário de Linux', 'inf.generic': 'Nenhuma pista profissional forte — o que é bom.',
    'inf.night': 'Navegando de madrugada ({time} local)', 'inf.morning': 'Navegando de manhã ({time} local)',
    'inf.workday': 'Em horário comercial ({time} local)', 'inf.evening': 'Navegando à noite ({time} local)',
    'inf.darkmode': 'prefere modo escuro', 'inf.lightmode': 'prefere modo claro', 'inf.motion': 'ativou movimento reduzido',
    'inf.battery': 'Na bateria com {lvl}% — longe da tomada', 'inf.charging': 'Conectado na tomada, {lvl}% de carga',
    'inf.batNote': 'Bateria presente: é um notebook ou dispositivo móvel.',
    'inf.net': 'Conexão {type}, ~{down} Mbps, latência ~{rtt} ms',
    'inf.ipLeak': 'IP local exposto: {ip}', 'inf.ipSafe': 'IP local protegido por mDNS',
    'inf.disk': 'SSD de aproximadamente {size}', 'inf.diskNote': 'Estimado pela cota de armazenamento do navegador.',
    'inf.privacyAware': 'Preocupado com privacidade', 'inf.privacyNote': 'Bloqueador de anúncios e/ou sinal de privacidade ativos.',

    // audit
    'au.canvasGood': 'Canvas aleatorizado', 'au.canvasGoodD': 'Seu navegador injeta ruído — a digital muda a cada leitura.',
    'au.canvasBad': 'Canvas exposto', 'au.canvasBadD': 'O desenho é estável e identifica seu hardware.',
    'au.adGood': 'Bloqueador ativo', 'au.adGoodD': 'Scripts de rastreamento conhecidos são barrados.',
    'au.adBad': 'Sem bloqueador', 'au.adBadD': 'Scripts de fingerprinting de terceiros rodam livremente.',
    'au.gpcGood': 'Sinal de privacidade enviado', 'au.gpcGoodD': 'GPC/DNT pedem aos sites que não te vendam.',
    'au.gpcBad': 'Sem GPC/DNT', 'au.gpcBadD': 'Nenhum pedido legal de não rastreamento é enviado.',
    'au.fontsBad': '{n} fontes detectáveis', 'au.fontsBadD': 'Lista de fontes é um dos sinais mais identificáveis.',
    'au.fontsGood': 'Fontes padronizadas', 'au.fontsGoodD': 'Poucas fontes visíveis: você se mistura à multidão.',
    'au.rtcBad': 'WebRTC vaza IP local', 'au.rtcBadD': 'Desative WebRTC ou use a política de IP público apenas.',
    'au.rtcGood': 'WebRTC protegido', 'au.rtcGoodD': 'Nenhum IP local real foi exposto.',
    'au.chBad': 'Client Hints detalhados', 'au.chBadD': 'Versão exata do sistema e arquitetura entregues a qualquer site.',
    'au.chGood': 'Client Hints limitados', 'au.chGoodD': 'Seu navegador não entrega detalhes extras do sistema.',
    'au.batBad': 'API de bateria exposta', 'au.batBadD': 'Permite correlacionar abas e sites abertos ao mesmo tempo.',
    'au.batGood': 'Bateria oculta', 'au.batGoodD': 'A API de bateria não está disponível.',
    'au.uniqBad': 'Digital única', 'au.uniqBadD': 'Com {bits} bits você é rastreável entre bilhões.',
    'au.uniqGood': 'Digital comum', 'au.uniqGoodD': 'Sua combinação de sinais é compartilhada por muitos.',

    'err.scan': 'Algo deu errado na varredura. Tente novamente.',
  },
  en: {
    'a11y.skip': 'Skip to content',
    'nav.how': 'How it works', 'nav.defense': 'Defense', 'nav.privacy': 'Privacy',
    'hero.eyebrow': 'Browser fingerprinting lab',
    'hero.t1': 'You are not', 'hero.t2': 'anonymous.',
    'hero.lead': 'No cookies, no login, no permission prompts. In 4 seconds your browser hands over a unique identity — and any website can read it. See what it is saying about you.',
    'hero.cta': 'Run the scan', 'hero.cta2': 'How it works',
    'hero.f1': 'cookies', 'hero.f2': 'permissions', 'hero.f3': 'signals collected', 'hero.f4': 'in your browser',
    'hero.tagA': 'SUBJECT: UNKNOWN', 'hero.tagC': 'AWAITING SCAN', 'hero.tagA2': 'SUBJECT: IDENTIFIED', 'hero.tagC2': 'FINGERPRINT CAPTURED',

    'scan.title': 'Scan in progress', 'scan.skip': 'Skip animation',
    'scan.boot': 'booting passive probes', 'scan.hash': 'computing SHA-256 hash', 'scan.sync': 'querying fingerprint database', 'scan.done': 'identity assembled',
    'scan.blocked': 'blocked', 'scan.na': 'unavailable',

    'res.eyebrow': 'Your ghost identity', 'res.title': 'Your browser is',
    'res.m1': 'Entropy', 'res.m2': 'Identifiable among', 'res.m3': 'Signals exposed', 'res.m4': 'Times seen',
    'res.bits': 'bits', 'res.browsers': 'browsers', 'res.local': 'local', 'res.server': 'server',
    'res.copy': 'Copy result', 'res.rescan': 'Scan again', 'res.forget': 'Forget me',
    'res.copied': 'Copied to clipboard.', 'res.forgotten': 'Record deleted. You have been forgotten.',
    'res.forgetFail': 'Could not delete on the server right now. Local data was removed.',
    'res.share': 'My browser carries {bits} bits of entropy — identifiable as 1 in {n}. No cookies. Test yours:',
    'v.unique': 'unique.', 'v.rare': 'rare.', 'v.common': 'common.',

    'ch.newT': 'The ultimate test',
    'ch.newTxt': 'Open this page in a private window (or wipe every cookie) and scan again. With nothing stored in your browser, we will still know it is you.',
    'ch.newTxtLocal': 'Come back later and scan again: your fingerprint will be the same. With the server enabled, this works even in a private window.',
    'ch.backT': 'Welcome back. You have been recognized.',
    'ch.backTxt': 'This fingerprint has been here {n} times. First seen: {first}.',
    'ch.ghostT': 'You wiped everything. It did not matter.',
    'ch.ghostTxt': 'Your browser had none of our data stored — private mode or cleared cookies. We still recognized you by your fingerprint: {n} visits since {first}. This is how trackers follow you.',

    'dos.eyebrow': 'Inference engine', 'dos.t1': 'What a tracker', 'dos.t2': 'infers', 'dos.t3': 'about you',
    'dos.lead': 'No personal data was requested. Everything below was inferred by cross-referencing technical signals — exactly how ad networks and anti-fraud systems do it.',
    'dos.conf': 'confidence',

    'sig.eyebrow': 'Evidence', 'sig.t1': 'The signals that', 'sig.t2': 'give you away',
    'f.all': 'All', 'f.hardware': 'Hardware', 'f.software': 'Software', 'f.locale': 'Locale', 'f.privacy': 'Privacy',
    'sig.shared': '{p}% of visitors share this', 'sig.random': 'randomized', 'sig.none': 'none',

    'how.eyebrow': 'How it works', 'how.t1': 'Cookies are a thing of the', 'how.t2': 'past.',
    'how.lead': 'Blocking cookies does not make you invisible. Fingerprinting identifies the device by how it behaves — and leaves nothing behind for you to delete.',
    'how.s1t': 'Silent collection', 'how.s1d': 'Ordinary browser APIs reveal your GPU, installed fonts, timezone, languages, keyboard and how your hardware draws pixels and processes audio.',
    'how.s2t': 'Entropy adds up', 'how.s2d': 'Each signal alone is common. Together the bits multiply: 33 bits are enough to single out every person on Earth.',
    'how.s3t': 'Persistent identity', 'how.s3d': 'The resulting hash survives cookie wipes, private windows and VPNs. You carry your fingerprint to every site you visit.',

    'def.eyebrow': 'Defense', 'def.t1': 'How to', 'def.t2': 'disappear', 'def.t3': 'into the crowd',
    'def.lead': 'The paradox: every extra privacy extension makes you rarer. Real defense means looking like everyone else — or scrambling your signals on every visit.',
    'def.score': 'Hardening index',
    'tip1.t': 'Tor Browser', 'tip1.d': 'Every user looks identical: same window, same fonts, same canvas. The crowd is the camouflage.',
    'tip2.t': 'Brave · Farbling', 'tip2.d': 'Injects imperceptible noise into canvas, audio and WebGL. Your fingerprint changes per session and per site.',
    'tip3.t': 'Firefox · resistFingerprinting', 'tip3.d': 'Enable privacy.resistFingerprinting in about:config: it standardizes timezone, fonts, screen and user agent.',
    'tip4.t': 'Less is more', 'tip4.d': 'Rare fonts, exotic extensions and unique settings are fuel. Factory defaults are anonymity.',

    'priv.eyebrow': 'Transparency', 'priv.t1': 'Built by someone who', 'priv.t2': 'defends',
    'priv.l1': 'Every probe runs in your browser. Raw values never leave your device.',
    'priv.l2': 'The server only receives SHA-256 hashes, which are re-signed with HMAC and a server-side secret.',
    'priv.l3': 'No IP logging, no cookies, no third-party analytics. Strict CSP.',
    'priv.l4': 'The "Forget me" button deletes your record instantly (GDPR / LGPD).',
    'foot.by': 'Designed and built by', 'foot.note': 'Educational security project · Full Stack & Cybersecurity',

    's.gpu': 'GPU', 's.gpu.d': 'WebGL exposes the exact model of your graphics card and driver.',
    's.cpu': 'CPU and memory', 's.cpu.d': 'Logical cores and RAM bucket tell similar machines apart.',
    's.screen': 'Screen', 's.screen.d': 'Resolution, usable area and pixel density — including whether you use more than one monitor.',
    's.display': 'Color capabilities', 's.display.d': 'HDR, P3 gamut and color depth reveal the quality of your display.',
    's.input': 'Input', 's.input.d': 'Touch points and pointer type separate touch laptops, tablets and desktops.',
    's.battery': 'Battery', 's.battery.d': 'Level and charging state barely differ across tabs open at the same time, linking them.',
    's.browser': 'Browser', 's.browser.d': 'Brand, full version and rendering engine.',
    's.os': 'System (Client Hints)', 's.os.d': 'The user agent is frozen, but Client Hints reveal the real OS version and architecture.',
    's.canvas': 'Canvas', 's.canvas.d': 'The same drawing yields different pixels on every mix of GPU, driver, font and antialiasing.',
    's.webgl': 'WebGL parameters', 's.webgl.d': 'Texture limits and supported extensions form a driver signature.',
    's.audio': 'Audio', 's.audio.d': 'An offline-processed signal comes out with tiny, stable variations per device.',
    's.fonts': 'Installed fonts', 's.fonts.d': 'Every installed app (Office, Adobe, IDEs) leaves fonts behind. We measure text widths to detect them.',
    's.math': 'Math engine', 's.math.d': 'Precision differences in trigonometric functions reveal the JavaScript engine.',
    's.codecs': 'Media codecs', 's.codecs.d': 'Supported video and audio formats vary by OS and licensing.',
    's.voices': 'Speech voices', 's.voices.d': 'Installed voice packs reveal the languages of your operating system.',
    's.storage': 'Storage quota', 's.storage.d': 'The quota is proportional to your disk: it lets us estimate your SSD size.',
    's.prefs': 'Visual preferences', 's.prefs.d': 'Dark mode, reduced motion and contrast are visible personal choices.',
    's.timezone': 'Timezone', 's.timezone.d': 'Places you in a region, even behind a VPN.',
    's.languages': 'Languages', 's.languages.d': 'The order of your preferred languages is surprisingly personal.',
    's.keyboard': 'Keyboard layout', 's.keyboard.d': 'The key map reveals the physical layout — ABNT2, AZERTY, QWERTZ.',
    's.intl': 'Regional formats', 's.intl.d': 'System date, number and calendar formatting.',
    's.webrtc': 'WebRTC', 's.webrtc.d': 'May expose local network IP addresses without any permission.',
    's.adblock': 'Ad blocker', 's.adblock.d': 'Detectable with DOM bait — and becomes one more identifying bit.',
    's.tracking': 'Privacy signals', 's.tracking.d': 'Do Not Track, Global Privacy Control and cookies: ironically, they identify you too.',

    'val.yes': 'yes', 'val.no': 'no', 'val.charging': 'charging', 'val.discharging': 'on battery',
    'val.detected': 'detected', 'val.notDetected': 'not detected', 'val.dark': 'dark', 'val.light': 'light',
    'val.reduced': 'reduced motion', 'val.threads': '{n} threads', 'val.multi': 'multiple monitors',
    'val.mdns': 'protected by mDNS', 'val.noIp': 'no IP exposed', 'val.unknown': 'unknown',
    'val.fontsN': '{n} of {t} fonts tested',

    'inf.device': 'Device', 'inf.machine': 'Machine profile', 'inf.display': 'Display setup',
    'inf.location': 'Probable location', 'inf.langs': 'Languages', 'inf.keyboard': 'Keyboard',
    'inf.persona': 'Professional profile', 'inf.habits': 'Habits', 'inf.power': 'Power', 'inf.network': 'Network', 'inf.storage': 'Storage',
    'inf.uaLie': 'Your user agent lies: it says "{ua}", but Client Hints reveal {real}.',
    'inf.mWorkstation': 'High-performance workstation', 'inf.mGamer': 'Gaming / content-creation rig',
    'inf.mApple': 'Apple Silicon Mac', 'inf.mOffice': 'General-purpose laptop', 'inf.mMobile': 'Smartphone or tablet', 'inf.mMid': 'Mid-range computer',
    'inf.mDetail': '{threads} threads, {mem} RAM, {gpu} GPU',
    'inf.multi': 'Uses more than one monitor', 'inf.hdr': 'HDR display', 'inf.p3': 'P3 color gamut', 'inf.hidpi': 'high-density display',
    'inf.region': '{city} region', 'inf.regionNote': 'Timezone {tz} (UTC{off}). VPNs do not hide this.',
    'inf.speaks': 'Speaks {list}', 'inf.primary': 'Primary language: {lang}',
    'inf.kbAbnt': 'Brazilian ABNT2 keyboard (has a Ç key)', 'inf.kbAzerty': 'AZERTY keyboard (France/Belgium)', 'inf.kbQwertz': 'QWERTZ keyboard (Germany/Central Europe)',
    'inf.kbEs': 'Spanish keyboard (has an Ñ key)', 'inf.kbUs': 'Standard US QWERTY keyboard', 'inf.kbOther': '{k} layout',
    'inf.dev': 'Likely a software developer', 'inf.devNote': 'Programming fonts installed: {f}.',
    'inf.designer': 'Likely a designer or creative', 'inf.designerNote': 'Adobe Creative Cloud fonts detected: {f}.',
    'inf.office': 'Microsoft 365 user', 'inf.officeNote': 'The Aptos font only ships with recent Office.',
    'inf.linux': 'Linux user', 'inf.generic': 'No strong professional clues — which is good.',
    'inf.night': 'Browsing in the middle of the night ({time} local)', 'inf.morning': 'Browsing in the morning ({time} local)',
    'inf.workday': 'During business hours ({time} local)', 'inf.evening': 'Browsing in the evening ({time} local)',
    'inf.darkmode': 'prefers dark mode', 'inf.lightmode': 'prefers light mode', 'inf.motion': 'enabled reduced motion',
    'inf.battery': 'On battery at {lvl}% — away from a charger', 'inf.charging': 'Plugged in, {lvl}% charged',
    'inf.batNote': 'A battery is present: this is a laptop or mobile device.',
    'inf.net': '{type} connection, ~{down} Mbps, ~{rtt} ms latency',
    'inf.ipLeak': 'Local IP exposed: {ip}', 'inf.ipSafe': 'Local IP protected by mDNS',
    'inf.disk': 'Roughly a {size} SSD', 'inf.diskNote': 'Estimated from the browser storage quota.',
    'inf.privacyAware': 'Privacy-conscious', 'inf.privacyNote': 'Ad blocker and/or privacy signal enabled.',

    'au.canvasGood': 'Canvas randomized', 'au.canvasGoodD': 'Your browser injects noise — the fingerprint changes on every read.',
    'au.canvasBad': 'Canvas exposed', 'au.canvasBadD': 'The drawing is stable and identifies your hardware.',
    'au.adGood': 'Blocker active', 'au.adGoodD': 'Known tracking scripts are stopped.',
    'au.adBad': 'No blocker', 'au.adBadD': 'Third-party fingerprinting scripts run freely.',
    'au.gpcGood': 'Privacy signal sent', 'au.gpcGoodD': 'GPC/DNT ask sites not to sell your data.',
    'au.gpcBad': 'No GPC/DNT', 'au.gpcBadD': 'No legal do-not-track request is sent.',
    'au.fontsBad': '{n} detectable fonts', 'au.fontsBadD': 'Font lists are among the most identifying signals.',
    'au.fontsGood': 'Standardized fonts', 'au.fontsGoodD': 'Few visible fonts: you blend into the crowd.',
    'au.rtcBad': 'WebRTC leaks local IP', 'au.rtcBadD': 'Disable WebRTC or force the public-IP-only policy.',
    'au.rtcGood': 'WebRTC protected', 'au.rtcGoodD': 'No real local IP was exposed.',
    'au.chBad': 'Detailed Client Hints', 'au.chBadD': 'Exact OS version and architecture handed to any site.',
    'au.chGood': 'Limited Client Hints', 'au.chGoodD': 'Your browser does not hand out extra system details.',
    'au.batBad': 'Battery API exposed', 'au.batBadD': 'Lets sites correlate tabs open at the same time.',
    'au.batGood': 'Battery hidden', 'au.batGoodD': 'The battery API is not available.',
    'au.uniqBad': 'Unique fingerprint', 'au.uniqBadD': 'At {bits} bits you are trackable among billions.',
    'au.uniqGood': 'Common fingerprint', 'au.uniqGoodD': 'Your combination of signals is shared by many.',

    'err.scan': 'Something went wrong during the scan. Please try again.',
  },
};

const KEY = 'gp.lang';
let lang = (() => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'pt' || saved === 'en') return saved;
  } catch { /* storage blocked */ }
  return (navigator.language || 'en').toLowerCase().startsWith('pt') ? 'pt' : 'en';
})();

export const getLang = () => lang;
export const locale = () => (lang === 'pt' ? 'pt-BR' : 'en-US');

export function t(key, vars) {
  let s = DICT[lang][key] ?? DICT.en[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

export function applyI18n(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.title = lang === 'pt' ? 'Ghostprint · Você não é anônimo' : 'Ghostprint · You are not anonymous';
}

export function setLang(next) {
  if (next !== 'pt' && next !== 'en' || next === lang) return;
  lang = next;
  try { localStorage.setItem(KEY, next); } catch { /* ignore */ }
  applyI18n();
  document.dispatchEvent(new CustomEvent('langchange', { detail: next }));
}
