'use client';

import { useState } from 'react';
import { ShieldCheck, Heart } from 'lucide-react';
import LandingNav from '@/components/landing2/LandingNav';
import LandingFooter from '@/components/landing2/LandingFooter';

type Tab = 'clientes' | 'pacientes';

const TOC_CLIENTES = [
  { num: 1, label: 'Identificação e escopo', id: 'c1' },
  { num: 2, label: 'Dados que coletamos', id: 'c2' },
  { num: 3, label: 'Compartilhamento de dados', id: 'c3' },
  { num: 4, label: 'Retenção de dados', id: 'c4' },
  { num: 5, label: 'Segurança das informações', id: 'c5' },
  { num: 6, label: 'Cookies', id: 'c6' },
  { num: 7, label: 'Direitos do titular', id: 'c7' },
  { num: 8, label: 'Alterações nesta Política', id: 'c8' },
  { num: 9, label: 'Contato e DPO', id: 'c9' },
];
const TOC_PACIENTES = [
  { num: 1, label: 'Identificação e papel', id: 'p1' },
  { num: 2, label: 'Dados que tratamos', id: 'p2' },
  { num: 3, label: 'Dados sensíveis de saúde', id: 'p3' },
  { num: 4, label: 'Compartilhamento de dados', id: 'p4' },
  { num: 5, label: 'Retenção de dados', id: 'p5' },
  { num: 6, label: 'Segurança das informações', id: 'p6' },
  { num: 7, label: 'Seus direitos', id: 'p7' },
  { num: 8, label: 'Alterações nesta Política', id: 'p8' },
  { num: 9, label: 'Contato e DPO', id: 'p9' },
];

