'use client';

import { Search, Bell, User, LogOut, ChevronDown, Moon, Sun, Settings, GraduationCap, RotateCcw, PlayCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { useTheme } from 'next-themes';



export function Header() {
  const { user, signOut, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [medicoData, setMedicoData] = useState<any>(null);
  const [loadingMedico, setLoadingMedico] = useState(true);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);


  // Extrair dados do usuário diretamente do useAuth
  const email = user?.email || '';
  // Usar o nome do médico da tabela medicos quando disponível, caso contrário usar metadata ou email
  const displayName = medicoData?.name || user?.user_metadata?.name || email?.split('@')[0] || 'Usuário';

  // Aguarda a hidratação para evitar erro de mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Buscar dados do médico
  useEffect(() => {
    const fetchMedicoData = async () => {
      if (!user?.id) {
        setLoadingMedico(false);
        return;
      }

      try {
        // Buscar usando user_auth (FK para auth.users)
        const { data, error } = await supabase
          .from('medicos')
          .select('name, profile_pic')
          .eq('user_auth', user.id)
          .maybeSingle();

        if (error) {
          console.error('Header: Erro ao buscar dados do médico:', error);
        } else if (data) {
          setMedicoData(data);
        }
        // Se não houver dados, simplesmente não define nada (usa fallback)
      } catch (err) {
        console.error('Header: Erro ao buscar dados do médico:', err);
      } finally {
        setLoadingMedico(false);
      }
    };

    fetchMedicoData();
  }, [user?.id]);

  // Função para alternar tema
  const toggleTheme = () => {
    if (mounted) {
      setTheme(theme === 'dark' ? 'light' : 'dark');
    }
  };

  // Função para fazer logout
  const handleLogout = async () => {
    await signOut();
    router.push('/auth/signin');
  };

  // Função para ir para configurações
  const handleGoToSettings = () => {
    setShowUserMenu(false);
    router.push('/configuracoes');
  };



  const [showTutorialMenu, setShowTutorialMenu] = useState(false);
  const tutorialMenuRef = useRef<HTMLDivElement>(null);

  // Close tutorial menu on outside click
  useEffect(() => {
    if (!showTutorialMenu) return;
    const handleClick = (e: MouseEvent) => {
      if (tutorialMenuRef.current && !tutorialMenuRef.current.contains(e.target as Node)) {
        setShowTutorialMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showTutorialMenu]);

  const handleRestartTutorial = useCallback(() => {
    setShowTutorialMenu(false);
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('auton_tutorial_done_')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
    localStorage.setItem('auton_tutorial_active', 'true');
    window.dispatchEvent(new CustomEvent('tutorial-restart'));
  }, []);

  const [showVideoModal, setShowVideoModal] = useState(false);

  const handleWatchLesson = useCallback(() => {
    setShowTutorialMenu(false);
    setShowVideoModal(true);
  }, []);

  return (
    <>
      <header className="header main-header">
        <div className="header-content main-header-content">

          {/* Right Side Actions */}
          <div className="header-actions">

          {/* Tutorial Menu */}
          <div className="tutorial-menu-wrapper" ref={tutorialMenuRef} style={{ position: 'relative' }}>
            <button
              className="theme-toggle-button tutorial-restart-btn"
              onClick={() => setShowTutorialMenu(!showTutorialMenu)}
              title="Tutorial e aulas"
              aria-label="Tutorial e aulas"
            >
              <GraduationCap className="theme-icon" />
            </button>

            {showTutorialMenu && (
              <div className="tutorial-dropdown" style={{
                position: 'fixed',
                top: tutorialMenuRef.current ? `${tutorialMenuRef.current.getBoundingClientRect().bottom + 4}px` : '72px',
                right: 'auto',
                left: tutorialMenuRef.current ? `${tutorialMenuRef.current.getBoundingClientRect().right - 220}px` : 'auto',
                background: 'var(--card-bg, #ffffff)',
                border: '1px solid var(--border-color, #e5e7eb)',
                borderRadius: '10px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                minWidth: '220px',
                zIndex: 9999,
                animation: 'dropdownFadeIn 0.2s ease-out',
                overflow: 'hidden',
              }}>
                <div style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid var(--border-color, #e5e7eb)',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--text-secondary, #6b7280)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>
                  Central de Ajuda
                </div>
                <button
                  onClick={handleRestartTutorial}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '12px 16px',
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-primary, #1a1a1a)',
                    fontSize: '14px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background 0.15s',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = 'var(--hover-bg, #f3f4f6)')}
                  onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <RotateCcw size={16} style={{ color: 'var(--text-secondary, #6b7280)' }} />
                  Reiniciar Tutorial
                </button>
                <button
                  onClick={handleWatchLesson}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '12px 16px',
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-primary, #1a1a1a)',
                    fontSize: '14px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background 0.15s',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = 'var(--hover-bg, #f3f4f6)')}
                  onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <PlayCircle size={16} style={{ color: 'var(--text-secondary, #6b7280)' }} />
                  Assistir Aula
                </button>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            className="theme-toggle-button dark-mode-toggle-btn"
            onClick={toggleTheme}
            title={mounted ? (theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro') : 'Alternar tema'}
            aria-label="Alternar tema"
          >
            {mounted && theme === 'dark' ? (
              <Sun className="theme-icon" />
            ) : (
              <Moon className="theme-icon" />
            )}
          </button>

          {/* User Menu */}
          <div className="user-menu">
            <button 
              className="user-button"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <div className="user-info-header">
                <div className="user-name-email">
                  <span className="user-full-name">
                    {loading ? 'Carregando...' : displayName}
                  </span>
                  <span className="user-email-header">
                    {loading ? 'Carregando...' : email}
                  </span>
                </div>
                <div className="user-avatar">
                  {(() => {
                    if (medicoData?.profile_pic) {
                      return (
                        <Image
                          src={medicoData.profile_pic}
                          alt="Foto de perfil"
                          width={40}
                          height={40}
                          className="user-profile-image"
                          style={{
                            borderRadius: '50%',
                            objectFit: 'cover'
                          }}
                          unoptimized
                        />
                      );
                    } else if (displayName && displayName !== 'Usuário' && displayName !== 'Carregando...') {
                      return (
                        <div className="user-initials">
                          {displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                      );
                    } else {
                      return <User className="theme-icon" />;
                    }
                  })()}
                </div>
                <ChevronDown className="dropdown-icon" />
              </div>
            </button>
            
            {showUserMenu && (
              <div className="user-dropdown">
                <div className="user-info">
                  <p className="user-email">{email}</p>
                </div>
                <button 
                  className="dropdown-item-button"
                  onClick={handleGoToSettings}
                >
                  <Settings className="w-4 h-4" />
                  Configurações
                </button>
                <button 
                  className="logout-button"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4" />
                  Sair
                </button>
              </div>
            )}
          </div>
          </div>
        </div>
      </header>

      {/* Video Lesson Modal */}
      {showVideoModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(6px)',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowVideoModal(false); }}
        >
          <div style={{
            background: 'var(--card-bg, #ffffff)',
            borderRadius: '16px',
            width: '90vw',
            maxWidth: '960px',
            maxHeight: '90vh',
            overflow: 'hidden',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.3)',
            animation: 'dropdownFadeIn 0.25s ease-out',
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '20px 24px',
              borderBottom: '1px solid var(--border-color, #e5e7eb)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #1B4266, #2a6a9e)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <PlayCircle size={20} color="#fff" />
                </div>
                <div>
                  <h2 style={{
                    fontSize: '18px',
                    fontWeight: 700,
                    color: 'var(--text-primary, #1a1a1a)',
                    margin: 0,
                  }}>
                    Aula - {pathname === '/dashboard' ? 'Dashboard' : pathname === '/consultas' ? 'Consultas' : pathname === '/agenda' ? 'Agenda' : pathname === '/pacientes' ? 'Pacientes' : pathname === '/configuracoes' ? 'Configuracoes' : pathname?.includes('/consulta/nova') ? 'Nova Consulta' : 'Plataforma'}
                  </h2>
                  <p style={{
                    fontSize: '13px',
                    color: 'var(--text-secondary, #6b7280)',
                    margin: 0,
                  }}>
                    Aprenda a utilizar esta tela
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowVideoModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary, #999)',
                  cursor: 'pointer',
                  fontSize: '24px',
                  padding: '4px 8px',
                  borderRadius: '8px',
                  transition: 'background 0.15s',
                }}
                onMouseOver={(e) => (e.currentTarget.style.background = 'var(--hover-bg, #f3f4f6)')}
                onMouseOut={(e) => (e.currentTarget.style.background = 'none')}
              >
                ✕
              </button>
            </div>

            {/* Video Player Area */}
            <div style={{
              position: 'relative',
              width: '100%',
              paddingTop: '56.25%',
              background: '#000',
            }}>
              {/* Replace src with actual video URL per page */}
              <div style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '16px',
                color: '#fff',
              }}>
                <PlayCircle size={64} strokeWidth={1.5} style={{ opacity: 0.6 }} />
                <p style={{ fontSize: '16px', opacity: 0.7 }}>Video em breve</p>
              </div>
              {/*
              <iframe
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
                src="https://www.youtube.com/embed/VIDEO_ID"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
              */}
            </div>
          </div>
        </div>
      )}
    </>
  );
}