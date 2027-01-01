import { Redirect } from 'expo-router';

/** A link from outside never opens a screen by itself. */
export default function NotFound() {
  return <Redirect href="/" />;
}
