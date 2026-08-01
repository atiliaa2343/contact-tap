import { render, screen } from '@testing-library/react-native';
import { AuthTextField } from '../auth-text-field';

describe('AuthTextField', () => {
  test('renders the label', () => {
    render(<AuthTextField label="Email" value="" onChangeText={() => {}} />);

    expect(screen.getByText('Email')).toBeTruthy();
  });

  test('renders the current value', () => {
    render(
      <AuthTextField label="Email" value="jordan@example.com" onChangeText={() => {}} />
    );

    expect(screen.getByDisplayValue('jordan@example.com')).toBeTruthy();
  });

  test('renders no error text when no error is passed', () => {
    render(<AuthTextField label="Email" value="" onChangeText={() => {}} />);

    expect(screen.queryByText(/enter a valid email/i)).toBeNull();
  });

  test('renders the error message when passed', () => {
    render(
      <AuthTextField
        label="Email"
        value=""
        onChangeText={() => {}}
        error="Enter a valid email address."
      />
    );

    expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
  });
});
