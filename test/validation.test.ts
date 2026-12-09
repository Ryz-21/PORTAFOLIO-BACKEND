import { describe, expect, it } from 'vitest';
import { createMessageSchema } from '../src/utils/validation';

describe('createMessageSchema', () => {
  it('acepta un mensaje valido', () => {
    const parsed = createMessageSchema.safeParse({
      name: 'Ana',
      email: 'ana@empresa.pe',
      content: 'Quiero cotizar uniformes para 40 personas.',
    });

    expect(parsed.success).toBe(true);
  });

  it('rechaza un email invalido', () => {
    const parsed = createMessageSchema.safeParse({
      name: 'Ana',
      email: 'no-es-un-email',
      content: 'Hola',
    });

    expect(parsed.success).toBe(false);
  });

  it('rechaza mas de 1000 caracteres de contenido', () => {
    const parsed = createMessageSchema.safeParse({
      name: 'Ana',
      email: 'ana@empresa.pe',
      content: 'x'.repeat(1001),
    });

    expect(parsed.success).toBe(false);
  });
});
