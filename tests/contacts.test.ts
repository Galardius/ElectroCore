import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  extractTelLinks,
  extractWhatsappHref,
} from '../src/features/contacts/contactLinks.ts';

describe('contactLinks', () => {
  it('splits dual phone numbers into separate tel: links and preserves star codes', () => {
    assert.deepEqual(extractTelLinks('*4971 / 03-7214400'), [
      { display: '*4971', href: 'tel:*4971' },
      { display: '03-7214400', href: 'tel:037214400' },
    ]);
    assert.deepEqual(extractTelLinks('09-7642828 / 09-7642800'), [
      { display: '09-7642828', href: 'tel:097642828' },
      { display: '09-7642800', href: 'tel:097642800' },
    ]);
  });

  it('filters out dummy all-zero phone numbers', () => {
    assert.deepEqual(extractTelLinks('000-0000000'), []);
    assert.deepEqual(extractTelLinks('000-0000000 / 050-1234567'), [
      { display: '050-1234567', href: 'tel:0501234567' },
    ]);
  });

  it('filters out dummy WhatsApp numbers and formats valid ones', () => {
    assert.equal(extractWhatsappHref('972000000000'), null);
    assert.equal(extractWhatsappHref('000-0000000'), null);
    assert.equal(extractWhatsappHref(undefined), null);
    assert.equal(extractWhatsappHref('972-50-3390917'), 'https://wa.me/972503390917');
  });
});
