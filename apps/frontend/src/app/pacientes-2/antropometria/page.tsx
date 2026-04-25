'use client';

import { useState, useEffect, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'next/navigation';
import { gatewayClient } from '@/lib/gatewayClient';
import Link from 'next/link';
import {
  ArrowLeft, Save, ChevronDown, Ruler, BarChart3, Eye, FileText, Calendar,
  Scale, Activity, Bone, Camera, HelpCircle, Edit, TrendingUp, Info, X
} from 'lucide-react';
import './antropometria.css';

interface Patient { id: string; name: string; birth_date?: string; }
interface AntroData {
  peso: string; altura: string; altura_sentado: string; altura_joelho: string;
  dobras: Record<string, string>; circunferencias: Record<string, string>;
  diametros: Record<string, string>; bioimpedancia: Record<string, string>;
}

const DOBRAS = ['Tricipital','Bicipital','Subescapular','Suprailíaca','Abdominal','Peitoral','Axilar média','Coxa medial','Panturrilha medial'];
const CIRCS = ['Pescoço','Ombro','Tórax','Cintura','Abdômen','Quadril','Braço relaxado D','Braço relaxado E','Braço contraído D','Braço contraído E','Antebraço D','Antebraço E','Punho','Coxa proximal D','Coxa medial D','Coxa distal D','Panturrilha D'];
const DIAMS = ['Biestilóideo (punho)','Biepicondilar úmero','Biepicondilar fêmur'];
const BIOS = ['Gordura (%)','Massa muscular (%)','Massa muscular (kg)','Água corporal (kg)','Peso ósseo (kg)','Gordura visceral','Idade metabólica'];

function initData(): AntroData {
  return {
    peso: '80.5', altura: '178', altura_sentado: '', altura_joelho: '',
    dobras: Object.fromEntries(DOBRAS.map(f => [f, ''])),
    circunferencias: Object.fromEntries(CIRCS.map(f => [f, f === 'Cintura' ? '92' : f === 'Quadril' ? '100' : f === 'Braço relaxado D' ? '33' : ''])),
    diametros: Object.fromEntries(DIAMS.map(f => [f, ''])),
    bioimpedancia: Object.fromEntries(BIOS.map(f => [f, ''])),
  };
}

function Section({ title, icon, children, open: def = false }: { title: string; icon: React.ReactNode; children: React.ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(def);
  return (
    <div className="antro-section">
      <button className="antro-section-trigger" onClick={() => setOpen(!open)}>
        <div className="antro-section-trigger-left">{icon}<span>{title}</span></div>
        <ChevronDown size={16} className={`antro-chevron ${open ? 'open' : ''}`} />
      </button>
      <div className={`antro-section-body ${open ? 'open' : ''}`}><div className="antro-section-inner">{children}</div></div>
    </div>
  );
}

function Fields({ fields, values, unit, onChange }: { fields: string[]; values: Record<string, string>; unit: string; onChange: (k: string, v: string) => void }) {
  return (
    <div className="antro-field-grid">
      {fields.map(f => (
        <div key={f} className="antro-field">
          <label className="antro-label">{f}{unit && <span className="antro-unit"> ({unit})</span>}</label>
          <input type="number" step="0.1" value={values[f] || ''} onChange={e => onChange(f, e.target.value)} placeholder="—" className="antro-input" />
        </div>
      ))}
    </div>
  );
}

function Row({ label, value, accent, action }: { label: string; value: string; accent?: boolean; action?: React.ReactNode }) {
  return (
    <div className="antro-result-row">
      <span className="antro-result-label">{label}</span>
      <div className="antro-result-right">
        <span className={`antro-result-value ${accent ? 'accent' : ''}`}>{value}</span>
        {action}
      </div>
    </div>
  );
}

function Content() {
  const searchParams = useSearchParams();
  const id = searchParams?.get('id') ?? '';
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AntroData>(initData());
  const [viewMode, setViewMode] = useState<'entrada' | 'evolucao'>('entrada');
  const [showHistorico, setShowHistorico] = useState(false);
  const [avalAtual, setAvalAtual] = useState<string>('atual');

  const AVALIACOES_ANTERIORES = [
    { id: 'atual', label: 'Avaliação atual', date: new Date().toLocaleDateString('pt-BR'), data: initData() },
    { id: 'av2', label: 'Avaliação 2', date: '01/03/2026', data: { ...initData(), peso: '81.2', circunferencias: { ...initData().circunferencias, Cintura: '93', Quadril: '100' } } },
    { id: 'av3', label: 'Avaliação 3', date: '01/02/2026', data: { ...initData(), peso: '82.8', circunferencias: { ...initData().circunferencias, Cintura: '94.5', Quadril: '101' } } },
    { id: 'av4', label: 'Avaliação 4', date: '01/01/2026', data: { ...initData(), peso: '84', circunferencias: { ...initData().circunferencias, Cintura: '96', Quadril: '102' } } },
  ];

  useEffect(() => {
    (async () => {
      if (!id) { setLoading(false); return; }
      try { const r = await gatewayClient.get(`/patients/${id}`); if (r.success && r.patient) setPatient(r.patient); } catch {}
      setLoading(false);
    })();
  }, [id]);

  if (loading) return <div className="antro-page"><div className="antro-loader"><div className="antro-spinner" /><span>Carregando...</span></div></div>;
  if (!patient) return <div className="antro-page"><Link href={`/pacientes-2/detalhes/?id=${id}`} className="antro-back"><ArrowLeft size={16} />Voltar</Link><div className="antro-loader"><span>Paciente não encontrado</span></div></div>;

  const age = patient.birth_date ? Math.floor((Date.now() - new Date(patient.birth_date).getTime()) / 31557600000) : null;
  const peso = parseFloat(data.peso) || 0;
  const altura = parseFloat(data.altura) || 0;
  const am = altura / 100;
  const imc = am > 0 ? peso / (am * am) : 0;
  const imcClass = imc < 18.5 ? 'Baixo peso' : imc < 25 ? 'Eutrófico' : imc < 30 ? 'Sobrepeso' : imc < 35 ? 'Obesidade I' : 'Obesidade II+';
  const piMin = am > 0 ? (18.5 * am * am).toFixed(1) : '—';
  const piMax = am > 0 ? (24.9 * am * am).toFixed(1) : '—';
  const cin = parseFloat(data.circunferencias['Cintura']) || 0;
  const quad = parseFloat(data.circunferencias['Quadril']) || 0;
  const rcq = quad > 0 ? cin / quad : 0;
  const rcqRisco = rcq === 0 ? '—' : rcq > 0.9 ? 'Elevado' : rcq > 0.85 ? 'Moderado' : 'Baixo';
  const avalDate = new Date().toLocaleDateString('pt-BR');
  const sf = (s: 'dobras' | 'circunferencias' | 'diametros' | 'bioimpedancia', k: string, v: string) => setData(p => ({ ...p, [s]: { ...p[s], [k]: v } }));

  return (
    <div className="antro-page">
      <Link href={`/pacientes-2/detalhes/?id=${id}`} className="antro-back"><ArrowLeft size={16} /> Retornar ao menu do paciente</Link>

      {/* Header */}
      <div className="antro-header-card">
        <div className="antro-header-top">
          <div className="antro-header-info">
            <div className="antro-header-icon"><Ruler size={22} /></div>
            <div>
              <h1 className="antro-title">Avaliação Antropométrica</h1>
              <div className="antro-meta">
                <span>{patient.name}</span>
                {age && <><span className="antro-meta-sep" /><span>{age} anos</span></>}
                <span className="antro-meta-sep" />
                <span>{AVALIACOES_ANTERIORES.find(a => a.id === avalAtual)?.date || avalDate}</span>
              </div>
            </div>
          </div>
          <div className="antro-header-actions">
            <button className="antro-action-btn" onClick={() => setViewMode(viewMode === 'entrada' ? 'evolucao' : 'entrada')} style={viewMode === 'evolucao' ? { background: 'var(--primary-color)', color: '#fff', borderColor: 'var(--primary-color)' } : {}}>
              <TrendingUp size={14} /> {viewMode === 'evolucao' ? 'Dados de entrada' : 'Ver evolução'}
            </button>
            <button className="antro-action-btn" onClick={() => setShowHistorico(true)}><Eye size={14} /> Avaliações anteriores</button>
          </div>
        </div>
      </div>

      {viewMode === 'evolucao' ? (
        /* ── EVOLUÇÃO VIEW ── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Summary cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '.75rem' }}>
            {[
              { label: 'Peso Atual', value: `${peso} kg`, sub: imc > 0 ? `IMC ${imc.toFixed(1)}` : '', color: '' },
              { label: 'Variação', value: '-4.0 kg', sub: 'Últimos 90 dias', color: '#16a34a' },
              { label: '% Gordura', value: data.bioimpedancia['Gordura (%)'] || '—', sub: 'Bioimpedância', color: '#eab308' },
              { label: 'Massa Muscular', value: data.bioimpedancia['Massa muscular (kg)'] ? `${data.bioimpedancia['Massa muscular (kg)']} kg` : '—', sub: 'Bioimpedância', color: '#3b82f6' },
            ].map((c, i) => (
              <div key={i} className="antro-panel" style={{ padding: '1rem 1.25rem' }}>
                <div style={{ fontSize: '.625rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', marginBottom: '4px' }}>{c.label}</div>
                <div className={!c.color ? 'antro-evol-value' : ''} style={{ fontSize: '1.375rem', fontWeight: 800, letterSpacing: '-.5px', color: c.color || 'var(--primary-color)' }}>{c.value}</div>
                {c.sub && <div style={{ fontSize: '.6875rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{c.sub}</div>}
              </div>
            ))}
          </div>

          {/* Peso chart */}
          <div className="antro-panel">
            <div className="antro-panel-header"><h2 className="antro-panel-title">Evolução do Peso</h2></div>
            <div style={{ padding: '.5rem 0' }}>
              <svg viewBox="0 0 800 60" style={{ width: '100%', display: 'block' }}>
                {(() => {
                  const pts = [
                    { d: '01/01', v: 84 }, { d: '15/01', v: 83.5 }, { d: '01/02', v: 82.8 },
                    { d: '15/02', v: 82 }, { d: '01/03', v: 81.2 }, { d: '15/03', v: 80.5 }, { d: '01/04', v: 80 },
                  ];
                  const min = 78, max = 86, mx = 24, h = 40;
                  const step = (800 - mx * 2) / (pts.length - 1);
                  const coords = pts.map((p, i) => ({ x: mx + i * step, y: 8 + (h - 8) * (1 - (p.v - min) / (max - min)) }));
                  return (
                    <>
                      <polyline points={coords.map(c => `${c.x},${c.y}`).join(' ')} fill="none" stroke="var(--primary-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      {coords.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r="3" fill="#fff" stroke="var(--primary-color)" strokeWidth="1.5" />)}
                      {pts.map((p, i) => <text key={i} x={mx + i * step} y={h + 18} textAnchor="middle" fontSize="8" fill="var(--text-secondary,#999)">{p.d}</text>)}
                      {pts.map((p, i) => <text key={`v${i}`} x={coords[i].x} y={coords[i].y - 6} textAnchor="middle" fontSize="7" fill="var(--text-primary)" fontWeight="600">{p.v}</text>)}
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>

          {/* IMC + Circunferências charts */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="antro-panel">
              <div className="antro-panel-header"><h2 className="antro-panel-title">Evolução do IMC</h2></div>
              <div style={{ padding: '.5rem 0' }}>
                <svg viewBox="0 0 500 60" style={{ width: '100%', display: 'block' }}>
                  {(() => {
                    const pts = [
                      { d: '01/01', v: 26.5 }, { d: '01/02', v: 26.1 }, { d: '01/03', v: 25.6 }, { d: '01/04', v: 25.2 },
                    ];
                    const min = 24, max = 28, mx = 24, h = 40;
                    const step = (500 - mx * 2) / (pts.length - 1);
                    const coords = pts.map((p, i) => ({ x: mx + i * step, y: 8 + (h - 8) * (1 - (p.v - min) / (max - min)) }));
                    return (
                      <>
                        <polyline points={coords.map(c => `${c.x},${c.y}`).join(' ')} fill="none" stroke="#eab308" strokeWidth="2" strokeLinecap="round" />
                        {coords.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r="3" fill="#fff" stroke="#eab308" strokeWidth="1.5" />)}
                        {pts.map((p, i) => <text key={i} x={mx + i * step} y={h + 18} textAnchor="middle" fontSize="8" fill="var(--text-secondary)">{p.d}</text>)}
                        {pts.map((p, i) => <text key={`v${i}`} x={coords[i].x} y={coords[i].y - 6} textAnchor="middle" fontSize="7" fill="var(--text-primary)" fontWeight="600">{p.v}</text>)}
                      </>
                    );
                  })()}
                </svg>
              </div>
            </div>

            <div className="antro-panel">
              <div className="antro-panel-header"><h2 className="antro-panel-title">Circunferência Abdominal</h2></div>
              <div style={{ padding: '.5rem 0' }}>
                <svg viewBox="0 0 500 60" style={{ width: '100%', display: 'block' }}>
                  {(() => {
                    const pts = [
                      { d: '01/01', v: 96 }, { d: '01/02', v: 94.5 }, { d: '01/03', v: 93 }, { d: '01/04', v: 92 },
                    ];
                    const min = 88, max = 98, mx = 24, h = 40;
                    const step = (500 - mx * 2) / (pts.length - 1);
                    const coords = pts.map((p, i) => ({ x: mx + i * step, y: 8 + (h - 8) * (1 - (p.v - min) / (max - min)) }));
                    return (
                      <>
                        <polyline points={coords.map(c => `${c.x},${c.y}`).join(' ')} fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
                        {coords.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r="3" fill="#fff" stroke="#ef4444" strokeWidth="1.5" />)}
                        {pts.map((p, i) => <text key={i} x={mx + i * step} y={h + 18} textAnchor="middle" fontSize="8" fill="var(--text-secondary)">{p.d}</text>)}
                        {pts.map((p, i) => <text key={`v${i}`} x={coords[i].x} y={coords[i].y - 6} textAnchor="middle" fontSize="7" fill="var(--text-primary)" fontWeight="600">{p.v}</text>)}
                      </>
                    );
                  })()}
                </svg>
              </div>
            </div>
          </div>

          {/* Composição corporal */}
          <div className="antro-panel">
            <div className="antro-panel-header"><h2 className="antro-panel-title">Composição Corporal (Histórico)</h2></div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.8125rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                    {['Data', 'Peso (kg)', 'IMC', '% Gordura', 'Massa Musc. (kg)', 'C. Abdominal', 'C. Quadril', 'RCQ'].map(h => (
                      <th key={h} style={{ padding: '.625rem .5rem', textAlign: 'left', fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--text-secondary)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { d: '01/04/2026', p: '80.0', imc: '25.2', gc: '21.8%', mm: '—', ca: '92', cq: '100', rcq: '0.92' },
                    { d: '01/03/2026', p: '81.2', imc: '25.6', gc: '22.1%', mm: '—', ca: '93', cq: '100', rcq: '0.93' },
                    { d: '01/02/2026', p: '82.8', imc: '26.1', gc: '22.5%', mm: '—', ca: '94.5', cq: '101', rcq: '0.94' },
                    { d: '01/01/2026', p: '84.0', imc: '26.5', gc: '23.0%', mm: '—', ca: '96', cq: '102', rcq: '0.94' },
                  ].map((r, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>{r.d}</td>
                      <td style={{ padding: '.5rem', color: 'var(--text-primary)' }}>{r.p}</td>
                      <td style={{ padding: '.5rem', color: 'var(--text-primary)' }}>{r.imc}</td>
                      <td style={{ padding: '.5rem', color: 'var(--text-primary)' }}>{r.gc}</td>
                      <td style={{ padding: '.5rem', color: 'var(--text-secondary)' }}>{r.mm}</td>
                      <td style={{ padding: '.5rem', color: 'var(--text-primary)' }}>{r.ca} cm</td>
                      <td style={{ padding: '.5rem', color: 'var(--text-primary)' }}>{r.cq} cm</td>
                      <td style={{ padding: '.5rem', color: 'var(--text-primary)' }}>{r.rcq}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
      /* ── ENTRADA VIEW ── */
      <>

      {/* ── Entrada: Dados básicos + Medidas detalhadas (full width) ── */}
      <div className="antro-panel antro-panel-full">
        <div className="antro-panel-header"><h2 className="antro-panel-title">Dados de Entrada</h2></div>
        <div className="antro-info-banner"><Info size={14} /><span>Paciente acamado? <a href="#">Estimar peso pelo método alternativo</a></span></div>

        <div className="antro-basic-grid-4">
          {([
            { label: 'Peso', unit: 'Kg', key: 'peso' as const, ph: '—' },
            { label: 'Altura', unit: 'cm', key: 'altura' as const, ph: '—' },
            { label: 'Altura sentado', unit: 'cm', key: 'altura_sentado' as const, ph: 'Opcional' },
            { label: 'Altura do joelho', unit: 'cm', key: 'altura_joelho' as const, ph: 'Opcional' },
          ]).map(f => (
            <div key={f.key} className="antro-field">
              <label className="antro-label">{f.label} <span className="antro-unit">({f.unit})</span></label>
              <input type="number" step="0.1" value={data[f.key]} onChange={e => setData(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.ph} className="antro-input" />
            </div>
          ))}
        </div>

        <Section title="Dobras cutâneas (mm)" icon={<Scale size={15} />}>
          <Fields fields={DOBRAS} values={data.dobras} unit="mm" onChange={(k, v) => sf('dobras', k, v)} />
        </Section>
        <Section title="Circunferências corporais (cm)" icon={<Ruler size={15} />}>
          <Fields fields={CIRCS} values={data.circunferencias} unit="cm" onChange={(k, v) => sf('circunferencias', k, v)} />
        </Section>
        <Section title="Diâmetro ósseo (cm)" icon={<Bone size={15} />}>
          <Fields fields={DIAMS} values={data.diametros} unit="cm" onChange={(k, v) => sf('diametros', k, v)} />
        </Section>
        <Section title="Balança de bioimpedância" icon={<Activity size={15} />}>
          <Fields fields={BIOS} values={data.bioimpedancia} unit="" onChange={(k, v) => sf('bioimpedancia', k, v)} />
        </Section>
        <Section title="Evolução fotográfica" icon={<Camera size={15} />}>
          <Link href={`/pacientes-2/detalhes/?id=${id}`} className="antro-action-btn" style={{ textDecoration: 'none' }}><Camera size={14} /> Ver fotos de evolução</Link>
        </Section>

        <button className="antro-save-btn"><Save size={16} /> Salvar alterações</button>
      </div>

      {/* ── Resultados: 3 cards lado a lado ── */}
      <div className="antro-results-grid">
        {/* Grupo 1: Pesos e Medidas */}
        <div className="antro-panel">
          <div className="antro-panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <h2 className="antro-panel-title">Pesos e Medidas</h2>
              <HelpCircle size={14} style={{ color: 'var(--text-secondary)', cursor: 'help' }} />
            </div>
            <button className="antro-action-btn"><BarChart3 size={14} /> Gráficos</button>
          </div>
          <Row label="Peso atual" value={peso ? `${peso} Kg` : '—'} />
          <Row label="Altura atual" value={altura ? `${altura} cm` : '—'} />
          <Row label="IMC" value={imc > 0 ? `${imc.toFixed(1)} Kg/m²` : '—'} accent />
          <Row label="Classificação" value={imc > 0 ? imcClass : '—'} accent />
          <Row label="Peso ideal" value={am > 0 ? `${piMin} – ${piMax} Kg` : '—'} />
          <Row label="RCQ" value={rcq > 0 ? rcq.toFixed(2) : '—'} />
          <Row label="Risco Metabólico" value={rcqRisco} accent={rcqRisco === 'Elevado'} />
          <Row label="CMB (cm)" value="—" action={<button className="antro-link-btn">Escolha a fórmula</button>} />
          <Row label="Classif. CMB" value="—" />
        </div>

        {/* Grupo 2: Dobras */}
        <div className="antro-panel">
          <div className="antro-panel-header"><h2 className="antro-panel-title">Dobras e Diâmetro Ósseo</h2></div>
          <Row label="% Gordura" value="—" />
          <Row label="% Ideal" value="—" />
          <Row label="Classif. % GC" value="—" action={<button className="antro-link-btn"><Edit size={11} /> Editar</button>} />
          <Row label="Peso de gordura" value="—" />
          <Row label="Peso ósseo" value="—" />
          <Row label="Massa Muscular" value="—" />
          <Row label="Peso residual" value="—" />
          <Row label="Massa Livre Gord." value="—" />
          <Row label="Somatório Dobras" value="—" />
          <Row label="Dens. Corporal" value="—" />
          <Row label="Referência" value="—" />
        </div>

        {/* Grupo 3: Bioimpedância */}
        <div className="antro-panel">
          <div className="antro-panel-header"><h2 className="antro-panel-title">Bioimpedância</h2></div>
          <Row label="% Gordura" value={data.bioimpedancia['Gordura (%)'] ? `${data.bioimpedancia['Gordura (%)']}%` : '—'} />
          <Row label="% Ideal" value="15% – 25%" />
          <Row label="Classif. % GC" value="—" action={<button className="antro-link-btn"><Edit size={11} /> Editar</button>} />
          <Row label="% Massa Muscular" value={data.bioimpedancia['Massa muscular (%)'] ? `${data.bioimpedancia['Massa muscular (%)']}%` : '—'} />
          <Row label="Massa Muscular" value={data.bioimpedancia['Massa muscular (kg)'] ? `${data.bioimpedancia['Massa muscular (kg)']} Kg` : '—'} />
          <Row label="Água Corporal" value={data.bioimpedancia['Água corporal (kg)'] ? `${data.bioimpedancia['Água corporal (kg)']} Kg` : '—'} />
          <Row label="Peso Ósseo" value={data.bioimpedancia['Peso ósseo (kg)'] ? `${data.bioimpedancia['Peso ósseo (kg)']} Kg` : '—'} />
          <Row label="Massa de gordura" value="—" />
          <Row label="Massa Livre Gord." value="—" />
          <Row label="Gord. Visceral" value={data.bioimpedancia['Gordura visceral'] || '—'} />
          <Row label="Idade Metabólica" value={data.bioimpedancia['Idade metabólica'] ? `${data.bioimpedancia['Idade metabólica']} anos` : '—'} />
        </div>
      </div>
      </>
      )}

      {/* Modal: Avaliações anteriores */}
      {showHistorico && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowHistorico(false); }}>
          <div className="portal-modal" style={{ maxWidth: 480 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Avaliações Anteriores</h3>
              <button className="det-modal-close" onClick={() => setShowHistorico(false)}><X size={18} /></button>
            </div>
            <div style={{ padding: '.5rem 0' }}>
              {AVALIACOES_ANTERIORES.map((av) => (
                <div
                  key={av.id}
                  onClick={() => { setData(av.data); setAvalAtual(av.id); setShowHistorico(false); }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '.875rem 1.5rem', cursor: 'pointer',
                    borderLeft: avalAtual === av.id ? '3px solid var(--accent-blue, var(--primary-color))' : '3px solid transparent',
                    background: avalAtual === av.id ? 'rgba(30,58,95,.04)' : 'transparent',
                    transition: 'all .15s ease',
                  }}
                  onMouseEnter={e => { if (avalAtual !== av.id) e.currentTarget.style.background = 'var(--hover-bg, rgba(0,0,0,.02))'; }}
                  onMouseLeave={e => { if (avalAtual !== av.id) e.currentTarget.style.background = 'transparent'; }}
                >
                  <div>
                    <div style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{av.label}</div>
                    <div style={{ fontSize: '.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{av.date}</div>
                  </div>
                  {avalAtual === av.id && (
                    <span className="antro-atual-badge" style={{ fontSize: '.6875rem', fontWeight: 600, padding: '3px 8px', borderRadius: '100px' }}>Atual</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>,
      document.body)}
    </div>
  );
}

export default function AntropometriaPage() {
  return (
    <Suspense fallback={<div className="antro-page"><div className="antro-loader"><div className="antro-spinner" /><span>Carregando...</span></div></div>}>
      <Content />
    </Suspense>
  );
}
