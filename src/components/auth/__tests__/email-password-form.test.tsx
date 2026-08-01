import { fireEvent, render, screen } from '@testing-library/react-native';
import { EmailPasswordForm } from '../email-password-form';

const EMAIL_PLACEHOLDER = 'you@example.com';
const PASSWORD_PLACEHOLDER = 'At least 8 characters';

describe('EmailPasswordForm', () => {
  test('blocks submit and shows specific errors for invalid input', () => {
    const onSubmit = jest.fn();
    render(<EmailPasswordForm onSubmit={onSubmit} />);

    fireEvent.changeText(screen.getByPlaceholderText(EMAIL_PLACEHOLDER), 'not-an-email');
    fireEvent.press(screen.getByText('Create account'));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
    expect(screen.getByText('Password must be at least 8 characters.')).toBeTruthy();
  });

  test('calls onSubmit with trimmed values when input is valid', () => {
    const onSubmit = jest.fn();
    render(<EmailPasswordForm onSubmit={onSubmit} />);

    fireEvent.changeText(screen.getByPlaceholderText(EMAIL_PLACEHOLDER), '  jordan@example.com  ');
    fireEvent.changeText(screen.getByPlaceholderText(PASSWORD_PLACEHOLDER), 'abcd1234');
    fireEvent.press(screen.getByText('Create account'));

    expect(onSubmit).toHaveBeenCalledWith({ email: 'jordan@example.com', password: 'abcd1234' });
  });

  test('retains entered values after a failed validation attempt', () => {
    render(<EmailPasswordForm onSubmit={jest.fn()} />);

    fireEvent.changeText(screen.getByPlaceholderText(EMAIL_PLACEHOLDER), 'jordan@example.com');
    fireEvent.changeText(screen.getByPlaceholderText(PASSWORD_PLACEHOLDER), 'short');
    fireEvent.press(screen.getByText('Create account'));

    expect(screen.getByDisplayValue('jordan@example.com')).toBeTruthy();
    expect(screen.getByDisplayValue('short')).toBeTruthy();
  });

  test('shows a submit-time error message when passed', () => {
    render(
      <EmailPasswordForm
        onSubmit={jest.fn()}
        submitError="An account with this email already exists."
      />
    );

    expect(screen.getByText('An account with this email already exists.')).toBeTruthy();
  });

  test('does not call onSubmit while isSubmitting', () => {
    const onSubmit = jest.fn();
    render(<EmailPasswordForm onSubmit={onSubmit} isSubmitting />);

    fireEvent.press(screen.getByText('Creating account…'));

    expect(onSubmit).not.toHaveBeenCalled();
  });
});
