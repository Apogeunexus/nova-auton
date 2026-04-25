'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const WHATSAPP_NUMBER = '5511949460159';
const WHATSAPP_MESSAGE = 'Olá! Preciso de ajuda com a plataforma Auton Health.';
const BTN_SIZE = 56;
const EDGE_MARGIN = 24;
const DRAG_THRESHOLD = 4; // px — movimento abaixo disso é considerado clique
const VELOCITY_WEIGHT = 120; // projeta direção do drag ao soltar (ms de inércia)
const STORAGE_KEY = 'wa-btn-snap';

const HIDDEN_PATHS = [
  '/consulta/online/doctor',
  '/consulta/online/patient',
  '/consulta/presencial',
  '/consulta/online/setup',
  '/consulta-2/online',
  '/consulta-2/presencial',
  '/configuracoes',
  '/configuracoes-2',
  '/auth',
  '/auth-2',
];

type SnapKey = 'tl' | 'tr' | 'bl' | 'br' | 'ml' | 'mr' | 'tc' | 'bc';
interface Position { x: number; y: number; }

function snapPositions(): Record<SnapKey, Position> {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const leftX = EDGE_MARGIN;
  const rightX = W - BTN_SIZE - EDGE_MARGIN;
  const topY = EDGE_MARGIN;
  const botY = H - BTN_SIZE - EDGE_MARGIN;
  const midX = Math.round((W - BTN_SIZE) / 2);
  const midY = Math.round((H - BTN_SIZE) / 2);
  return {
    tl: { x: leftX, y: topY },
    tr: { x: rightX, y: topY },
    bl: { x: leftX, y: botY },
    br: { x: rightX, y: botY },
    ml: { x: leftX, y: midY },
    mr: { x: rightX, y: midY },
    tc: { x: midX, y: topY },
    bc: { x: midX, y: botY },
  };
}

function nearestSnap(center: Position, velocity: Position): { key: SnapKey; pos: Position } {
  // Projeta a posição atual com base na velocidade recente, para que
  // "arremessar" em direção a uma extremidade leve o botão até lá mesmo
  // que o ponteiro ainda esteja longe.
  const projected = {
    x: center.x + velocity.x * VELOCITY_WEIGHT,
    y: center.y + velocity.y * VELOCITY_WEIGHT,
  };
  const snaps = snapPositions();
  let best: SnapKey = 'br';
  let bestDist = Infinity;
  (Object.keys(snaps) as SnapKey[]).forEach((key) => {
    const p = snaps[key];
    const d = Math.hypot(projected.x - p.x, projected.y - p.y);
    if (d < bestDist) {
      bestDist = d;
      best = key;
    }
  });
  return { key: best, pos: snaps[best] };
}

function getInitialSnap(): SnapKey {
  if (typeof window === 'undefined') return 'br';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw && ['tl', 'tr', 'bl', 'br', 'ml', 'mr', 'tc', 'bc'].includes(raw)) {
      return raw as SnapKey;
    }
  } catch {
    /* ignore */
  }
  return 'br';
}

export function WhatsAppButton() {
  const pathname = usePathname();
  const [snap, setSnap] = useState<SnapKey>('br');
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [animating, setAnimating] = useState(false);
  const [mounted, setMounted] = useState(false);

  const dragStateRef = useRef({
    dragging: false,
    moved: false,
    startPointerX: 0,
    startPointerY: 0,
    startBtnX: 0,
    startBtnY: 0,
    pointerId: null as number | null,
    // Velocidade instantânea (px/ms) calculada do último move
    lastMoveX: 0,
    lastMoveY: 0,
    lastMoveTime: 0,
    velocityX: 0,
    velocityY: 0,
  });

  // Mount: posição inicial + recalcula snap no resize
  useEffect(() => {
    const initial = getInitialSnap();
    const pos = snapPositions()[initial];
    setSnap(initial);
    setPosition(pos);
    setMounted(true);

    const onResize = () => {
      setPosition(snapPositions()[initial]);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Persistir snap no localStorage
  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, snap);
    } catch {
      /* ignore */
    }
  }, [snap, mounted]);

  // Re-posiciona quando snap muda (no mount ou após snap programático)
  useEffect(() => {
    if (!mounted) return;
    setPosition(snapPositions()[snap]);
  }, [snap, mounted]);

  // Ocultar nas telas listadas
  if (HIDDEN_PATHS.some((p) => pathname?.startsWith(p))) return null;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

  const handlePointerDown = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const st = dragStateRef.current;
    st.dragging = true;
    st.moved = false;
    st.startPointerX = e.clientX;
    st.startPointerY = e.clientY;
    st.startBtnX = position.x;
    st.startBtnY = position.y;
    st.pointerId = e.pointerId;
    st.lastMoveX = e.clientX;
    st.lastMoveY = e.clientY;
    st.lastMoveTime = performance.now();
    st.velocityX = 0;
    st.velocityY = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    setAnimating(false); // live drag: sem transição
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const st = dragStateRef.current;
    if (!st.dragging) return;
    const dx = e.clientX - st.startPointerX;
    const dy = e.clientY - st.startPointerY;
    if (!st.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      st.moved = true;
    }
    if (st.moved) {
      // Atualiza posição livre durante o drag
      setPosition({ x: st.startBtnX + dx, y: st.startBtnY + dy });
      // Atualiza velocidade (EMA leve para suavizar jitter)
      const now = performance.now();
      const dt = Math.max(1, now - st.lastMoveTime);
      const vx = (e.clientX - st.lastMoveX) / dt;
      const vy = (e.clientY - st.lastMoveY) / dt;
      st.velocityX = st.velocityX * 0.6 + vx * 0.4;
      st.velocityY = st.velocityY * 0.6 + vy * 0.4;
      st.lastMoveX = e.clientX;
      st.lastMoveY = e.clientY;
      st.lastMoveTime = now;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const st = dragStateRef.current;
    if (!st.dragging) return;
    st.dragging = false;
    if (st.pointerId !== null && e.currentTarget.hasPointerCapture(st.pointerId)) {
      e.currentTarget.releasePointerCapture(st.pointerId);
    }
    st.pointerId = null;

    if (st.moved) {
      // Calcula snap mais próximo (com projeção de velocidade)
      const { key, pos } = nearestSnap(
        { x: position.x, y: position.y },
        { x: st.velocityX, y: st.velocityY },
      );
      setAnimating(true);
      setSnap(key);
      setPosition(pos);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (dragStateRef.current.moved) {
      e.preventDefault();
      dragStateRef.current.moved = false;
    }
  };

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Fale conosco pelo WhatsApp — arraste para reposicionar"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={handleClick}
      onDragStart={(e) => e.preventDefault()}
      onTransitionEnd={() => setAnimating(false)}
      style={{
        position: 'fixed',
        left: mounted ? position.x : 'auto',
        top: mounted ? position.y : 'auto',
        right: mounted ? 'auto' : 24,
        bottom: mounted ? 'auto' : 24,
        width: BTN_SIZE,
        height: BTN_SIZE,
        borderRadius: '50%',
        background: '#25D366',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
        zIndex: 9999,
        cursor: 'grab',
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        transition: animating
          ? 'left 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s'
          : 'box-shadow 0.2s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.2)'; }}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="#fff" style={{ pointerEvents: 'none' }}>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    </a>
  );
}
