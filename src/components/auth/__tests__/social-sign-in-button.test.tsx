import { Platform } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SocialSignInButton } from '../social-sign-in-button';

describe('SocialSignInButton', () => {
  afterEach(() => {
    Platform.OS = 'ios';
  });

  test('renders the Apple button on iOS', () => {
    Platform.OS = 'ios';
    render(<SocialSignInButton provider="apple" onPress={() => {}} />);

    expect(screen.getByText('Sign in with Apple')).toBeTruthy();
  });

  test('renders nothing for the Apple button on Android', () => {
    Platform.OS = 'android';
    render(<SocialSignInButton provider="apple" onPress={() => {}} />);

    expect(screen.queryByText('Sign in with Apple')).toBeNull();
  });

  test('renders the Google button regardless of platform', () => {
    Platform.OS = 'android';
    render(<SocialSignInButton provider="google" onPress={() => {}} />);

    expect(screen.getByText('Continue with Google')).toBeTruthy();
  });

  test('calls onPress when tapped', () => {
    const onPress = jest.fn();
    render(<SocialSignInButton provider="google" onPress={onPress} />);

    fireEvent.press(screen.getByText('Continue with Google'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('does not call onPress when disabled', () => {
    const onPress = jest.fn();
    render(<SocialSignInButton provider="google" onPress={onPress} disabled />);

    fireEvent.press(screen.getByText('Continue with Google'));

    expect(onPress).not.toHaveBeenCalled();
  });
});
