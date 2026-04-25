# Tela de Treinamento - Documentacao de Desenvolvimento

## Visao Geral

Pagina dedicada a video aulas sobre a plataforma Auton Health. Permite ao usuario assistir conteudos organizados por categoria, com player de video integrado.

**Rota:** `/treinamento`
**Sidebar:** Icone `GraduationCap` (lucide-react), posicionado abaixo de "Configuracoes"

---

## Arquivos

| Arquivo | Caminho | Descricao |
|---------|---------|-----------|
| Layout | `src/app/treinamento/layout.tsx` | Wrapper com `<Layout>` compartilhado (sidebar + header) |
| Page | `src/app/treinamento/page.tsx` | Componente principal com listagem, filtros e modal |
| CSS | `src/app/treinamento/treinamento.css` | Estilos da pagina (cards, modal, filtros, responsivo) |
| Sidebar | `src/components/shared/Sidebar.tsx` | Alterado: import `GraduationCap` + item no `menuItems` |

---

## Estrutura da Pagina

### 1. Header
- Titulo: "Treinamento" (font-size: 28px, font-weight: 600, color: #323232)
- Subtitulo descritivo
- Segue o padrao de titulos das demais telas (ex: "Nova Consulta")

### 2. Barra de Estatisticas
- Total de aulas (dinamico, conta `videoLessons.length`)
- Total de categorias (dinamico, conta `categories.length - 1`)

### 3. Filtros por Categoria
- Pills horizontais com estados: default, hover, active
- Cor ativa: `#1B4266` (branco sobre azul)
- Categorias disponiveis:

| Key | Label |
|-----|-------|
| `todos` | Todos |
| `primeiros-passos` | Primeiros Passos |
| `funcionalidades` | Funcionalidades |
| `consultas` | Consultas |
| `gestao` | Gestao |
| `configuracoes` | Configuracoes |

### 4. Cards de Video (Layout Horizontal)
Todos os cards usam o mesmo layout horizontal:
- **Esquerda:** Thumbnail com gradiente azul (`#0f2b3d` -> `#1B4266` -> `#2a6a9e`), icone da tela + icone PlayCircle, badge de duracao
- **Direita:** Tag da categoria, titulo, descricao, botao "Assistir Aula"
- **Hover:** `translateY(-4px)`, box-shadow aumentado, borda `#1B4266`

### 5. Modal de Video Player
- Overlay escuro com backdrop-filter blur
- Tamanho: `94vw`, max-width `1400px`, max-height `95vh`
- Header: icone azul + titulo + descricao + botao fechar
- Area de video: aspect-ratio 16:9 (padding-top 56.25%)
- Suporta `iframe` (YouTube/Vimeo) via campo `videoUrl`
- Placeholder "Video em breve" quando `videoUrl` nao definida
- Fecha ao clicar fora do modal

---

## Catalogo de Video Aulas (17 aulas)

### Primeiros Passos
| ID | Titulo | Duracao | Icone |
|----|--------|---------|-------|
| `intro-plataforma` | Introducao a Plataforma | 5:30 | Home |
| `dashboard-visao-geral` | Dashboard - Visao Geral | 7:15 | BarChart3 |

### Funcionalidades (1 video por tela)
| ID | Titulo | Duracao | Icone | Tela Correspondente |
|----|--------|---------|-------|---------------------|
| `func-home` | Tela Home (Dashboard) | 6:00 | Home | `/dashboard` |
| `func-nova-consulta` | Tela Nova Consulta | 5:15 | FileText | `/consulta/nova` |
| `func-consultas` | Tela Consultas | 5:30 | MessageCircle | `/consultas` |
| `func-agenda` | Tela Agenda | 5:45 | Calendar | `/agenda` |
| `func-pacientes` | Tela Pacientes | 6:20 | Users | `/pacientes` |
| `func-configuracoes` | Tela Configuracoes | 4:00 | Settings | `/configuracoes` |
| `func-treinamento` | Tela Treinamento | 3:00 | BookOpen | `/treinamento` |

### Consultas
| ID | Titulo | Duracao | Icone |
|----|--------|---------|-------|
| `nova-consulta` | Como Criar uma Nova Consulta | 6:45 | FileText |
| `consulta-telemedicina` | Consulta por Telemedicina | 8:20 | Video |
| `consulta-presencial` | Consulta Presencial | 6:10 | Mic |
| `lista-consultas` | Gerenciando suas Consultas | 5:00 | MessageCircle |

### Gestao
| ID | Titulo | Duracao | Icone |
|----|--------|---------|-------|
| `agenda` | Usando a Agenda | 6:30 | Calendar |
| `pacientes` | Gestao de Pacientes | 7:00 | Users |
| `historico-sessoes` | Historico de Sessoes | 4:45 | Clock |

### Configuracoes
| ID | Titulo | Duracao | Icone |
|----|--------|---------|-------|
| `configuracoes` | Configuracoes do Perfil | 4:00 | Settings |

---

## Como Adicionar um Video Real

No array `videoLessons` em `page.tsx`, adicione o campo `videoUrl` ao item desejado:

```typescript
{
  id: 'intro-plataforma',
  title: 'Introducao a Plataforma',
  description: '...',
  duration: '5:30',
  category: 'primeiros-passos',
  icon: <Home size={28} />,
  videoUrl: 'https://www.youtube.com/embed/VIDEO_ID', // <-- adicionar aqui
},
```

Formatos suportados:
- YouTube: `https://www.youtube.com/embed/VIDEO_ID`
- Vimeo: `https://player.vimeo.com/video/VIDEO_ID`
- Qualquer URL que funcione em `<iframe>`

---

## Como Adicionar uma Nova Aula

1. Adicionar objeto no array `videoLessons` em `page.tsx`:

```typescript
{
  id: 'novo-id-unico',
  title: 'Titulo da Aula',
  description: 'Descricao breve do conteudo.',
  duration: '5:00',
  category: 'funcionalidades', // deve existir em categories[]
  icon: <NomeDoIcone size={28} />,
  videoUrl: 'https://www.youtube.com/embed/VIDEO_ID', // opcional
},
```

2. Se necessario, adicionar nova categoria no array `categories`:

```typescript
{ key: 'nova-categoria', label: 'Nova Categoria' },
```

---

## Como Adicionar uma Nova Tela ao Catalogo de Funcionalidades

Ao criar uma nova tela na plataforma:

1. Adicionar item em `menuItems` no `Sidebar.tsx`
2. Adicionar video correspondente na categoria `funcionalidades` em `page.tsx`
3. O card aparecera automaticamente na secao "Funcionalidades"

---

## Design Tokens

| Token | Valor | Uso |
|-------|-------|-----|
| Cor primaria | `#1B4266` | Botoes, tags, filtro ativo, thumbnail gradiente |
| Cor primaria hover | `#153550` | Hover nos botoes |
| Cor secundaria | `#2a6a9e` | Gradiente thumbnail, stat values |
| Titulo | 28px / 600 / `#323232` | Header da pagina |
| Secao titulo | 18px / 700 | Titulos das secoes de categoria |
| Card titulo | 22px / 700 | Titulo dentro do card horizontal |
| Card descricao | 14px | Texto descritivo |
| Tag | 11px / 600 / uppercase | Badge de categoria no card |
| Border radius card | 16px | Cards horizontais |
| Border radius modal | 16px | Modal de video |
| Border radius filtro | 20px | Pills de categoria |

---

## Dependencias

- `lucide-react` — icones (PlayCircle, Home, FileText, MessageCircle, Calendar, Users, Settings, Video, Mic, BarChart3, Clock, BookOpen, ChevronRight, GraduationCap)
- `next/link` — navegacao (via Sidebar)
- CSS variables do tema global (`--card-bg`, `--text-primary`, `--text-secondary`, `--border-color`, `--hover-bg`)

---

## Responsividade

| Breakpoint | Grid | Card Featured |
|------------|------|---------------|
| Desktop (>1024px) | Lista vertical | Horizontal (thumb 420px + body) |
| Tablet (<=1024px) | Lista vertical | Vertical (thumb full-width + body abaixo) |
| Mobile (<=640px) | Lista vertical | Vertical, padding reduzido |

---

## Relacao com Central de Ajuda (Header)

O botao de capelo no header (`GraduationCap`) abre um dropdown "Central de Ajuda" com:
- **Reiniciar Tutorial** — reinicia o tutorial guiado da tela atual
- **Assistir Aula** — abre modal de video com placeholder (mesmo padrao visual)

A tela de Treinamento e independente desse dropdown — oferece o catalogo completo de todas as aulas.
