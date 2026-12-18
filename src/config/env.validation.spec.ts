import { validateEnv } from './env.validation';

describe('validateEnv', () => {
  it('applies defaults and parses CORS origins', () => {
    const config = validateEnv({ CORS_ORIGINS: 'http://a.test, http://b.test' });
    expect(config.PORT).toBe(3000);
    expect(config.CORS_ORIGINS).toEqual(['http://a.test', 'http://b.test']);
  });

  it('rejects invalid values', () => {
    expect(() => validateEnv({ PORT: 'not-a-number' })).toThrow(/PORT/);
    expect(() => validateEnv({ JWT_ACCESS_SECRET: 'short' })).toThrow(/JWT_ACCESS_SECRET/);
  });
});