export default function PrivacidadePage() {
  const [tab, setTab] = useState<Tab>('clientes');
  const toc = tab === 'clientes' ? TOC_CLIENTES : TOC_PACIENTES;

  return (
    <div className="legal-root land2-root">
      <LandingNav />

      {/* Page hero */}
      <div className="legal-page-hero">
        <div className="legal-breadcrumb">
          <a href="/">Auton Health</a> · Documentos Legais
        </div>
        <h1 className="legal-page-title">Política de Privacidade</h1>
        <p className="legal-page-subtitle">
          Como tratamos os dados pessoais dos nossos clientes, profissionais e pacientes — em conformidade com a LGPD.
        </p>
      </div>

      {/* KPI summary row */}
      <div className="legal-kpi-row">
        <div className="legal-kpi">
          <span className="legal-kpi-label">Razão Social</span>
          <span className="legal-kpi-value" style={{ fontSize: 16 }}>Auton Health Ltda.</span>
          <span className="legal-kpi-sub">CNPJ 64.493.228/0001-43</span>
        </div>
        <div className="legal-kpi">
          <span className="legal-kpi-label">Última atualização</span>
          <span className="legal-kpi-value" style={{ fontSize: 16 }}>Abril de 2026</span>
          <span className="legal-kpi-sub">Versão vigente</span>
        </div>
        <div className="legal-kpi">
          <span className="legal-kpi-label">Encarregado (DPO)</span>
          <span className="legal-kpi-value" style={{ fontSize: 15 }}>Thiago P. S. Nascimento</span>
          <span className="legal-kpi-sub">privacidade@autonhealth.com.br</span>
        </div>
        <div className="legal-kpi">
          <span className="legal-kpi-label">Base legal</span>
          <span className="legal-kpi-value" style={{ fontSize: 16 }}>LGPD</span>
          <span className="legal-kpi-sub">Lei nº 13.709/2018</span>
        </div>
      </div>

      {/* Tab bar */}
      <div className="legal-tab-wrap">
        <div className="legal-tabs">
          <button className={`legal-tab ${tab === 'clientes' ? 'active' : ''}`} onClick={() => setTab('clientes')}>
            Clientes e Profissionais
          </button>
          <button className={`legal-tab ${tab === 'pacientes' ? 'active' : ''}`} onClick={() => setTab('pacientes')}>
            Pacientes
          </button>
        </div>
      </div>

      {/* Layout: TOC + content */}
      <div className="legal-layout">
        <aside className="legal-toc" key={tab}>
          <div className="legal-toc-title">Sumário</div>
          <ul className="legal-toc-list">
            {toc.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>
                  <span className="legal-toc-num">{String(item.num).padStart(2, '0')}</span>
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <div className="legal-content">
          {/* =========================================================
              PAINEL: CLIENTES E PROFISSIONAIS
              ========================================================= */}
          <div className={`legal-panel ${tab === 'clientes' ? 'active' : ''}`}>
            <div className="legal-intro">
              <strong>Esta Política aplica-se aos clientes da Auton Health</strong> — profissionais de saúde autônomos,
              clínicas, consultórios e seus representantes, sócios, colaboradores e usuários da Plataforma. O tratamento
              de dados dos pacientes é abordado na aba{' '}
              <a onClick={() => setTab('pacientes')}>Pacientes</a>.
            </div>

            <section className="legal-section" id="c1">
              <div className="legal-section-header">
                <div className="legal-section-num">01</div>
                <h2 className="legal-section-title">Identificação e escopo</h2>
              </div>
              <p>
                A <strong>Auton Health Ltda.</strong>, inscrita no CNPJ sob o nº 64.493.228/0001-43 ("Auton Health", "nós"),
                desenvolve e opera uma plataforma de tecnologia em saúde integrativa voltada a profissionais de saúde,
                clínicas e consultórios. A Plataforma integra inteligência artificial a fluxos clínicos estruturados para
                auxiliar profissionais no cuidado aos seus pacientes.
              </p>
              <p>
                Esta Política descreve como tratamos os dados pessoais dos nossos clientes — profissionais de saúde pessoas
                físicas, clínicas e consultórios pessoas jurídicas — e dos seus representantes legais, sócios,
                colaboradores e usuários das soluções contratadas, em conformidade com a Lei Geral de Proteção de Dados
                (LGPD — Lei nº 13.709/2018) e demais legislações aplicáveis.
              </p>
              <p>
                Em determinadas situações, a Auton Health atua como <strong>Controladora</strong>, sendo responsável pelas
                decisões sobre o tratamento dos dados. Em outras, atua como <strong>Operadora</strong>, processando dados
                conforme as instruções do cliente contratante. Em ambos os casos, comprometemo-nos a tratar apenas os dados
                necessários para a prestação dos serviços e a utilizá-los exclusivamente para as finalidades aqui descritas.
              </p>
            </section>

            <section className="legal-section" id="c2">
              <div className="legal-section-header">
                <div className="legal-section-num">02</div>
                <h2 className="legal-section-title">Dados que coletamos e como os utilizamos</h2>
              </div>

              <div className="legal-subsection">
                <div className="legal-subsection-title">2.1 Cadastro e formalização contratual</div>
                <p>
                  Para viabilizar a contratação e o acesso à Plataforma, coletamos dados de identificação e contato do
                  cliente ou de seus representantes. Os dados variam conforme o perfil de cada usuário:
                </p>
                <ul className="legal-list">
                  <li><span><strong>Sócios ou representantes legais:</strong> nome completo, CPF, dados do contrato social e cartão CNPJ, e-mail, telefone, endereço e comprovante de residência;</span></li>
                  <li><span><strong>Usuário administrador:</strong> nome completo, CPF, e-mail de acesso, função e telefone;</span></li>
                  <li><span><strong>Profissional de saúde:</strong> nome completo, CPF, e-mail de acesso, especialidade, dados do conselho profissional (sigla, número e estado), telefone, grade de horários e listagem de convênios e procedimentos atendidos.</span></li>
                </ul>
                <p>
                  Esses dados são tratados pela Auton Health como Controladora, com a finalidade de formalizar a relação
                  contratual e cumprir as obrigações dela decorrentes.
                </p>
              </div>

              <div className="legal-subsection">
                <div className="legal-subsection-title">2.2 Uso da Plataforma e suporte técnico</div>
                <p>
                  Ao utilizar a Plataforma, o cliente e os usuários por ele cadastrados fornecem dados necessários à
                  operação dos serviços contratados. Esses dados podem incluir:
                </p>
                <ul className="legal-list">
                  <li><span>Nome completo, CPF, data de nascimento, celular, e-mail e identificadores de conta;</span></li>
                  <li><span>Assinatura digital, carimbo profissional e dados do conselho (sigla, número, estado e especialidade conforme CBO);</span></li>
                  <li><span>Informações de agenda, atendimentos prestados e valores cobrados;</span></li>
                  <li><span>Imagem e voz, nas funcionalidades de teleconsulta;</span></li>
                  <li><span>Permissões de acesso, logs de atividade e data de validade do certificado digital.</span></li>
                </ul>
                <p>
                  Esses dados são tratados como Operadora, com a única finalidade de prover as soluções contratadas. O
                  cliente, como Controlador, é responsável pela legalidade do tratamento dos dados dos seus usuários e
                  pacientes.
                </p>
              </div>

              <div className="legal-subsection">
                <div className="legal-subsection-title">2.3 Inteligência artificial e processamento clínico</div>
                <p>
                  A Plataforma conta com <strong>167 agentes de inteligência artificial especializados</strong> para
                  auxiliar profissionais de saúde em anamnese, transcrição de consultas, análise de exames, raciocínio
                  clínico, diagnóstico funcional e elaboração de planos terapêuticos. Os dados utilizados nessas operações
                  são processados exclusivamente para gerar os resultados solicitados pelo usuário e não são utilizados
                  para treinamento de modelos de IA.
                </p>
                <div className="legal-callout warn">
                  <div>
                    <strong>Atenção:</strong> os conteúdos gerados pelos agentes de IA são ferramentas de apoio à decisão
                    clínica e não substituem o julgamento do profissional de saúde. O profissional é o único responsável
                    pelas decisões clínicas tomadas no atendimento ao paciente.
                  </div>
                </div>
              </div>

              <div className="legal-subsection">
                <div className="legal-subsection-title">2.4 Integrações com serviços externos</div>
                <p>
                  Quando o usuário autoriza integrações com serviços de terceiros — como o Google Calendar para
                  sincronização de agenda — coletamos apenas os dados estritamente necessários para o funcionamento da
                  funcionalidade habilitada, mediante consentimento expresso. Essa autorização pode ser revogada a qualquer
                  momento nas configurações da Plataforma ou diretamente na conta do respectivo serviço. Dados obtidos via
                  integrações externas não são utilizados para treinamento de modelos de IA.
                </p>
              </div>

              <div className="legal-subsection">
                <div className="legal-subsection-title">2.5 Dados coletados automaticamente</div>
                <p>
                  Ao acessar a Plataforma, coletamos automaticamente informações técnicas como endereço IP, tipo de
                  navegador, sistema operacional, páginas acessadas, data e hora de acesso e logs de atividade. Esses
                  dados são utilizados para garantir o funcionamento, a segurança e a melhoria contínua da Plataforma.
                </p>
              </div>
            </section>

            <section className="legal-section" id="c3">
              <div className="legal-section-header">
                <div className="legal-section-num">03</div>
                <h2 className="legal-section-title">Compartilhamento de dados</h2>
              </div>
              <p>
                Utilizamos serviços de parceiros para viabilizar o funcionamento da Plataforma, sendo necessário o
                eventual compartilhamento de dados. Esse compartilhamento é sempre limitado ao estritamente necessário
                para cada finalidade e ocorre em conformidade com a LGPD. Os dados podem ser compartilhados com:
              </p>
              <ul className="legal-list">
                <li><span><strong>Provedores de infraestrutura:</strong> serviços de hospedagem, banco de dados e armazenamento em nuvem (como Supabase e Vercel);</span></li>
                <li><span><strong>Provedores de inteligência artificial:</strong> para as funcionalidades de transcrição e análise clínica, com dados anonimizados ou pseudonimizados sempre que possível;</span></li>
                <li><span><strong>Processadores de pagamento:</strong> plataformas terceirizadas autorizadas para gestão de cobranças e assinaturas (como Asaas);</span></li>
                <li><span><strong>Provedores de videoconferência:</strong> para viabilizar funcionalidades de teleconsulta;</span></li>
                <li><span><strong>Serviços de comunicação:</strong> para envio de notificações, e-mails transacionais e suporte técnico;</span></li>
                <li><span><strong>Integrações autorizadas:</strong> serviços externos como Google Calendar, mediante consentimento expresso do usuário;</span></li>
                <li><span><strong>Autoridades competentes:</strong> quando exigido por lei, determinação judicial ou para exercício regular de direitos.</span></li>
              </ul>
              <p>
                Exigimos contratualmente que todos os parceiros adotem práticas de segurança e privacidade compatíveis com
                esta Política e com a LGPD. Transferências internacionais de dados observam as disposições do art. 33 da
                LGPD.
              </p>
            </section>

            <section className="legal-section" id="c4">
              <div className="legal-section-header">
                <div className="legal-section-num">04</div>
                <h2 className="legal-section-title">Retenção de dados</h2>
              </div>
              <p>Tratamos os dados pessoais apenas pelo período necessário para cada finalidade:</p>
              <ul className="legal-list">
                <li><span><strong>Dados de formalização contratual:</strong> mantidos por até 10 anos após o encerramento do contrato, para cumprimento de obrigações legais e exercício de direitos;</span></li>
                <li><span><strong>Dados de uso da Plataforma (Auton Health como Operadora):</strong> mantidos enquanto vigente o contrato com o cliente, ou até que o cliente solicite a exclusão, o que ocorrer primeiro;</span></li>
                <li><span><strong>Dados clínicos de pacientes:</strong> retidos conforme os prazos estabelecidos pela legislação de saúde, incluindo o mínimo de 20 anos para prontuários médicos (Resolução CFM nº 1.821/2007).</span></li>
              </ul>
              <p>
                Após o término dos prazos aplicáveis, os dados serão anonimizados ou excluídos, exceto quando houver
                obrigação legal que justifique sua manutenção, nos termos do art. 16 da LGPD.
              </p>
            </section>

            <section className="legal-section" id="c5">
              <div className="legal-section-header">
                <div className="legal-section-num">05</div>
                <h2 className="legal-section-title">Segurança das informações</h2>
              </div>
              <p>
                Adotamos medidas técnicas e organizacionais para proteger os dados pessoais contra acesso não autorizado,
                destruição, perda, alteração ou tratamento inadequado, incluindo:
              </p>
              <ul className="legal-list">
                <li><span>Criptografia em trânsito (TLS/SSL) e em repouso para todos os dados;</span></li>
                <li><span>Controle de acesso baseado em funções, com autenticação segura e verificação em duas etapas;</span></li>
                <li><span>Chaves dinâmicas de acesso e protocolos seguros de transferência;</span></li>
                <li><span>Monitoramento contínuo, registros de atividade (logs) e auditoria de acessos;</span></li>
                <li><span>Backups regulares com procedimentos de recuperação testados;</span></li>
                <li><span>Políticas internas de segurança da informação e resposta a incidentes.</span></li>
              </ul>
              <p>
                O acesso interno a dados de clientes e pacientes é altamente restrito e ocorre apenas quando o cliente
                solicita ou autoriza, para resolução de problemas técnicos específicos. Os dados são armazenados em
                ambientes seguros providos por parceiros de infraestrutura sujeitos a obrigações contratuais equivalentes.
              </p>
            </section>

            <section className="legal-section" id="c6">
              <div className="legal-section-header">
                <div className="legal-section-num">06</div>
                <h2 className="legal-section-title">Cookies</h2>
              </div>
              <p>
                A Plataforma utiliza cookies essenciais para seu funcionamento — autenticação, preferências do usuário e
                segurança de sessão. Não utilizamos cookies de rastreamento para fins publicitários. O usuário pode
                configurar seu navegador para recusar cookies, mas isso poderá afetar o funcionamento de determinadas
                funcionalidades da Plataforma.
              </p>
            </section>

            <section className="legal-section" id="c7">
              <div className="legal-section-header">
                <div className="legal-section-num">07</div>
                <h2 className="legal-section-title">Direitos do titular</h2>
              </div>
              <p>Em conformidade com a LGPD, você tem os seguintes direitos em relação aos seus dados pessoais:</p>
              <ul className="legal-list">
                <li><span><strong>Confirmação e acesso:</strong> saber se tratamos seus dados e obter cópia deles;</span></li>
                <li><span><strong>Correção:</strong> solicitar a correção de dados incompletos, inexatos ou desatualizados;</span></li>
                <li><span><strong>Anonimização ou eliminação:</strong> solicitar a anonimização, bloqueio ou exclusão de dados desnecessários ou tratados em desconformidade com a lei;</span></li>
                <li><span><strong>Portabilidade:</strong> solicitar a transferência de seus dados a outro fornecedor, observadas as regulamentações da ANPD;</span></li>
                <li><span><strong>Informação sobre compartilhamento:</strong> saber com quais entidades seus dados foram compartilhados;</span></li>
                <li><span><strong>Revogação do consentimento:</strong> retirar o consentimento a qualquer momento, observando-se que a revogação poderá inviabilizar o uso de determinadas funcionalidades ou a manutenção da conta;</span></li>
                <li><span><strong>Oposição:</strong> opor-se ao tratamento realizado com fundamento em outras hipóteses legais, quando aplicável.</span></li>
              </ul>
              <p>
                Nos casos em que a Auton Health atua como <strong>Controladora</strong>, os direitos podem ser exercidos
                junto ao nosso Encarregado de Dados (DPO) pelo e-mail privacidade@autonhealth.com.br. Responderemos em até
                15 dias após confirmação da identidade do titular.
              </p>
              <p>
                Nos casos em que a Auton Health atua como <strong>Operadora</strong>, o responsável pelo atendimento dos
                direitos é o cliente contratante. Recomendamos que você utilize os canais de contato disponibilizados
                diretamente por esse cliente.
              </p>
            </section>

            <section className="legal-section" id="c8">
              <div className="legal-section-header">
                <div className="legal-section-num">08</div>
                <h2 className="legal-section-title">Alterações nesta Política</h2>
              </div>
              <p>
                Esta Política pode ser atualizada periodicamente. Alterações relevantes serão comunicadas por meio da
                Plataforma ou por e-mail com antecedência mínima de <strong>15 dias</strong>, salvo em casos de urgência
                justificada ou determinação legal. O uso continuado da Plataforma após a entrada em vigor das alterações
                constitui aceite das novas condições.
              </p>
            </section>

            <section className="legal-section" id="c9">
              <div className="legal-section-header">
                <div className="legal-section-num">09</div>
                <h2 className="legal-section-title">Contato e Encarregado de Dados (DPO)</h2>
              </div>
              <p>Para dúvidas, solicitações ou exercício de direitos relativos ao tratamento de dados pessoais, entre em contato:</p>
              <div className="legal-contact-grid">
                <div className="legal-contact-item">
                  <p className="legal-contact-label">E-mail</p>
                  <p className="legal-contact-value"><a href="mailto:suporte@autonhealth.com.br">suporte@autonhealth.com.br</a></p>
                </div>
                <div className="legal-contact-item">
                  <p className="legal-contact-label">WhatsApp</p>
                  <p className="legal-contact-value"><a href="https://wa.me/5521971760439">(21) 97176-0439</a></p>
                </div>
                <div className="legal-contact-item">
                  <p className="legal-contact-label">Site</p>
                  <p className="legal-contact-value"><a href="https://autonhealth.com.br">autonhealth.com.br</a></p>
                </div>
                <div className="legal-contact-item">
                  <p className="legal-contact-label">DPO — Encarregado de Dados</p>
                  <p className="legal-contact-value">
                    Thiago Pereira da Silva Nascimento<br />
                    <a href="mailto:privacidade@autonhealth.com.br">privacidade@autonhealth.com.br</a>
                  </p>
                </div>
              </div>
            </section>

            <div className="legal-closing">
              <div className="legal-closing-icon"><ShieldCheck size={22} /></div>
              <div className="legal-closing-content">
                <h3>Compromisso com sua privacidade</h3>
                <p>
                  A Auton Health está comprometida em tratar seus dados de forma transparente, segura e em conformidade
                  com a LGPD. Em caso de dúvidas, estamos à disposição pelo e-mail privacidade@autonhealth.com.br.
                </p>
              </div>
            </div>
          </div>

          {/* =========================================================
              PAINEL: PACIENTES
              ========================================================= */}
          <div className={`legal-panel ${tab === 'pacientes' ? 'active' : ''}`}>
            <div className="legal-intro">
              <strong>Esta Política aplica-se aos pacientes atendidos por profissionais de saúde que utilizam a Plataforma Auton Health.</strong>{' '}
              O tratamento de dados dos próprios profissionais, clínicas e consultórios é abordado na aba{' '}
              <a onClick={() => setTab('clientes')}>Clientes e Profissionais</a>.
            </div>

            <section className="legal-section" id="p1">
              <div className="legal-section-header">
                <div className="legal-section-num">01</div>
                <h2 className="legal-section-title">Identificação e papel da Auton Health</h2>
              </div>
              <p>
                A <strong>Auton Health Ltda.</strong>, inscrita no CNPJ sob o nº 64.493.228/0001-43 ("Auton Health"),
                desenvolve e opera uma plataforma de tecnologia em saúde utilizada por profissionais de saúde, clínicas e
                consultórios ("clientes") para auxiliar no atendimento aos seus pacientes.
              </p>
              <p>
                Para que possamos disponibilizar a Plataforma, tratamos dados pessoais de pacientes fornecidos pelos
                clientes ou inseridos diretamente durante os atendimentos.
              </p>
              <p>
                Nessas situações, a Auton Health atua como <strong>Operadora</strong> dos seus dados — processando-os
                conforme as instruções do profissional de saúde, clínica ou consultório contratante, que atua como{' '}
                <strong>Controlador</strong> e é responsável pelas decisões sobre o tratamento, incluindo sua legalidade
                nos termos da LGPD (Lei nº 13.709/2018).
              </p>
              <p>
                Em todos os casos, comprometemo-nos a tratar apenas os dados estritamente necessários para a prestação dos
                serviços e a utilizá-los exclusivamente para as finalidades descritas aqui.
              </p>
            </section>

            <section className="legal-section" id="p2">
              <div className="legal-section-header">
                <div className="legal-section-num">02</div>
                <h2 className="legal-section-title">Dados que tratamos e como os utilizamos</h2>
              </div>
              <p>
                Todos os dados descritos nesta seção foram fornecidos pelos nossos clientes no contexto da prestação dos
                serviços. É responsabilidade do cliente obtê-los de forma legal e transparente junto a você ou ao seu
                responsável legal, quando aplicável. Utilizamos seus dados exclusivamente para viabilizar o uso da
                Plataforma pelo profissional que o atende.
              </p>

              <div className="legal-subsection">
                <div className="legal-subsection-title">2.1 Cadastro e agendamento de atendimentos</div>
                <p>Para viabilizar o seu cadastro e o agendamento de consultas, o profissional poderá inserir na Plataforma:</p>
                <ul className="legal-list">
                  <li><span><strong>Dados cadastrais:</strong> nome completo, CPF, RG, sexo, data de nascimento, nacionalidade, estado civil, profissão, endereço, dados de contato (telefone e e-mail), filiação e demais dados inseridos a critério do profissional;</span></li>
                  <li><span><strong>Dados de saúde:</strong> alergias, altura, peso, IMC, tipo sanguíneo, histórico de saúde e demais informações clínicas;</span></li>
                  <li><span><strong>Informações sobre o atendimento:</strong> data, horário, unidade, procedimento agendado, dados de convênio, valores e forma de pagamento.</span></li>
                </ul>
              </div>

              <div className="legal-subsection">
                <div className="legal-subsection-title">2.2 Teleconsultas</div>
                <p>
                  Quando o profissional realiza uma teleconsulta pela Plataforma, tratamos sua imagem, voz e as informações
                  de saúde registradas após a consulta — como exame físico, diagnóstico, CID, conduta médica e demais dados
                  coletados na anamnese.
                </p>
              </div>

              <div className="legal-subsection">
                <div className="legal-subsection-title">2.3 Prontuários e documentos clínicos</div>
                <p>
                  Os profissionais podem atualizar seu prontuário durante ou após as consultas. As informações podem
                  incluir exame físico, diagnóstico, CID, conduta e tratamento prescritos, histórico de saúde, resultados
                  de exames, receituários e atestados. Caso você solicite o compartilhamento de documentos com outro
                  profissional, trataremos os dados de contato desse terceiro para viabilizar o acesso.
                </p>
              </div>

              <div className="legal-subsection">
                <div className="legal-subsection-title">2.4 Comunicações relacionadas ao atendimento</div>
                <p>
                  Os clientes da Auton Health podem utilizar a Plataforma para enviar comunicações relacionadas ao seu
                  cuidado — lembretes de consulta, orientações pré e pós-atendimento — por SMS, WhatsApp ou e-mail. O
                  conteúdo, público-alvo e canal dessas mensagens são definidos exclusivamente pelo profissional ou clínica
                  que o atende.
                </p>
              </div>

              <div className="legal-subsection">
                <div className="legal-subsection-title">2.5 Inteligência artificial e transcrição de consultas</div>
                <p>
                  A Plataforma utiliza agentes de inteligência artificial para auxiliar o profissional em anamnese,
                  transcrição e registros clínicos. O processamento dos seus dados ocorre exclusivamente para gerar os
                  resultados solicitados pelo profissional e não é utilizado para treinamento de modelos de IA.
                </p>
                <div className="legal-callout warn">
                  <div>
                    <strong>Atenção:</strong> antes de iniciar qualquer gravação ou transcrição de consulta, o profissional
                    de saúde é responsável por obter seu consentimento expresso. Caso não tenha sido informado sobre o uso
                    desses recursos, recomendamos que solicite esclarecimentos ao profissional que o atende.
                  </div>
                </div>
              </div>
            </section>

            <section className="legal-section" id="p3">
              <div className="legal-section-header">
                <div className="legal-section-num">03</div>
                <h2 className="legal-section-title">Dados sensíveis de saúde</h2>
              </div>
              <p>
                A Plataforma processa dados sensíveis de saúde exclusivamente para fins de assistência à saúde, conforme
                autorização prevista no art. 11, II, "f" da LGPD. O profissional que inseriu seus dados é o Controlador
                responsável pela legalidade desse tratamento. A Auton Health atua como Operadora, fornecendo a
                infraestrutura tecnológica necessária.
              </p>
              <p>
                Seus dados sensíveis de saúde não são utilizados para nenhuma finalidade além das descritas nesta Política
                e não são compartilhados com terceiros, exceto nos casos expressamente previstos na seção 4.
              </p>
            </section>

            <section className="legal-section" id="p4">
              <div className="legal-section-header">
                <div className="legal-section-num">04</div>
                <h2 className="legal-section-title">Compartilhamento de dados</h2>
              </div>
              <p>
                Utilizamos serviços de parceiros para viabilizar o funcionamento da Plataforma, sendo necessário o
                eventual compartilhamento de dados, sempre limitado ao estritamente necessário e em conformidade com a
                LGPD. Os dados podem ser compartilhados com:
              </p>
              <ul className="legal-list">
                <li><span><strong>Provedores de infraestrutura:</strong> serviços de armazenamento em nuvem e banco de dados que viabilizam o funcionamento da Plataforma;</span></li>
                <li><span><strong>Provedores de inteligência artificial:</strong> para as funcionalidades de transcrição e análise clínica, com dados anonimizados ou pseudonimizados sempre que possível;</span></li>
                <li><span><strong>Serviços de comunicação:</strong> para envio de mensagens transacionais relacionadas ao seu atendimento (SMS, WhatsApp, e-mail);</span></li>
                <li><span><strong>Outros clientes da Auton Health:</strong> somente mediante solicitação e instrução expressa do profissional que o atende, sob exclusiva responsabilidade desse cliente;</span></li>
                <li><span><strong>Autoridades competentes:</strong> quando exigido por lei ou determinação judicial.</span></li>
              </ul>
              <p>
                Exigimos contratualmente que todos os parceiros adotem práticas de segurança e privacidade compatíveis com
                esta Política e com a LGPD. Transferências internacionais de dados observam as disposições do art. 33 da
                LGPD.
              </p>
            </section>

            <section className="legal-section" id="p5">
              <div className="legal-section-header">
                <div className="legal-section-num">05</div>
                <h2 className="legal-section-title">Retenção de dados</h2>
              </div>
              <p>
                Como Operadora, a Auton Health manterá seus dados até o encerramento do contrato com o cliente responsável
                pelo seu cadastro, ou até que esse cliente solicite a exclusão, o que ocorrer primeiro. Procedimentos de
                exclusão podem levar alguns dias para serem concluídos com segurança.
              </p>
              <p>
                Dados clínicos são retidos conforme os prazos legais estabelecidos pela legislação de saúde, incluindo o
                mínimo de 20 anos para prontuários médicos (Resolução CFM nº 1.821/2007). Após o término dos prazos
                aplicáveis, os dados serão anonimizados ou excluídos, exceto quando houver obrigação legal que justifique
                sua manutenção.
              </p>
            </section>

            <section className="legal-section" id="p6">
              <div className="legal-section-header">
                <div className="legal-section-num">06</div>
                <h2 className="legal-section-title">Segurança das informações</h2>
              </div>
              <p>
                Adotamos medidas técnicas e organizacionais para proteger seus dados contra acesso não autorizado,
                destruição, perda ou tratamento inadequado, incluindo:
              </p>
              <ul className="legal-list">
                <li><span>Criptografia em trânsito (TLS/SSL) e em repouso para todos os dados;</span></li>
                <li><span>Controle de acesso baseado em funções, com autenticação segura e verificação em duas etapas;</span></li>
                <li><span>Monitoramento contínuo, registros de atividade (logs) e auditoria de acessos;</span></li>
                <li><span>Backups regulares com procedimentos de recuperação testados;</span></li>
                <li><span>Acesso interno a dados de pacientes altamente restrito, permitido apenas quando o cliente solicita ou autoriza para resolução de problemas técnicos específicos.</span></li>
              </ul>
              <p>
                Os dados são armazenados em ambientes seguros providos por parceiros de infraestrutura sujeitos a
                obrigações contratuais equivalentes de segurança e privacidade.
              </p>
            </section>

            <section className="legal-section" id="p7">
              <div className="legal-section-header">
                <div className="legal-section-num">07</div>
                <h2 className="legal-section-title">Seus direitos como titular de dados</h2>
              </div>
              <p>Em conformidade com a LGPD, você tem os seguintes direitos em relação aos seus dados:</p>
              <ul className="legal-list">
                <li><span><strong>Confirmação e acesso:</strong> saber se tratamos seus dados e obter cópia deles;</span></li>
                <li><span><strong>Correção:</strong> solicitar a correção de dados incompletos, inexatos ou desatualizados;</span></li>
                <li><span><strong>Anonimização ou eliminação:</strong> solicitar a anonimização, bloqueio ou exclusão de dados desnecessários ou tratados em desconformidade com a lei;</span></li>
                <li><span><strong>Portabilidade:</strong> solicitar a transferência de seus dados a outro prestador;</span></li>
                <li><span><strong>Informação sobre compartilhamento:</strong> saber com quais terceiros seus dados foram compartilhados.</span></li>
              </ul>
              <div className="legal-callout info">
                <div>
                  Como a Auton Health atua como <strong>Operadora</strong>, o responsável direto pelo atendimento dos seus
                  direitos é o <strong>profissional de saúde, clínica ou consultório</strong> que o atende. Recomendamos
                  que você utilize os canais de contato disponibilizados por esse profissional. Caso não consiga exercer
                  seus direitos junto ao responsável, entre em contato com nosso Encarregado de Dados pelo e-mail{' '}
                  <a href="mailto:privacidade@autonhealth.com.br">privacidade@autonhealth.com.br</a>.
                </div>
              </div>
            </section>

            <section className="legal-section" id="p8">
              <div className="legal-section-header">
                <div className="legal-section-num">08</div>
                <h2 className="legal-section-title">Alterações nesta Política</h2>
              </div>
              <p>
                Esta Política pode ser atualizada periodicamente. Alterações relevantes serão comunicadas por meio da
                Plataforma ou por e-mail ao profissional, clínica ou consultório responsável pelo seu cadastro.
                Recomendamos a consulta periódica desta página para manter-se informado sobre nossas práticas de
                privacidade.
              </p>
            </section>

            <section className="legal-section" id="p9">
              <div className="legal-section-header">
                <div className="legal-section-num">09</div>
                <h2 className="legal-section-title">Contato e Encarregado de Dados (DPO)</h2>
              </div>
              <p>Para dúvidas ou solicitações relacionadas ao tratamento dos seus dados pela Auton Health, entre em contato:</p>
              <div className="legal-contact-grid">
                <div className="legal-contact-item">
                  <p className="legal-contact-label">E-mail</p>
                  <p className="legal-contact-value"><a href="mailto:suporte@autonhealth.com.br">suporte@autonhealth.com.br</a></p>
                </div>
                <div className="legal-contact-item">
                  <p className="legal-contact-label">WhatsApp</p>
                  <p className="legal-contact-value"><a href="https://wa.me/5521971760439">(21) 97176-0439</a></p>
                </div>
                <div className="legal-contact-item">
                  <p className="legal-contact-label">Site</p>
                  <p className="legal-contact-value"><a href="https://autonhealth.com.br">autonhealth.com.br</a></p>
                </div>
                <div className="legal-contact-item">
                  <p className="legal-contact-label">DPO — Encarregado de Dados</p>
                  <p className="legal-contact-value">
                    Thiago Pereira da Silva Nascimento<br />
                    <a href="mailto:privacidade@autonhealth.com.br">privacidade@autonhealth.com.br</a>
                  </p>
                </div>
              </div>
            </section>

            <div className="legal-closing">
              <div className="legal-closing-icon"><Heart size={22} /></div>
              <div className="legal-closing-content">
                <h3>Seus dados estão protegidos</h3>
                <p>
                  A Auton Health se compromete a tratar seus dados de saúde com o mais alto nível de cuidado, segurança e
                  conformidade com a legislação brasileira. Em caso de dúvidas, estamos à disposição pelo e-mail
                  privacidade@autonhealth.com.br.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="legal-page-footline">
        <p><strong>Auton Health Ltda.</strong> · CNPJ 64.493.228/0001-43</p>
        <p>Última atualização: abril de 2026 · <a href="/termos">Termos de Uso</a></p>
      </div>

      <LandingFooter />
    </div>
  );
}
