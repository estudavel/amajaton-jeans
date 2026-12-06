import { products, styleLabel } from './products.js';

export const whatsappNumber = '5581994877197';
export const whatsappLabel = '(81) 99487-7197';
export const selectionKey = 'amajaton:selecao';
export const contactMessage = 'Olá, Amajaton Jeans! Gostaria de saber mais sobre as peças e as condições de atacado.';

export function readSelection(storage) {
  try {
    const ids = JSON.parse((storage ?? globalThis.localStorage).getItem(selectionKey) ?? '[]');
    if (!Array.isArray(ids)) return [];
    const valid = new Set(products.map(product => product.id));
    return [...new Set(ids.filter(id => valid.has(id)))];
  } catch {
    return [];
  }
}

export function writeSelection(ids, storage) {
  try {
    (storage ?? globalThis.localStorage).setItem(selectionKey, JSON.stringify(ids));
  } catch {
    // A seleção continua disponível nesta página quando o armazenamento está bloqueado.
  }
}

export function orderMessage(selected) {
  const items = selected.map(product => `• ${product.name} (${styleLabel(product.style)}, ${product.wash})`);
  return [
    'Olá, Amajaton Jeans! Gostaria de fazer um pedido no atacado com estes modelos:',
    '',
    ...items,
    '',
    'Pode me informar a grade, a disponibilidade e as condições de atacado? Obrigada!',
  ].join('\n');
}

export function whatsappUrl(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
