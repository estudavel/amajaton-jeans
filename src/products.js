export const products = [
  { id: 'cerejas', name: 'Short Cerejas', style: 'bordados', wash: 'Azul claro', position: '50% 58%', alt: 'Short azul claro com bordados de cerejas vermelhas e barra dobrada' },
  { id: 'constelacao', name: 'Short Constelação', style: 'bordados', wash: 'Grafite', position: '50% 61%', alt: 'Short grafite com estrelas bordadas, fivela dourada e barra dobrada' },
  { id: 'ramos', name: 'Short Ramos', style: 'bordados', wash: 'Índigo', position: '50% 67%', alt: 'Shorts índigo com ramos bordados em fio claro e cinto de cordão branco' },
  { id: 'luna', name: 'Short Luna', style: 'lisos', wash: 'Azul claro', position: '50% 74%', alt: 'Short liso azul claro com botões dourados e cinto fino' },
  { id: 'coracoes', name: 'Short Corações Coloridos', style: 'bordados', wash: 'Azul médio', position: '50% 59%', alt: 'Short azul médio com pequenos corações de várias cores e fivela em forma de coração' },
  { id: 'coracoes-preto', name: 'Short Corações Dourados', style: 'bordados', wash: 'Preto', position: '50% 61%', alt: 'Short preto com corações dourados e cinto de fivela' },
  { id: 'essencial-preto', name: 'Short Essencial Preto', style: 'lisos', wash: 'Preto', position: '50% 58%', alt: 'Short liso preto com bolsos frontais e cinto com fivela em forma de coração' },
  { id: 'grafite', name: 'Short Grafite', style: 'lisos', wash: 'Grafite', position: '60% 50%', alt: 'Shorts grafite lisos com fivela dourada, fotografados sobre tecido claro' },
  { id: 'indigo', name: 'Short Índigo', style: 'lisos', wash: 'Índigo', position: '50% 59%', alt: 'Short índigo liso com barra dobrada e cinto com fivela' },
  { id: 'azul-dia', name: 'Short Azul do Dia', style: 'lisos', wash: 'Azul claro', position: '50% 59%', alt: 'Short liso azul claro com bolsos frontais e barra dobrada' },
];

export const filters = [
  { id: 'todos', label: 'Todos os modelos' },
  { id: 'bordados', label: 'Bordados' },
  { id: 'lisos', label: 'Lisos' },
];

export function styleLabel(style) {
  return style === 'bordados' ? 'Bordado' : 'Liso';
}
