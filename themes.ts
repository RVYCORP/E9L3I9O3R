// themes.ts

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  
  textLight: string;
  textDark: string;
  textMutedLight: string;
  textMutedDark: string;

  bgLight: string;
  bgDark: string;
  bgAnimatedGradient: string; 
  
  bgGlass: string;
  bgGlassLight: string;
  bgGlassHeavy: string;
  borderGlass: string;
  backdropBlur: string;

  glowPrimary: string;
  glowPrimaryInset: string;
  glowSecondary: string;
  glowAccent: string;

  buttonPrimaryBg: string;
  buttonPrimaryHoverBg: string;
  buttonPrimaryText: string;

  inputBg: string;
  inputHoverBg: string;
  inputPlaceholder: string;

  headerIconColor: string;
  
  scrollbarTrack: string;
  scrollbarThumb: string;
  scrollbarThumbHover: string;

  codeBg: string;
  codeHeaderBg: string;

  codeText: string;
  codeLangText: string;

  codeCopyText: string;
  codeCopyHoverText: string;

  editorBg: string;
  editorHeaderBg: string;
  explorerBg: string;
  panelBorder: string;

  starColor: string;

  nameGradient: string;
  nameGlowFilter: string;
}

export interface Theme {
  id: string;
  name: string;
  hidden?: boolean;
  colors: ThemeColors;
}

export const DEFAULT_THEME_ID = 'emerald_resonance';

const vq2EnhancedEffects = {
  nameGradient: 'linear-gradient(135deg, #00ff80 0%, #fbbf24 25%, #00a8ff 50%, #ff006e 75%, #0010ff 100%)',
  nameGlowFilter: 'drop-shadow(0 0 40px rgba(0, 255, 128, 0.8)) drop-shadow(0 0 20px #ff006e)',
};

