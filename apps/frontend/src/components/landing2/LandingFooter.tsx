'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Instagram, Linkedin, Youtube, Lock } from 'lucide-react';

const PRODUTO = [
  { label: 'Soluções', href: '#solucoes' },
  { label: 'Planos', href: '#planos' },
  { label: 'Método ADS', href: '#metodo' },
  { label: 'Garantia', href: '#garantia' },
];

const INSTITUCIONAL = [
  { label: 'Sobre nós', href: '#top' },
  { label: 'Fundadores', href: '#top' },
  { label: 'Contato', href: 'mailto:contato@autonhealth.com.br' },
  { label: 'Carreiras', href: '#top' },
];

const LEGAL = [
  { label: 'Termos de Uso', href: '/termos' },
  { label: 'Privacidade', href: '/privacidade' },
  { label: 'LGPD', href: '/privacidade' },
  { label: 'Canal de Denúncias', href: 'mailto:denuncias@autonhealth.com.br' },
];

const SOCIALS = [
  { Icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
  { Icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
  { Icon: Youtube, label: 'YouTube', href: 'https://youtube.com' },
];

export default function LandingFooter() {
  return (
    <footer className="land2-footer">
      <div className="land2-container">
        <div className="land2-footer__top">
          <div className="land2-footer__brand">
            <Link href="#top" className="land2-footer__brand-logo">
              <Image
                src="/auton-isologo.png"
                alt=""
                width={28}
                height={28}
                priority={false}
                unoptimized
                aria-hidden
              />
              <span>Auton Health</span>
            </Link>
            <p className="land2-footer__brand-tagline">
              A plataforma sistêmica da saúde integrativa. Feita por profissionais, para
              profissionais.
            </p>
          </div>

          <div>
            <h4 className="land2-footer__col-title">Produto</h4>
            <ul className="land2-footer__col-links">
              {PRODUTO.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="land2-footer__link">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="land2-footer__col-title">Institucional</h4>
            <ul className="land2-footer__col-links">
              {INSTITUCIONAL.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="land2-footer__link">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="land2-footer__col-title">Legal</h4>
            <ul className="land2-footer__col-links">
              {LEGAL.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="land2-footer__link">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="land2-footer__bottom">
          <div className="land2-footer__legal">
            <span className="land2-footer__cnpj">
              Auton Health · CNPJ 00.000.000/0001-00
            </span>
            <span className="land2-footer__compliance">
              <Lock size={11} aria-hidden /> LGPD · Servidores no Brasil
            </span>
          </div>

          <div className="land2-footer__socials">
            {SOCIALS.map(({ Icon, label, href }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noopener noreferrer"
                className="land2-footer__social"
              >
                <Icon size={16} aria-hidden />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
