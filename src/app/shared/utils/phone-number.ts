export const TEN_DIGIT_PHONE_NUMBER_PATTERN = /^\d{10}$/;

export const isTenDigitPhoneNumber = (value: string): boolean =>
  TEN_DIGIT_PHONE_NUMBER_PATTERN.test(value);
