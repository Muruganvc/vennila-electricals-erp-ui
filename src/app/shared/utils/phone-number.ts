export const TEN_DIGIT_PHONE_NUMBER_PATTERN = /^\d{10}$/;

export const sanitizePhoneNumber = (value: string): string => value.replace(/\D/g, '').slice(0, 10);

export const isTenDigitPhoneNumber = (value: string): boolean =>
  TEN_DIGIT_PHONE_NUMBER_PATTERN.test(value);
