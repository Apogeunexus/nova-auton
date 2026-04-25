'use client';

import { FileCheck } from 'lucide-react';
import LandingNav from '@/components/landing2/LandingNav';
import LandingFooter from '@/components/landing2/LandingFooter';

const TOC = [
  { num: 1, label: 'Identificação e Aceitação', id: 's1' },
  { num: 2, label: 'Descrição da Plataforma', id: 's2' },
  { num: 3, label: 'Usuários e Condições', id: 's3' },
  { num: 4, label: 'Consentimento de Dados', id: 's4' },
  { num: 5, label: 'Uso de Inteligência Artificial', id: 's5' },
  { num: 6, label: 'Obrigações e Vedações', id: 's6' },
  { num: 7, label: 'Planos e Pagamentos', id: 's7' },
  { num: 8, label: 'Propriedade Intelectual', id: 's8' },
  { num: 9, label: 'Cookies', id: 's9' },
  { num: 10, label: 'Integrações de Terceiros', id: 's10' },
  { num: 11, label: 'Suspensão e Cancelamento', id: 's11' },
  { num: 12, label: 'Limitação de Responsabilidade', id: 's12' },
  { num: 13, label: 'Indenização', id: 's13' },
  { num: 14, label: 'Alterações nestes Termos', id: 's14' },
  { num: 15, label: 'Legislação e Foro', id: 's15' },
  { num: 16, label: 'Disposições Gerais', id: 's16' },
  { num: 17, label: 'Canal de Contato', id: 's17' },
];

