import type { LocaleContent } from "./types";

export const pt: LocaleContent = {
  homeTitle: "TikDrop — Baixar vídeo e áudio público do TikTok",
  homeDescription: "Salve conteúdo público do TikTok que você tem autorização para baixar, sem cadastro. Vídeo MP4, áudio MP3 e fotos em uma interface clara e privada.",
  heroTitle: "Guarde o que inspira você. Sem perder o fio.",
  heroLead: "Cole um link público do TikTok e escolha um formato disponível. Sem contas, senhas ou promessas falsas: mostramos apenas arquivos que um provedor realmente devolve.",
  sections: [
    { title: "Download simples, com permissão", paragraphs: [
      "TikDrop foi criado para salvar suas próprias publicações, materiais com licença aberta ou conteúdo que o criador autorizou você a guardar. Copie o endereço no botão Compartilhar do TikTok, cole no campo e escolha vídeo, áudio ou fotos. O servidor verifica o link, consulta os provedores em ordem e apresenta somente os formatos realmente recebidos.",
      "Você não precisa criar conta, informar senha ou instalar extensões. Se um vídeo for privado, pertencer a uma conta restrita ou nenhum provedor oferecer o arquivo, você verá um erro explicativo. Isso é melhor do que um botão sem destino ou uma promessa de download inexistente." ] },
    { title: "Guia rápido para Android, iPhone e PC", paragraphs: [
      "No Android, abra o TikTok, toque em Compartilhar e escolha Copiar link. Volte ao TikDrop, cole o endereço e toque em Baixar. O progresso aparece dentro de cada botão. Ao terminar, o navegador salva o arquivo na pasta de downloads, onde pode ser aberto pelo gerenciador de arquivos. No Windows, macOS ou Linux, o processo é igual e o arquivo vai para a pasta configurada no navegador.",
      "No iPhone ou iPad, copie o link da mesma forma. Depois de preparar o arquivo, o TikDrop pode oferecer Compartilhar / salvar quando o navegador permite. Escolha Salvar em Arquivos na folha do sistema. Não há pop-up nem instalação. Se o Safari não oferecer essa ação, use o download normal e confira a pasta Downloads no app Arquivos." ] },
    { title: "Quais formatos podem aparecer", paragraphs: [
      "Nos vídeos, o cartão pode mostrar MP4 HD e uma versão normal. A disponibilidade depende do provedor e da publicação: nem todo link tem variante HD. Para áudio, o botão MP3 só aparece quando uma faixa é recebida. Nas publicações de fotos, cada imagem tem seu próprio botão e progresso, para que você salve apenas o necessário.",
      "O TikDrop não converte arquivos no dispositivo nem inventa uma versão sem marca d’água. O parser rejeita links identificados como marca d’água, exceto quando o provedor os descreve explicitamente como sem marca. Se um provedor mudar sua resposta, um formato pode desaparecer até ficar disponível novamente." ] },
    { title: "Privacidade prática e limites técnicos", paragraphs: [
      "A resolução acontece no servidor, nunca diretamente do navegador para os provedores. Guardamos temporariamente os metadados necessários para manter o download funcionando por noventa minutos. O histórico visível das últimas dez operações fica no armazenamento local do dispositivo e pode ser apagado a qualquer momento. Não pedimos e-mail, nome, senha ou login.",
      "Há um limite de vinte solicitações por IP por minuto para reduzir abusos. Provedores externos podem bloquear automação, mudar páginas ou parar de responder. O TikDrop registra a saúde dos serviços e tenta alternativas em ordem, mas não garante disponibilidade contínua. Não contornamos controles de acesso, proteções ou restrições técnicas." ] },
    { title: "Direitos, atribuição e solução de problemas", paragraphs: [
      "Baixar não transfere a titularidade de uma obra. Antes de reutilizar, verifique a licença, peça permissão e preserve a atribuição ao criador. Não use o TikDrop para remover créditos, fingir ser outra pessoa ou redistribuir conteúdo privado. O TikDrop não é afiliado ao TikTok nem à ByteDance, e os arquivos não ficam hospedados permanentemente em nossos servidores.",
      "Se houver erro, confira se o link começa com tiktok.com e se a publicação continua pública. Links curtos vm.tiktok.com e vt.tiktok.com são verificados no servidor antes da extração do identificador. Aguarde um minuto após atingir o limite, resolva novamente um link expirado ou tente mais tarde quando os provedores estiverem fora. Nunca envie senhas ou dados privados ao pedir ajuda." ] },
  ],
  faqs: [
    { question: "Preciso de cadastro para usar o TikDrop?", answer: "Não. Não há contas, senhas ou login. Você só precisa do link de uma publicação pública e autorização para salvá-la." },
    { question: "Posso baixar vídeos privados?", answer: "Não. O TikDrop não acessa conteúdo privado nem contorna controles de acesso. Provedores podem rejeitar publicações que deixaram de ser públicas." },
    { question: "Onde meu histórico fica salvo?", answer: "As últimas dez operações ficam no armazenamento local do navegador. Não é um histórico de conta e pode ser apagado com um botão." },
    { question: "Por que a opção HD não aparece?", answer: "HD aparece somente quando um provedor devolve um link HD válido. Não geramos nem prometemos uma qualidade indisponível." },
    { question: "Como salvar um arquivo no iPhone?", answer: "Prepare o download e, quando disponível, toque em Compartilhar / salvar. Escolha Salvar em Arquivos. Você também pode tentar o download normal do Safari." },
    { question: "Posso baixar somente o áudio?", answer: "Sim, quando a publicação e o provedor oferecem uma faixa. Escolha Áudio antes de resolver o link e use o botão MP3 exibido." },
    { question: "O que significa erro de provedores fora do ar?", answer: "Nenhum serviço devolveu o formato solicitado. Pode ser temporário ou uma limitação do provedor; não é motivo para contornar restrições." },
    { question: "Posso republicar um arquivo baixado?", answer: "Somente se a licença ou o titular permitir. Preserve a atribuição e respeite os direitos do criador. Baixar não concede permissão de redistribuição." },
  ],
  audio: { title: "Baixar áudio público do TikTok em MP3", description: "Salve áudio disponível de publicações públicas do TikTok que você tem direito de guardar, sem cadastro.", intro: "Cole o link, escolha Áudio e aguarde o servidor confirmar uma faixa real. Não geramos áudio quando o provedor não o devolve." },
  stories: { title: "Salvar stories públicos do TikTok", description: "Verifique e salve stories públicos do TikTok com autorização, sem acessar perfis privados.", intro: "Stories só podem ser resolvidos enquanto estão públicos e disponíveis. Copie o link direto; não tente acessar conteúdo restrito." },
  profile: { title: "Explorar publicações de um perfil público", description: "Encontre publicações visíveis de um usuário público do TikTok e abra o link que quiser resolver.", intro: "Digite um usuário público para listar publicações devolvidas pelo provedor. Não mostramos perfis privados nem publicações protegidas." },
  blogTitle: "Guias para baixar com critério", blogDescription: "Conselhos práticos sobre formatos, privacidade, permissões e solução de problemas em downloads públicos do TikTok.",
  articles: [
    { slug: "salvar-videos-celular", title: "Como salvar seus vídeos do TikTok no celular", excerpt: "Copie o link correto e encontre o arquivo no Android ou iPhone.", paragraphs: [
      "Comece com uma publicação própria ou material que você pode salvar. No TikTok, abra Compartilhar e escolha Copiar link. Evite copiar comentários ou endereços de perfil quando precisa de uma publicação específica. O TikDrop aceita links normais e curtos.",
      "No Android, os downloads costumam aparecer na pasta Downloads. No iPhone, Compartilhar / salvar permite escolher Salvar em Arquivos quando o navegador permite. Caso contrário, confira Downloads no Arquivos. Arquivos grandes precisam de conexão estável e espaço livre.",
      "Se o progresso parar, não toque em todos os botões repetidamente. Aguarde a operação terminar e use Tentar novamente. Resolva o link novamente depois de noventa minutos, pois links temporários do provedor podem expirar." ] },
    { slug: "mp4-hd-ou-mp3", title: "MP4 HD, MP4 normal ou MP3: qual escolher", excerpt: "Diferenças de qualidade, tamanho e disponibilidade para escolher o formato.", paragraphs: [
      "MP4 HD é útil quando você precisa de mais detalhe e o provedor oferece essa variante. Normalmente ocupa mais espaço. MP4 normal pode bastar para revisar uma referência, compartilhar um rascunho autorizado ou economizar dados. A falta de HD não é algo que o TikDrop possa inventar.",
      "MP3 contém apenas a faixa de áudio recebida. É útil para ouvir uma gravação própria ou som licenciado, mas não concede direitos de sincronização ou uso comercial. Verifique sempre as condições do som e do vídeo original.",
      "Em publicações de fotos, cada imagem é baixada separadamente. Assim você guarda só o necessário e evita um arquivo compactado desnecessário. Os botões mostram progresso real quando o servidor recebe o tamanho do arquivo." ] },
    { slug: "permissao-e-atribuicao", title: "Baixar não é o mesmo que ter permissão", excerpt: "O que verificar antes de reutilizar e como manter o crédito do criador.", paragraphs: [
      "Uma publicação visível não equivale a licença livre. Antes de editar, publicar ou usar uma gravação em um projeto, verifique a licença ou peça autorização ao titular. Guarde uma cópia da conversa ou das condições que permitem o uso.",
      "A atribuição deve ser clara e adequada ao meio. Inclua o nome do criador e um link para a publicação original quando possível. Não remova créditos nem apresente o trabalho de outra pessoa como seu. Condições comerciais podem ser diferentes das pessoais.",
      "O TikDrop é limitado a conteúdo público e não contorna proteções. Se um titular retirar uma obra ou mudar sua visibilidade, respeite a decisão. Pedidos de remoção devem usar os canais legais publicados, sem senhas ou documentos desnecessários." ] },
  ],
};
