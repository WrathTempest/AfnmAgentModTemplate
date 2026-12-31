import { describe, it, expect } from 'vitest';
import { safeUrlEncode } from './safeUrlEncode';

describe('safeUrlEncode', () => {
  // ── Falsy inputs ──────────────────────────────────────────────────────────
  it('returns empty quoted string for empty string', () => {
    expect(safeUrlEncode('')).toBe('""');
  });

  // ── Regular paths (no file://) ────────────────────────────────────────────
  describe('regular paths', () => {
    it('wraps result in double quotes', () => {
      const result = safeUrlEncode('assets/image.png');
      expect(result.startsWith('"')).toBe(true);
      expect(result.endsWith('"')).toBe(true);
    });

    it('encodes spaces in a plain path', () => {
      const result = safeUrlEncode('assets/my image.png');
      expect(result).not.toContain(' ');
      expect(result).toContain('%20');
    });

    it('converts Windows backslashes to forward slashes', () => {
      const result = safeUrlEncode('assets\\sub\\file.png');
      expect(result).not.toContain('\\');
      expect(result).toContain('/');
    });

    it('returns the plain string wrapped in quotes when there are no special characters', () => {
      const plain = 'assets/image.png';
      const result = safeUrlEncode(plain);
      expect(result).toBe(`"${plain}"`);
    });

    it('leaves parentheses unencoded (quotes make them safe in CSS url())', () => {
      const result = safeUrlEncode('assets/image (1).png');
      expect(result).toContain('(');
      expect(result).toContain(')');
    });

    it('encodes # character in a plain path', () => {
      const result = safeUrlEncode('assets/my#file.png');
      expect(result).toContain('%23');
    });
  });

  // ── file:// URLs ──────────────────────────────────────────────────────────
  describe('file:// URLs', () => {
    it('preserves file:/// prefix inside quotes', () => {
      const result = safeUrlEncode('file:///home/user/image.png');
      expect(result).toContain('file:///');
    });

    it('encodes parentheses in a file:// path', () => {
      const result = safeUrlEncode('file:///home/user/image (1).png');
      expect(result).not.toContain('(');
      expect(result).not.toContain(')');
      expect(result).toContain('%28');
      expect(result).toContain('%29');
    });

    it('encodes spaces in a file:// path', () => {
      const result = safeUrlEncode('file:///home/user/my image.png');
      expect(result).not.toContain(' ');
      expect(result).toContain('%20');
    });

    it('does not double-encode an already-encoded file URL', () => {
      const encoded = 'file:///home/user/image%20name.png';
      const result = safeUrlEncode(encoded);
      expect(result).not.toContain('%2520');
      expect(result).toContain('%20');
    });

    it('converts backslashes to forward slashes in file URL path', () => {
      const result = safeUrlEncode('file:///C:\\Users\\file.png');
      expect(result).not.toContain('\\');
    });
  });
});
