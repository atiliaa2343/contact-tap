import { validateEmail, validatePassword } from '../validation';

describe('validateEmail', () => {
  const validCases = ['a@b.com', 'jordan.ellis@contact-tap.app', 'x@y.co'];
  const invalidCases = ['', 'not-an-email', 'a@b', 'a@.com', '@b.com', 'a b@c.com'];

  test.each(validCases)('accepts %s', (email) => {
    expect(validateEmail(email)).toBeNull();
  });

  test.each(invalidCases)('rejects %s', (email) => {
    expect(validateEmail(email)).toBe('Enter a valid email address.');
  });
});

describe('validatePassword', () => {
  const validCases = ['abcd1234', 'P4ssword', '12345678a'];
  const invalidCases: [string, string][] = [
    ['', 'Password must be at least 8 characters.'],
    ['short1', 'Password must be at least 8 characters.'],
    ['alllettersnodigit', 'Password needs at least one number.'],
    ['12345678', 'Password needs at least one letter.'],
  ];

  test.each(validCases)('accepts %s', (password) => {
    expect(validatePassword(password)).toBeNull();
  });

  test.each(invalidCases)('rejects %s with %s', (password, message) => {
    expect(validatePassword(password)).toBe(message);
  });
});
