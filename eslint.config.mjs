import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // As imagens são servidas sem otimização (next.config: images.unoptimized), então <img> é intencional.
      '@next/next/no-img-element': 'off',
      // Pendências conhecidas: exigem revisão de comportamento dos efeitos, não só de estilo.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/purity': 'warn',
    },
  },
  {
    ignores: ['.next/**', '.next-verification/**', 'node_modules/**', 'docs/**', 'public/**'],
  },
]

export default eslintConfig
