// Textos legais — fonte única usada pelo app (modal) e pelas páginas termos.html / privacidade.html.
// Atualize LEGAL_ATUALIZADO sempre que mudar algo aqui.
const LEGAL_ATUALIZADO = 'novembro de 2026';
const LEGAL_CONTATO = 'joandersantos@outlook.com';

const TERMOS = {
  titulo: 'Termos de uso',
  resumo: 'Em resumo: o Gestor de Eventos é uma ferramenta de organização. Os dados são seus e ficam com você. Não garantimos resultado de negócio, e você pode pedir reembolso em 7 dias.',
  secoes: [
    { t: '1. Quem oferece o serviço', ps: [
      'O Gestor de Eventos é oferecido por Joander Rafael do Santos, pessoa física inscrita no CPF 087.147.286-48, com contato em ' + LEGAL_CONTATO + '. Ao criar uma conta ou usar o aplicativo, você concorda com estes termos.'
    ]},
    { t: '2. O que o serviço faz', ps: [
      'O aplicativo permite organizar eventos, registrar gastos, acompanhar tarefas e visualizar comparações de períodos. É uma ferramenta de apoio à organização: não presta consultoria contábil, financeira, tributária ou jurídica.',
      'Os números apresentados servem para a sua gestão e não substituem escrituração contábil nem documento fiscal.'
    ]},
    { t: '3. Onde seus dados ficam', ps: [
      'As informações que você cadastra são gravadas no seu próprio aparelho e, se você autorizar, copiadas para uma área reservada do aplicativo dentro do seu Google Drive. Não mantemos servidor com os seus eventos, clientes, convidados ou valores.',
      'Por isso, guardar backup é sua responsabilidade. Se você limpar os dados do navegador, trocar de aparelho sem backup, perder o acesso à sua conta Google ou desinstalar o aplicativo, as informações podem ser perdidas de forma definitiva e não temos como recuperá-las. O aplicativo oferece o backup no Google Drive e o botão "Baixar backup" justamente para isso.'
    ]},
    { t: '4. Sua conta', ps: [
      'A entrada é feita pelo seu e-mail: enviamos um link de acesso de uso único e, junto, um código pessoal da sua conta. Não existe senha. Você é responsável por manter seu e-mail e seu código em sigilo e por tudo que for feito a partir deles. É necessário ter 18 anos ou mais.',
      'A conta é de uso individual e pode ser usada em até 3 aparelhos. Para liberar um aparelho que você não usa mais ou trocar seu código, fale com o suporte pelo e-mail abaixo.'
    ]},
    { t: '5. Fase gratuita, planos e pagamento', ps: [
      'Neste momento o Gestor de Eventos está em fase aberta e gratuita: todos os recursos ficam liberados, sem cartão e sem prazo. Se no futuro passarmos a cobrar, avisaremos com pelo menos 30 dias de antecedência, e a agenda que você já cadastrou continua sua, no aparelho e no seu Google Drive.',
      'As regras abaixo valem apenas se planos pagos forem oferecidos.',
      'O teste dura 7 dias e não pede cartão. Depois dele, cadastrar e editar eventos, painel financeiro, comparação de períodos, visão anual e relatório em PDF ficam disponíveis apenas nos planos pagos. Sua agenda já cadastrada continua visível, o Modo Dia D continua funcionando no dia do evento e o backup continua disponível.',
      'O pagamento é processado pela Asaas. Use no pagamento o mesmo e-mail da sua conta: é por ele que o acesso é liberado. Pix e cartão costumam liberar em poucos minutos; boleto, em até 3 dias úteis após o pagamento.',
      'No plano mensal o acesso vale por 1 mês e no anual por 12 meses a partir da confirmação. Se a cobrança escolhida no pagamento for recorrente, ela se repete até você cancelar; se for avulsa, o acesso termina no fim do período pago e você renova quando quiser. Os preços podem mudar; quando mudarem, avisamos com pelo menos 30 dias de antecedência e o novo valor só vale a partir da renovação seguinte.'
    ]},
    { t: '6. Cancelamento e reembolso', ps: [
      'Para cancelar ou pedir reembolso, escreva para ' + LEGAL_CONTATO + ' com o assunto "cancelamento" e o e-mail da sua conta. Não há multa, e o acesso continua até o fim do período já pago.',
      'Nos primeiros 7 dias corridos a partir da contratação você pode desistir e receber o valor de volta integralmente, sem precisar justificar (artigo 49 do Código de Defesa do Consumidor). Depois do cancelamento seus dados continuam com você: o backup e o "Baixar backup" seguem disponíveis.'
    ]},
    { t: '7. Uso adequado', ps: [
      'Não é permitido tentar burlar as travas de acesso, revender ou compartilhar o acesso pago, usar o aplicativo para atividade ilegal, ou cadastrar dados de terceiros sem que você tenha o direito de fazê-lo. Em caso de violação, o acesso pode ser suspenso.'
    ]},
    { t: '8. Sem garantia de resultado', ps: [
      'O aplicativo é fornecido no estado em que se encontra. Não prometemos aumento de faturamento, redução de custo, sucesso de nenhum evento nem ausência de falhas.',
      'O serviço pode ficar temporariamente indisponível por manutenção ou por falha de serviços de terceiros, como o Google, a Asaas ou a hospedagem.'
    ]},
    { t: '9. Limite de responsabilidade', ps: [
      'Nos limites permitidos pela lei brasileira, não respondemos por lucros cessantes, perda de contratos, danos indiretos, prejuízo decorrente de decisão tomada com base nos dados do aplicativo, nem por perda de informação quando você não mantinha backup.',
      'Nossa responsabilidade total fica limitada ao valor que você pagou nos 12 meses anteriores ao fato.'
    ]},
    { t: '10. Mudanças e foro', ps: [
      'Podemos alterar estes termos e avisaremos dentro do aplicativo. Continuar usando depois do aviso significa concordar com a nova versão. Aplica-se a lei brasileira, com foro no domicílio do consumidor.'
    ]}
  ]
};