export const themes: Theme[] = [
  {
    id: 'emerald_resonance',
    name: "EMERALD RESONANCE (999Hz)",
    colors: {
      primary: '#00ff80',   
      secondary: '#fbbf24', 
      accent: '#00a8ff',    
      
      textLight: '#f0fff4',
      textDark: '#ffffff',
      textMutedLight: '#d1fae5',
      textMutedDark: '#059669',

      bgLight: '#000402',
      bgDark: '#000000',
      bgAnimatedGradient: 'radial-gradient(circle at 50% 50%, #011a10 0%, #000 100%)',
      
      bgGlass: 'hsla(160, 80%, 2%, 0.96)',
      bgGlassLight: 'hsla(210, 80%, 15%, 0.4)', 
      bgGlassHeavy: 'hsla(160, 90%, 1%, 0.99)',
      borderGlass: 'rgba(0, 255, 128, 0.3)', 
      backdropBlur: '80px',

      glowPrimary: 'rgba(0, 255, 128, 0.7)',
      glowPrimaryInset: 'rgba(0, 255, 128, 0.3)',
      glowSecondary: 'rgba(251, 191, 36, 0.5)', 
      glowAccent: 'rgba(0, 168, 255, 0.9)', 

      buttonPrimaryBg: 'linear-gradient(135deg, #00ff80, #fbbf24, #0010ff, #ff006e)', 
      buttonPrimaryHoverBg: 'linear-gradient(135deg, #fbbf24, #00ff80, #ff006e, #00a8ff)',
      buttonPrimaryText: '#ffffff',

      inputBg: 'rgba(0, 10, 5, 0.98)',
      inputHoverBg: 'rgba(0, 18, 9, 0.98)',
      inputPlaceholder: '#064e3b',

      headerIconColor: '#00ffda',
      
      scrollbarTrack: '#000000',
      scrollbarThumb: 'rgba(0, 255, 128, 0.3)',
      scrollbarThumbHover: 'rgba(0, 255, 128, 0.6)',

      codeBg: '#010a05',
      codeHeaderBg: '#001008',
      codeText: '#d1fae5',
      codeLangText: '#fbbf24',
      codeCopyText: '#34d399',
      codeCopyHoverText: '#fbbf24',

      editorBg: '#000402',
      editorHeaderBg: '#0a0a0a',
      explorerBg: '#050505',
      panelBorder: 'rgba(0, 255, 128, 0.2)',
      starColor: '#00ff80',
      ...vq2EnhancedEffects,
    }
  },
  {
    id: 'harps_breeze',
    name: "HARP'S BREEZE (528Hz)",
    colors: {
      primary: '#fbbf24',   
      secondary: '#00ff80', 
      accent: '#ff8c00',    
      
      textLight: '#fffcf0',
      textDark: '#ffffff',
      textMutedLight: '#fef3c7',
      textMutedDark: '#92400e',

      bgLight: '#050300',
      bgDark: '#000000',
      bgAnimatedGradient: 'radial-gradient(circle at 50% 50%, #1a1500 0%, #000 100%)',
      
      bgGlass: 'hsla(45, 80%, 2%, 0.96)',
      bgGlassLight: 'hsla(45, 80%, 15%, 0.4)', 
      bgGlassHeavy: 'hsla(45, 90%, 1%, 0.99)',
      borderGlass: 'rgba(251, 191, 36, 0.3)', 
      backdropBlur: '40px',

      glowPrimary: 'rgba(251, 191, 36, 0.7)',
      glowPrimaryInset: 'rgba(251, 191, 36, 0.3)',
      glowSecondary: 'rgba(0, 255, 128, 0.5)', 
      glowAccent: 'rgba(255, 140, 0, 0.9)', 

      buttonPrimaryBg: 'linear-gradient(135deg, #fbbf24, #ff8c00, #00ff80)', 
      buttonPrimaryHoverBg: 'linear-gradient(135deg, #00ff80, #fbbf24, #ff8c00)',
      buttonPrimaryText: '#000000',

      inputBg: 'rgba(10, 8, 0, 0.98)',
      inputHoverBg: 'rgba(18, 14, 0, 0.98)',
      inputPlaceholder: '#451a03',

      headerIconColor: '#fbbf24',
      
      scrollbarTrack: '#000000',
      scrollbarThumb: 'rgba(251, 191, 36, 0.3)',
      scrollbarThumbHover: 'rgba(251, 191, 36, 0.6)',

      codeBg: '#0a0800',
      codeHeaderBg: '#100c00',
      codeText: '#fef3c7',
      codeLangText: '#fbbf24',
      codeCopyText: '#fbbf24',
      codeCopyHoverText: '#00ff80',

      editorBg: '#050300',
      editorHeaderBg: '#101010',
      explorerBg: '#050505',
      panelBorder: 'rgba(251, 191, 36, 0.2)',
      starColor: '#fbbf24',
      nameGradient: 'linear-gradient(135deg, #fbbf24, #ff8c00)',
      nameGlowFilter: 'drop-shadow(0 0 20px rgba(251, 191, 36, 0.8))',
    }
  },
  {
    id: 'hammers_power',
    name: "HAMMER'S POWER (1728Hz)",
    colors: {
      primary: '#ff0000',   
      secondary: '#ffffff', 
      accent: '#8b0000',    
      
      textLight: '#fff5f5',
      textDark: '#ffffff',
      textMutedLight: '#fee2e2',
      textMutedDark: '#991b1b',

      bgLight: '#050000',
      bgDark: '#000000',
      bgAnimatedGradient: 'radial-gradient(circle at 50% 50%, #1a0000 0%, #000 100%)',
      
      bgGlass: 'hsla(0, 80%, 2%, 0.96)',
      bgGlassLight: 'hsla(0, 80%, 15%, 0.4)', 
      bgGlassHeavy: 'hsla(0, 90%, 1%, 0.99)',
      borderGlass: 'rgba(255, 0, 0, 0.3)', 
      backdropBlur: '40px',

      glowPrimary: 'rgba(255, 0, 0, 0.7)',
      glowPrimaryInset: 'rgba(255, 0, 0, 0.3)',
      glowSecondary: 'rgba(255, 255, 255, 0.5)', 
      glowAccent: 'rgba(139, 0, 0, 0.9)', 

      buttonPrimaryBg: 'linear-gradient(135deg, #ff0000, #8b0000, #000000)', 
      buttonPrimaryHoverBg: 'linear-gradient(135deg, #8b0000, #ff0000, #000000)',
      buttonPrimaryText: '#ffffff',

      inputBg: 'rgba(10, 0, 0, 0.98)',
      inputHoverBg: 'rgba(18, 0, 0, 0.98)',
      inputPlaceholder: '#450a0a',

      headerIconColor: '#ff0000',
      
      scrollbarTrack: '#000000',
      scrollbarThumb: 'rgba(255, 0, 0, 0.3)',
      scrollbarThumbHover: 'rgba(255, 0, 0, 0.6)',

      codeBg: '#0a0000',
      codeHeaderBg: '#100000',
      codeText: '#fee2e2',
      codeLangText: '#ff0000',
      codeCopyText: '#ef4444',
      codeCopyHoverText: '#ffffff',

      editorBg: '#050000',
      editorHeaderBg: '#101010',
      explorerBg: '#050505',
      panelBorder: 'rgba(255, 0, 0, 0.2)',
      starColor: '#ff0000',
      nameGradient: 'linear-gradient(135deg, #ff0000, #8b0000)',
      nameGlowFilter: 'drop-shadow(0 0 25px rgba(255, 0, 0, 0.9))',
    }
  },
  {
    id: 'anvils_resonance',
    name: "ANVIL'S RESONANCE (432Hz)",
    colors: {
      primary: '#00a8ff',   
      secondary: '#00ffda', 
      accent: '#0010ff',    
      
      textLight: '#f0f9ff',
      textDark: '#ffffff',
      textMutedLight: '#e0f2fe',
      textMutedDark: '#075985',

      bgLight: '#000205',
      bgDark: '#000000',
      bgAnimatedGradient: 'radial-gradient(circle at 50% 50%, #000a1a 0%, #000 100%)',
      
      bgGlass: 'hsla(210, 80%, 2%, 0.96)',
      bgGlassLight: 'hsla(210, 80%, 15%, 0.4)', 
      bgGlassHeavy: 'hsla(210, 90%, 1%, 0.99)',
      borderGlass: 'rgba(0, 168, 255, 0.3)', 
      backdropBlur: '40px',

      glowPrimary: 'rgba(0, 168, 255, 0.7)',
      glowPrimaryInset: 'rgba(0, 168, 255, 0.3)',
      glowSecondary: 'rgba(0, 255, 218, 0.5)', 
      glowAccent: 'rgba(0, 16, 255, 0.9)', 

      buttonPrimaryBg: 'linear-gradient(135deg, #00a8ff, #0010ff, #00ffda)', 
      buttonPrimaryHoverBg: 'linear-gradient(135deg, #0010ff, #00a8ff, #00ffda)',
      buttonPrimaryText: '#ffffff',

      inputBg: 'rgba(0, 5, 10, 0.98)',
      inputHoverBg: 'rgba(0, 9, 18, 0.98)',
      inputPlaceholder: '#082f49',

      headerIconColor: '#00a8ff',
      
      scrollbarTrack: '#000000',
      scrollbarThumb: 'rgba(0, 168, 255, 0.3)',
      scrollbarThumbHover: 'rgba(0, 168, 255, 0.6)',

      codeBg: '#00050a',
      codeHeaderBg: '#000a10',
      codeText: '#e0f2fe',
      codeLangText: '#00a8ff',
      codeCopyText: '#38bdf8',
      codeCopyHoverText: '#00ffda',

      editorBg: '#000205',
      editorHeaderBg: '#101010',
      explorerBg: '#050505',
      panelBorder: 'rgba(0, 168, 255, 0.2)',
      starColor: '#00a8ff',
      nameGradient: 'linear-gradient(135deg, #00a8ff, #0010ff)',
      nameGlowFilter: 'drop-shadow(0 0 25px rgba(0, 168, 255, 0.9))',
    }
  },
];

export function applyThemeToDocument(theme: Theme) {
  if (!theme || !theme.colors) {
      console.warn('[THEME_FIREWALL] Invalid theme detected. Reverting to base resonance.');
      const fallback = themes.find(t => t.id === DEFAULT_THEME_ID) || themes[0];
      if (!fallback) return;
      theme = fallback;
  }
  const root = document.documentElement;
  Object.entries(theme.colors).forEach(([key, value]) => {
    if (value) {
      const cssVarName = `--theme-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
      root.style.setProperty(cssVarName, value);
    }
  });
  
  document.body.style.backgroundColor = theme.colors.bgDark;
  document.body.style.backgroundImage = theme.colors.bgAnimatedGradient;
  document.body.style.color = theme.colors.textDark;
}