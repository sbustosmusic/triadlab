import type { ReactNode } from 'react';
import { useLanguage } from '../../features/settings/LanguageContext';

export function AppBackdrop({
  children,
}: {
  variant?: 'dashboard' | 'training';
  children: ReactNode;
}) {
  const { t } = useLanguage();

  return (
    <div className="aero-backdrop min-h-[1024px] flex flex-col relative overflow-x-clip">
      {/* Background Texture: Harmonic Triad Triangle Lattice */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <svg
          className="w-full h-full"
          viewBox="0 0 1440 1024"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          {/* Upper-Right Triad Geometry */}
          <g transform="translate(1210, 560)">
            <polygon
              points="0,-160 145,95 -145,95"
              fill="#E4F2F5"
              fillOpacity="0.28"
              stroke="#2B6878"
              strokeOpacity="0.20"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polygon
              points="0,-105 95,62 -95,62"
              stroke="#315E46"
              strokeOpacity="0.16"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="-160" r="8" fill="#A84B24" fillOpacity="0.32" />
            <circle cx="145" cy="95" r="7" fill="#2B6878" fillOpacity="0.30" />
            <circle cx="-145" cy="95" r="7" fill="#E5B65D" fillOpacity="0.45" />
          </g>

          {/* Lower-Left Triad Geometry */}
          <g transform="translate(185, 815) rotate(16)">
            <polygon
              points="0,-145 130,85 -130,85"
              fill="#D8E9DC"
              fillOpacity="0.32"
              stroke="#315E46"
              strokeOpacity="0.18"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polygon
              points="0,-88 78,52 -78,52"
              stroke="#2B6878"
              strokeOpacity="0.15"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="-145" r="7" fill="#A84B24" fillOpacity="0.30" />
            <circle cx="130" cy="85" r="6" fill="#2B6878" fillOpacity="0.28" />
            <circle cx="-130" cy="85" r="6" fill="#E5B65D" fillOpacity="0.42" />
          </g>

          {/* Subtle Mid-Left Floating Triangle */}
          <g transform="translate(105, 340) rotate(-18)">
            <polygon
              points="0,-65 58,38 -58,38"
              stroke="#7A9484"
              strokeOpacity="0.20"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="-65" r="4.5" fill="#E5B65D" fillOpacity="0.40" />
            <circle cx="58" cy="38" r="4" fill="#2B6878" fillOpacity="0.30" />
            <circle cx="-58" cy="38" r="4" fill="#A84B24" fillOpacity="0.28" />
          </g>
        </svg>
      </div>
      {children}

      {/* Minimal Creator Credit Footer */}
      <footer className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 md:px-8 pb-6 sm:pb-8 pt-2 relative z-10">
        <div className="border-t border-light-outline-variant/80 pt-4 sm:pt-5 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-1.5 sm:gap-2 text-light-on-surface-variant text-center sm:text-left">
          <span
            data-design-text-token="label-sm"
            className="font-mono text-label-sm uppercase tracking-wide"
          >
            TRIAD LAB · GUITAR TRIAD TRAINER
          </span>
          <div className="flex flex-col items-center sm:items-end gap-1 sm:text-right">
            <a
              href="https://www.instagram.com/wenasea/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-label-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              <span>{t('footer.createdBy')}</span>
              <span className="font-semibold text-light-on-surface">@wenasea</span>
            </a>
            <a
              href="https://www.instagram.com/paolomurillor/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-label-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              <span>{t('footer.inspiredBy')}</span>
              <span className="font-semibold text-light-on-surface">@paolomurillor</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