const PRIVACIDADE = {
  titulo: 'Política de privacidade',
  resumo: 'Em resumo: seus eventos, clientes e valores não passam por servidor nosso. Ficam no seu aparelho e, se você autorizar, no seu Google Drive. Recebemos apenas o necessário para manter sua conta e a cobrança.',
  secoes: [
    { t: '1. Quem controla os dados', ps: [
      'Para os dados da sua conta e da sua assinatura, o controlador é Joander Rafael do Santos, CPF 087.147.286-48, contato ' + LEGAL_CONTATO + '. Não há encarregado de dados designado por se tratar de operação individual de pequeno porte; os pedidos vão direto para esse e-mail.',
      'Para os dados que você cadastra sobre seus clientes, convidados, fornecedores e equipe, o controlador é você. Você decide quais informações inserir, por quanto tempo mantê-las e para que usá-las. Nós apenas fornecemos a ferramenta.'
    ]},
    { t: '2. O que coletamos', ps: [
      'Seu e-mail, para criar e identificar sua conta e enviar o link de acesso. Um código pessoal da conta, gerado por nós. Um identificador aleatório de cada aparelho em que você entra (não é o número do aparelho nem nada que identifique você fora do app), usado só para aplicar o limite de 3 aparelhos. A data de validade do seu teste ou plano e o registro dos pagamentos confirmados (identificador do pagamento, valor e e-mail do pagador).',
      'Dados de cobrança, como cartão, CPF do pagador e endereço, são tratados diretamente pela Asaas: não recebemos nem guardamos número de cartão.',
      'Não coletamos seus eventos, valores, clientes ou convidados. Esse conteúdo permanece no seu aparelho e, se você autorizar, na sua conta Google.',
      'Estatísticas anônimas de uso: para saber o que melhorar, o aplicativo avisa nosso servidor quando algumas ações acontecem (abrir o app, criar um evento, abrir o painel, usar o Modo Dia D, gerar o relatório, importar agenda, fazer backup). O servidor só soma quantas vezes cada ação aconteceu por dia. Não enviamos nem guardamos seu e-mail, seu código, o conteúdo dos eventos ou qualquer dado que identifique você.'
    ]},
    { t: '3. Onde esses dados ficam e quem nos ajuda', ps: [
      'Os dados da conta ficam num banco de dados na Cloudflare (infraestrutura que também hospeda os serviços do Briefly, outro produto do mesmo responsável, em tabelas separadas). Os e-mails de acesso são enviados pela Brevo. Os pagamentos são processados pela Asaas. O site é hospedado no GitHub Pages. O backup opcional é gravado no Google Drive da sua própria conta.',
      'Esses prestadores tratam os dados apenas para executar o serviço. Não vendemos dados pessoais a ninguém, em nenhuma hipótese.'
    ]},
    { t: '4. Conexão com o Google Drive', ps: [
      'Se você conectar o Google Drive, o aplicativo usa apenas a permissão restrita à pasta de dados do próprio aplicativo (escopo drive.appdata): ele grava um único arquivo de backup numa área reservada, invisível na navegação do seu Drive.',
      'Com essa permissão o aplicativo não lê, não lista e não altera nenhum outro arquivo seu. O conteúdo desse backup não é enviado para nós. Você pode revogar o acesso quando quiser em myaccount.google.com/permissions.'
    ]},
    { t: '5. Por que tratamos esses dados', ps: [
      'Para executar o contrato de uso do aplicativo (entrada, plano e limite de aparelhos), para entender de forma anônima quais recursos são usados e assim melhorar o aplicativo, cumprir obrigações legais e fiscais ligadas aos pagamentos, e por interesse legítimo em manter o serviço seguro e funcionando. Comunicação de novidades só com o seu consentimento, que pode ser retirado a qualquer momento.'
    ]},
    { t: '6. Seus direitos', ps: [
      'Pela Lei Geral de Proteção de Dados você pode pedir confirmação de tratamento, acesso, correção, portabilidade, anonimização, exclusão e informação sobre compartilhamento. Escreva para ' + LEGAL_CONTATO + ' e respondemos em até 15 dias.',
      'Você também pode exportar todos os seus dados do aplicativo a qualquer momento, sem pedir nada a ninguém: o botão "Baixar backup" gera um arquivo com tudo.'
    ]},
    { t: '7. Quanto tempo guardamos', ps: [
      'Dados de conta enquanto ela existir. Após a exclusão, removemos em até 30 dias, exceto o que a lei obriga a manter por prazo maior, como registros de pagamento.',
      'O backup no seu Drive e os dados no seu aparelho são seus: apagar é você, quando quiser.'
    ]},
    { t: '8. Notificações', ps: [
      'Os avisos de evento, tarefa, orçamento e validade do plano são gerados no próprio aparelho e só aparecem se você autorizar as notificações. Nada disso passa por servidor nosso, e você desliga cada tipo separadamente dentro do aplicativo.'
    ]},
    { t: '9. Segurança e responsabilidade sobre terceiros', ps: [
      'Adotamos medidas razoáveis de segurança, mas nenhum sistema é infalível. Os dados que ficam no aparelho não são criptografados pelo aplicativo: proteja o aparelho com senha ou biometria.',
      'Ao cadastrar dados de convidados, clientes e fornecedores, você declara ter base legal para isso e assume o papel de controlador desses dados perante a LGPD, incluindo atender aos pedidos dessas pessoas.'
    ]},
    { t: '10. Crianças e adolescentes', ps: [
      'O aplicativo não é destinado a menores de 18 anos e não coletamos intencionalmente dados de crianças. Se você cadastrar convidados menores de idade num evento, esse tratamento é de sua responsabilidade como controlador.'
    ]},
    { t: '11. Excluir sua conta', ps: [
      'Escreva para ' + LEGAL_CONTATO + ' com o assunto "exclusão de conta" a partir do e-mail cadastrado. Os dados do aparelho e do seu Drive você apaga pelo próprio navegador e pela sua conta Google.'
    ]}
  ]
};