export default function TermosPage() {
  return (
    <div className="legal-root land2-root">
      <LandingNav />

      {/* Page hero */}
      <div className="legal-page-hero">
        <div className="legal-breadcrumb">
          <a href="/">Auton Health</a> · Documentos Legais
        </div>
        <h1 className="legal-page-title">Termos de Uso</h1>
        <p className="legal-page-subtitle">
          Condições de acesso e uso da Plataforma Auton Health — profissionais de saúde e pacientes.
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
          <span className="legal-kpi-label">Seções</span>
          <span className="legal-kpi-value">17</span>
          <span className="legal-kpi-sub">Cláusulas contratuais</span>
        </div>
        <div className="legal-kpi">
          <span className="legal-kpi-label">Foro eleito</span>
          <span className="legal-kpi-value" style={{ fontSize: 16 }}>Rio de Janeiro/RJ</span>
          <span className="legal-kpi-sub">Comarca da Capital</span>
        </div>
      </div>

      {/* Layout: TOC + content */}
      <div className="legal-layout">
        <aside className="legal-toc">
          <div className="legal-toc-title">Sumário</div>
          <ul className="legal-toc-list">
            {TOC.map((item) => (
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
          {/* Intro callout */}
          <div className="legal-callout info" style={{ margin: 0, padding: '16px 20px', fontSize: 14 }}>
            <div>
              <strong>Leia com atenção antes de utilizar a Plataforma.</strong> Ao acessar, cadastrar-se ou continuar
              utilizando qualquer funcionalidade, o usuário declara ter lido, compreendido e concordado integralmente com
              estes Termos de Uso e com a nossa Política de Privacidade. O uso continuado após eventuais alterações
              constitui aceite automático das novas condições.
            </div>
          </div>

          <section className="legal-section" id="s1">
            <div className="legal-section-header">
              <div className="legal-section-num">01</div>
              <h2 className="legal-section-title">Identificação e Aceitação dos Termos</h2>
            </div>
            <p>
              A Plataforma Auton Health é desenvolvida e operada pela <strong>Auton Health Ltda.</strong>, pessoa jurídica
              de direito privado, inscrita no CNPJ sob o nº 64.493.228/0001-43, com sede no Brasil, doravante denominada
              simplesmente "Auton Health" ou "nós".
            </p>
            <p>
              Estes Termos de Uso regulam o acesso e a utilização da Plataforma Auton Health, incluindo o site{' '}
              <a href="https://autonhealth.com.br">https://autonhealth.com.br</a>, o sistema web para profissionais de
              saúde, o portal de pacientes em{' '}
              <a href="https://pacientes.autonhealth.com.br">https://pacientes.autonhealth.com.br</a>, APIs, aplicativos e
              demais serviços relacionados (coletivamente, "Plataforma").
            </p>
            <p>
              O uso continuado da Plataforma, incluindo simples navegação no site, cadastro, contratação de plano ou
              utilização de qualquer funcionalidade, representa aceitação plena e irrestrita destes Termos e da Política de
              Privacidade. Caso não concorde com qualquer disposição, recomendamos que não utilize a Plataforma.
            </p>
          </section>

          <section className="legal-section" id="s2">
            <div className="legal-section-header">
              <div className="legal-section-num">02</div>
              <h2 className="legal-section-title">Descrição da Plataforma e Serviços</h2>
            </div>
            <p>
              A Auton Health é uma plataforma de tecnologia em saúde integrativa, desenvolvida por profissionais de saúde
              para profissionais de saúde, com foco em medicina funcional, integrativa e de precisão. A Plataforma integra
              inteligência artificial a fluxos clínicos estruturados para auxiliar profissionais no cuidado aos seus
              pacientes.
            </p>
            <p>
              A Auton Health reserva-se o direito de alterar, expandir, suspender ou descontinuar funcionalidades a
              qualquer momento, mediante comunicação prévia aos usuários quando possível.
            </p>
          </section>

          <section className="legal-section" id="s3">
            <div className="legal-section-header">
              <div className="legal-section-num">03</div>
              <h2 className="legal-section-title">Usuários e Condições de Acesso</h2>
            </div>
            <div className="legal-subsection">
              <div className="legal-subsection-title">3.1 Tipos de Usuários</div>
              <p>A Plataforma é destinada a dois perfis de usuários:</p>
              <ul className="legal-list">
                <li><span><strong>Profissionais de Saúde:</strong> médicos, nutricionistas, psicólogos, terapeutas, enfermeiros e demais profissionais registrados em seus respectivos conselhos, que contratam planos de assinatura para uso clínico.</span></li>
                <li><span><strong>Pacientes:</strong> pessoas físicas cadastradas pelo profissional de saúde para acesso ao Portal do Paciente, cujo uso é condicionado à existência de vínculo com um profissional cadastrado na Plataforma.</span></li>
              </ul>
            </div>
            <div className="legal-subsection">
              <div className="legal-subsection-title">3.2 Cadastro e Responsabilidades</div>
              <p>
                Para utilizar as funcionalidades da Plataforma, é necessário criar uma conta fornecendo informações
                verdadeiras, completas e atualizadas. O usuário é responsável por:
              </p>
              <ul className="legal-list">
                <li><span>Manter a confidencialidade de suas credenciais de acesso (login e senha);</span></li>
                <li><span>Todas as atividades realizadas sob sua conta, autorizadas ou não;</span></li>
                <li><span>Notificar imediatamente a Auton Health em caso de uso não autorizado, por meio do e-mail suporte@autonhealth.com.br ou WhatsApp (21) 97176-0439;</span></li>
                <li><span>Manter seus dados cadastrais atualizados;</span></li>
                <li><span>Fornecer exclusivamente informações corretas, autênticas e válidas.</span></li>
              </ul>
              <p>
                É expressamente proibido compartilhar credenciais de acesso, criar contas automatizadas ou falsas, ou
                utilizar identidade de terceiros. A Auton Health poderá suspender contas que violem estas condições.
              </p>
            </div>
          </section>

          <section className="legal-section" id="s4">
            <div className="legal-section-header">
              <div className="legal-section-num">04</div>
              <h2 className="legal-section-title">Consentimento de Dados e Privacidade</h2>
            </div>
            <div className="legal-callout warn">
              <div>
                A utilização da Plataforma implica o consentimento expresso do usuário para a coleta, tratamento e
                armazenamento de seus dados pessoais, incluindo dados de saúde (dados sensíveis), nos termos descritos em
                nossa Política de Privacidade.
              </div>
            </div>
            <p>Ao utilizar a Plataforma, o usuário consente expressamente com:</p>
            <ul className="legal-list">
              <li><span>A coleta de dados pessoais e dados sensíveis de saúde para fins de prestação dos serviços da Plataforma;</span></li>
              <li><span>O armazenamento de informações clínicas, transcrições de consultas, prontuários e dados de saúde em servidores seguros;</span></li>
              <li><span>O processamento de dados por sistemas de inteligência artificial para geração de análises, diagnósticos funcionais e planos terapêuticos de apoio ao profissional de saúde;</span></li>
              <li><span>O uso de cookies e tecnologias similares para funcionamento, análise e personalização da Plataforma;</span></li>
              <li><span>O compartilhamento de dados com terceiros estritamente necessários à operação (ex: processadores de pagamento, provedores de videoconferência), conforme Política de Privacidade;</span></li>
              <li><span>A comunicação por e-mail e WhatsApp para fins relacionados ao uso da Plataforma e suporte.</span></li>
            </ul>
            <p>
              Para informações detalhadas sobre como coletamos, utilizamos, armazenamos e protegemos seus dados, consulte
              nossa <strong>Política de Privacidade</strong>, disponível em{' '}
              <a href="https://autonhealth.com.br/privacidade">https://autonhealth.com.br/privacidade</a>. O tratamento de
              dados segue rigorosamente a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018) e demais normas
              aplicáveis.
            </p>
            <p>
              O consentimento pode ser revogado a qualquer momento, mediante solicitação a suporte@autonhealth.com.br,
              observando-se que a revogação poderá inviabilizar o uso de determinadas funcionalidades ou a manutenção da
              conta.
            </p>
          </section>

          <section className="legal-section" id="s5">
            <div className="legal-section-header">
              <div className="legal-section-num">05</div>
              <h2 className="legal-section-title">Uso da Inteligência Artificial</h2>
            </div>
            <p>
              A Plataforma utiliza <strong>167 agentes de inteligência artificial especializados</strong> para auxiliar
              profissionais de saúde em tarefas como anamnese, transcrição, análise de exames, raciocínio clínico,
              diagnóstico funcional e elaboração de planos terapêuticos.
            </p>
            <p>Ao utilizar os recursos de IA, o usuário reconhece e concorda que:</p>
            <ul className="legal-list">
              <li><span>As análises, diagnósticos e planos gerados pela IA são ferramentas de apoio à decisão clínica, não substituindo o julgamento, a avaliação e a responsabilidade do profissional de saúde;</span></li>
              <li><span>O profissional de saúde é o único e exclusivo responsável por todas as decisões clínicas tomadas no atendimento ao paciente, independentemente das sugestões geradas pela Plataforma;</span></li>
              <li><span>Os conteúdos gerados por IA devem ser revisados, validados e, se necessário, editados pelo profissional antes de serem comunicados ao paciente ou utilizados clinicamente;</span></li>
              <li><span>A Auton Health não garante a precisão, completude, originalidade ou adequação para finalidade específica dos conteúdos gerados por IA;</span></li>
              <li><span>Dados do usuário utilizados para gerar análises são processados conforme a Política de Privacidade;</span></li>
              <li><span>Dados obtidos via integrações externas (ex: Google Calendar) não são utilizados para treinamento de modelos de IA.</span></li>
            </ul>
            <div className="legal-callout warn">
              <div>
                <strong>ATENÇÃO:</strong> A Plataforma Auton Health não é um dispositivo médico homologado e não deve ser
                utilizada como substituto de avaliação clínica presencial, diagnóstico médico formal ou tratamento médico
                convencional. As informações geradas são de suporte clínico exclusivo para uso por profissionais
                habilitados.
              </div>
            </div>
          </section>

          <section className="legal-section" id="s6">
            <div className="legal-section-header">
              <div className="legal-section-num">06</div>
              <h2 className="legal-section-title">Obrigações e Vedações do Usuário</h2>
            </div>
            <div className="legal-subsection">
              <div className="legal-subsection-title">6.1 Obrigações Gerais</div>
              <p>O usuário se compromete a:</p>
              <ul className="legal-list">
                <li><span>Utilizar a Plataforma em conformidade com a legislação vigente, estes Termos e os regulamentos de seus respectivos conselhos profissionais;</span></li>
                <li><span>Manter a confidencialidade dos dados de seus pacientes, observando o sigilo profissional e as normas da LGPD;</span></li>
                <li><span>Garantir que o uso das ferramentas de IA seja sempre complementar e subordinado à sua avaliação profissional;</span></li>
                <li><span>Obter o consentimento dos pacientes para gravação, transcrição e uso de seus dados na Plataforma antes de iniciar consultas;</span></li>
                <li><span>Respeitar a propriedade intelectual da Auton Health e de terceiros;</span></li>
                <li><span>Utilizar a Plataforma dentro dos limites do plano contratado.</span></li>
              </ul>
            </div>
            <div className="legal-subsection">
              <div className="legal-subsection-title">6.2 Vedações</div>
              <p>É expressamente proibido:</p>
              <ul className="legal-list">
                <li><span>Utilizar a Plataforma para fins ilícitos, antiéticos ou que violem direitos de terceiros;</span></li>
                <li><span>Tentar acessar de forma não autorizada sistemas, dados ou contas de outros usuários;</span></li>
                <li><span>Realizar engenharia reversa, descompilar, desmontar ou tentar extrair o código-fonte da Plataforma;</span></li>
                <li><span>Reproduzir, distribuir, modificar ou criar obras derivadas do conteúdo da Plataforma sem autorização prévia e por escrito;</span></li>
                <li><span>Publicar, compartilhar ou transmitir conteúdos discriminatórios, ofensivos, ilegais, pornográficos, que promovam ódio, violência, desinformação ou que violem direitos autorais;</span></li>
                <li><span>Utilizar a Plataforma para spam, phishing ou qualquer forma de comunicação maliciosa;</span></li>
                <li><span>Burlar mecanismos de segurança, quotas ou limites do plano contratado;</span></li>
                <li><span>Compartilhar prontuários ou dados de pacientes sem seu consentimento e fora dos limites legais aplicáveis.</span></li>
              </ul>
            </div>
          </section>

          <section className="legal-section" id="s7">
            <div className="legal-section-header">
              <div className="legal-section-num">07</div>
              <h2 className="legal-section-title">Planos, Pagamentos e Cancelamentos</h2>
            </div>
            <div className="legal-subsection">
              <div className="legal-subsection-title">7.1 Planos Disponíveis</div>
              <p>
                A Plataforma oferece planos de assinatura mensal, cujos valores e condições estão disponíveis em{' '}
                <a href="https://autonhealth.com.br">https://autonhealth.com.br</a> e suas subpáginas.
              </p>
            </div>
            <div className="legal-subsection">
              <div className="legal-subsection-title">7.2 Condições de Pagamento</div>
              <ul className="legal-list">
                <li><span>Os pagamentos são processados por plataformas terceirizadas autorizadas (como Asaas);</span></li>
                <li><span>As assinaturas são renovadas automaticamente até que o usuário solicite o cancelamento;</span></li>
                <li><span>O acesso às funcionalidades pagas é mantido até o final do período já pago após o cancelamento;</span></li>
                <li><span>Salvo disposição legal em contrário, não há reembolso proporcional em caso de cancelamento antecipado;</span></li>
                <li><span>A Auton Health reserva-se o direito de alterar os valores dos planos, com aviso prévio mínimo de 30 (trinta) dias, não afetando períodos já pagos;</span></li>
                <li><span>Tributos e encargos aplicáveis poderão ser adicionados ao valor dos planos.</span></li>
              </ul>
            </div>
            <div className="legal-subsection">
              <div className="legal-subsection-title">7.3 Limites de Uso e Quotas</div>
              <p>
                Cada plano pode incluir limitações de número de consultas, profissionais cadastrados, pacientes ativos,
                volume de dados e requisições de API. A Auton Health pode suspender o acesso de contas que excedam os
                limites contratados ou comprometam a estabilidade e segurança da Plataforma para outros usuários.
              </p>
            </div>
          </section>

          <section className="legal-section" id="s8">
            <div className="legal-section-header">
              <div className="legal-section-num">08</div>
              <h2 className="legal-section-title">Propriedade Intelectual</h2>
            </div>
            <p>
              São de propriedade exclusiva da Auton Health Ltda. ou de seus licenciadores, protegidos pelas leis de
              propriedade intelectual brasileiras e tratados internacionais aplicáveis:
            </p>
            <ul className="legal-list">
              <li><span>O software, código-fonte, algoritmos e arquitetura da Plataforma;</span></li>
              <li><span>A marca "Auton Health", logotipos, identidade visual e design da interface;</span></li>
              <li><span>O Método ADS, fluxos clínicos estruturados e a metodologia dos agentes de IA;</span></li>
              <li><span>Prompts, templates, modelos de conteúdo clínico e bases de conhecimento disponibilizados na Plataforma;</span></li>
              <li><span>Textos, gráficos, vídeos de treinamento e demais materiais educacionais.</span></li>
            </ul>
            <p>
              Estes Termos não concedem ao usuário qualquer licença sobre a propriedade intelectual da Auton Health além do
              direito de uso limitado da Plataforma durante a vigência da assinatura.
            </p>
            <p>
              O usuário mantém a titularidade sobre os dados clínicos de seus pacientes e os conteúdos por ele inseridos
              na Plataforma. Ao utilizar os serviços, o usuário concede à Auton Health licença limitada, não exclusiva e
              revogável para armazenar, processar e exibir tais dados estritamente para a prestação dos serviços.
            </p>
          </section>

          <section className="legal-section" id="s9">
            <div className="legal-section-header">
              <div className="legal-section-num">09</div>
              <h2 className="legal-section-title">Cookies e Tecnologias de Rastreamento</h2>
            </div>
            <p>
              A Plataforma utiliza cookies e tecnologias similares para garantir seu funcionamento, segurança,
              personalização da experiência e análise de uso. Coletamos informações como tipo de navegador, tempo de
              sessão, páginas acessadas e preferências do usuário.
            </p>
            <p>
              O usuário pode configurar seu navegador para rejeitar cookies, mas isso poderá impactar o funcionamento de
              algumas funcionalidades da Plataforma. A desativação de cookies essenciais pode inviabilizar o uso de
              determinadas áreas do sistema.
            </p>
            <p>Detalhes sobre tipos de cookies utilizados, finalidades e controles disponíveis estão descritos em nossa Política de Privacidade.</p>
          </section>

          <section className="legal-section" id="s10">
            <div className="legal-section-header">
              <div className="legal-section-num">10</div>
              <h2 className="legal-section-title">Integrações com Serviços de Terceiros</h2>
            </div>
            <p>
              A Plataforma pode integrar-se a serviços de terceiros, como Google Calendar, sistemas de pagamento,
              provedores de videoconferência e outros. Ao autorizar tais integrações, o usuário:
            </p>
            <ul className="legal-list">
              <li><span>Consente com o acesso da Auton Health aos dados permitidos pelas APIs das respectivas plataformas;</span></li>
              <li><span>Reconhece que está sujeito também aos termos e políticas de privacidade dos serviços terceiros conectados;</span></li>
              <li><span>É responsável pela validade e manutenção das permissões de acesso (tokens, autorizações).</span></li>
            </ul>
            <p>
              A Auton Health não se responsabiliza por alterações nas APIs de terceiros, indisponibilidade de integrações
              externas ou mudanças em políticas de plataformas conectadas que afetem as funcionalidades da Plataforma.
            </p>
          </section>

          <section className="legal-section" id="s11">
            <div className="legal-section-header">
              <div className="legal-section-num">11</div>
              <h2 className="legal-section-title">Suspensão e Cancelamento de Acesso</h2>
            </div>
            <p>
              A Auton Health poderá suspender ou cancelar o acesso do usuário à Plataforma, com ou sem aviso prévio, nos
              seguintes casos:
            </p>
            <ul className="legal-list">
              <li><span>Violação de qualquer disposição destes Termos;</span></li>
              <li><span>Uso inadequado, abusivo ou ilícito da Plataforma;</span></li>
              <li><span>Inadimplência no pagamento das assinaturas;</span></li>
              <li><span>Riscos operacionais, técnicos ou legais identificados;</span></li>
              <li><span>Determinação de autoridade competente.</span></li>
            </ul>
          </section>

          <section className="legal-section" id="s12">
            <div className="legal-section-header">
              <div className="legal-section-num">12</div>
              <h2 className="legal-section-title">Limitação de Responsabilidade</h2>
            </div>
            <p>A Auton Health não se responsabiliza por:</p>
            <ul className="legal-list">
              <li><span>Decisões clínicas tomadas com base nas informações, análises ou sugestões geradas pela Plataforma;</span></li>
              <li><span>Resultados terapêuticos dos pacientes atendidos por profissionais que utilizam a Plataforma;</span></li>
              <li><span>Interrupções temporárias do serviço por motivos técnicos, manutenção programada ou de emergência;</span></li>
              <li><span>Danos decorrentes de uso indevido da Plataforma ou de violação destes Termos pelo usuário;</span></li>
              <li><span>Falhas em serviços de terceiros integrados à Plataforma (pagamentos, videoconferência, calendários);</span></li>
              <li><span>Perda de dados decorrente de ações do próprio usuário (como exclusão de conta);</span></li>
              <li><span>Perdas indiretas, incidentais, especiais ou consequenciais, incluindo lucros cessantes, mesmo que a Auton Health tenha sido avisada de sua possibilidade.</span></li>
            </ul>
            <p>
              Na extensão máxima permitida pela lei, a responsabilidade total da Auton Health perante o usuário está
              limitada ao valor efetivamente pago nos 12 (doze) meses anteriores ao evento que originou a reclamação. Para
              usuários de planos gratuitos ou em período de teste, a responsabilidade é limitada ao máximo permitido pela
              legislação aplicável.
            </p>
          </section>

          <section className="legal-section" id="s13">
            <div className="legal-section-header">
              <div className="legal-section-num">13</div>
              <h2 className="legal-section-title">Indenização</h2>
            </div>
            <p>
              O usuário concorda em indenizar, defender e isentar a Auton Health Ltda., seus administradores,
              funcionários, parceiros e prestadores de serviço de quaisquer reclamações, perdas, danos, custos e despesas
              (incluindo honorários advocatícios razoáveis) decorrentes de: (i) violação destes Termos; (ii) uso indevido
              da Plataforma; (iii) conteúdos inseridos ou publicados pelo usuário; (iv) violação de direitos de pacientes
              ou terceiros; ou (v) descumprimento de obrigações regulatórias profissionais.
            </p>
          </section>

          <section className="legal-section" id="s14">
            <div className="legal-section-header">
              <div className="legal-section-num">14</div>
              <h2 className="legal-section-title">Alterações nestes Termos</h2>
            </div>
            <p>
              A Auton Health reserva-se o direito de modificar estes Termos a qualquer momento. As alterações serão
              comunicadas por meio da Plataforma, por e-mail ou por notificação no aplicativo, com antecedência mínima de{' '}
              <strong>15 (quinze) dias</strong>, salvo em casos de urgência justificada ou determinação legal.
            </p>
            <p>
              O uso continuado da Plataforma após a data de vigência das alterações constitui aceite automático e integral
              das novas condições. Caso o usuário não concorde com as alterações, deverá interromper o uso da Plataforma e
              poderá solicitar o cancelamento de sua conta.
            </p>
          </section>

          <section className="legal-section" id="s15">
            <div className="legal-section-header">
              <div className="legal-section-num">15</div>
              <h2 className="legal-section-title">Legislação Aplicável e Foro</h2>
            </div>
            <p>
              Estes Termos são regidos exclusivamente pelas leis da República Federativa do Brasil, em especial pela Lei
              nº 13.709/2018 (LGPD), pela Lei nº 12.965/2014 (Marco Civil da Internet), pelo Código de Defesa do Consumidor
              (Lei nº 8.078/1990) e pelo Código Civil Brasileiro (Lei nº 10.406/2002).
            </p>
            <p>
              Para dirimir quaisquer controvérsias decorrentes destes Termos, fica eleito o foro da{' '}
              <strong>Comarca do Rio de Janeiro/RJ</strong>, com renúncia a qualquer outro, por mais privilegiado que seja,
              ressalvadas as hipóteses de competência absoluta previstas em lei.
            </p>
            <p>
              As partes comprometem-se a tentar resolver eventuais disputas de forma amigável antes de recorrer à via
              judicial, podendo utilizar mediação ou arbitragem como meios alternativos de solução de conflitos.
            </p>
          </section>

          <section className="legal-section" id="s16">
            <div className="legal-section-header">
              <div className="legal-section-num">16</div>
              <h2 className="legal-section-title">Disposições Gerais</h2>
            </div>
            <ul className="legal-list">
              <li><span>Se qualquer disposição destes Termos for considerada inválida, ilegal ou inexequível, as demais disposições permanecerão em pleno vigor e efeito.</span></li>
              <li><span>A falha da Auton Health em exercer qualquer direito previsto nestes Termos não constituirá renúncia a tal direito.</span></li>
              <li><span>Estes Termos, em conjunto com a Política de Privacidade, constituem o acordo integral entre o usuário e a Auton Health no que diz respeito ao uso da Plataforma, substituindo quaisquer acordos anteriores sobre o mesmo objeto.</span></li>
              <li><span>A Auton Health pode ceder ou transferir seus direitos e obrigações decorrentes destes Termos a qualquer momento, inclusive em caso de fusão, aquisição ou venda de ativos, mediante comunicação ao usuário.</span></li>
              <li><span>O funcionamento da Plataforma se dá por prazo indeterminado, podendo ser encerrado unilateralmente pela Auton Health a qualquer momento, mediante aviso prévio razoável aos usuários.</span></li>
            </ul>
          </section>

          <section className="legal-section" id="s17">
            <div className="legal-section-header">
              <div className="legal-section-num">17</div>
              <h2 className="legal-section-title">Canal de Contato e Atendimento</h2>
            </div>
            <p>
              Para dúvidas, solicitações, reclamações ou exercício de direitos relacionados a estes Termos ou à Política
              de Privacidade, entre em contato com a Auton Health pelos seguintes canais:
            </p>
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
            <div className="legal-closing-icon"><FileCheck size={22} /></div>
            <div className="legal-closing-content">
              <h3>Confirmação de Concordância</h3>
              <p>
                Ao acessar, cadastrar-se ou utilizar qualquer funcionalidade da Plataforma Auton Health, o usuário declara
                expressamente ter lido, compreendido e concordado com estes Termos de Uso e com a Política de Privacidade.
                A aceitação é condição indispensável para o uso da Plataforma.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="legal-page-footline">
        <p><strong>Auton Health Ltda.</strong> · CNPJ 64.493.228/0001-43</p>
        <p>Última atualização: abril de 2026 · <a href="/privacidade">Política de Privacidade</a></p>
      </div>

      <LandingFooter />
    </div>
  );
}
