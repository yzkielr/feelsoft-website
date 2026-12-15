import { inquiryUrl } from '../dist/core.js';

export function syncContact(doc) {
  for (const button of doc.querySelectorAll('header [data-order="kids"], .shipping [data-order], .faq [data-order], .closing [data-order]')) {
    const link = doc.createElement('a');
    for (const attr of button.attributes) if (!['type', 'data-order'].includes(attr.name)) link.setAttribute(attr.name, attr.value);
    link.innerHTML = button.innerHTML;
    link.dataset.contact = button.closest('.shipping') ? 'shipping' : 'general';
    button.replaceWith(link);
  }
  for (const link of doc.querySelectorAll('a[data-contact], a[href^="https://wa.me/"]')) {
    if (link.id === 'detail-specs-contact') continue;
    link.dataset.contact ||= 'general';
    link.href = inquiryUrl({ topic: link.dataset.contact });
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (link.classList.contains('button') || link.classList.contains('text-link')) link.classList.add('button-whatsapp');
  }
}
