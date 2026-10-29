export const passwordRules = [
  { label: 'Tối thiểu 8 ký tự', test: (v: string) => v.length >= 8 },
  { label: 'Có chữ cái viết hoa', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'Có chữ cái viết thường', test: (v: string) => /[a-z]/.test(v) },
  { label: 'Có chữ số', test: (v: string) => /\d/.test(v) },
  { label: 'Không có khoảng trắng', test: (v: string) => v.length > 0 && /^\S+$/.test(v) },
];

export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());