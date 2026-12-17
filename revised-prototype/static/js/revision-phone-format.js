
// REVISED_REGISTRATION_PHONE_FORMAT

function formatRegistrationPhone(value) {
  const digits = value
    .replace(/\D/g, '')
    .slice(0, 11);

  if (digits.length <= 3) {
    return digits;
  }

  if (digits.length <= 7) {
    return (
      digits.slice(0, 3) +
      '-' +
      digits.slice(3)
    );
  }

  return (
    digits.slice(0, 3) +
    '-' +
    digits.slice(3, 7) +
    '-' +
    digits.slice(7, 11)
  );
}

keypadNumber = function (number) {
  const input = document.getElementById(activeKeypadTarget);

  if (!input) return;

  if (activeKeypadTarget === 'register-phone') {
    const digits = input.value.replace(/\D/g, '');

    if (digits.length < 11) {
      input.value = formatRegistrationPhone(
        digits + number
      );
    }

    return;
  }

  const maximum = Number(input.maxLength) || 20;

  if (input.value.length < maximum) {
    input.value += number;
  }
};

keypadClear = function () {
  const input = document.getElementById(activeKeypadTarget);

  if (!input) return;

  input.value =
    activeKeypadTarget === 'register-phone'
      ? '010'
      : '';
};

keypadBackspace = function () {
  const input = document.getElementById(activeKeypadTarget);

  if (!input) return;

  if (activeKeypadTarget === 'register-phone') {
    const digits = input.value.replace(/\D/g, '');

    if (digits.length > 3) {
      input.value = formatRegistrationPhone(
        digits.slice(0, -1)
      );
    }

    return;
  }

  input.value = input.value.slice(0, -1);
};
