import { describe, expect, it } from 'vitest';
import { urlSegura } from '../src/lib/url';

describe('urlSegura: solo deja pasar enlaces http(s)', () => {
  it('acepta http y https', () => {
    expect(urlSegura('https://phet.colorado.edu')).toBe('https://phet.colorado.edu');
    expect(urlSegura('http://ejemplo.edu.uy/guia.pdf')).toBe('http://ejemplo.edu.uy/guia.pdf');
  });
  it('rechaza javascript:, data:, vbscript:, mailto: y relativos', () => {
    for (const u of ['javascript:alert(document.cookie)', 'JavaScript:alert(1)', 'data:text/html,<script>alert(1)</script>',
      'vbscript:msgbox', 'mailto:a@b.uy', '/ruta/interna', 'ftp://x', ' javascript:alert(1)', '', null])
      expect(urlSegura(u as any), String(u)).toBeUndefined();
  });
});
