import { type SkImage, type Video } from '@shopify/react-native-skia';
import { Platform } from 'react-native';

const android = Platform.OS === 'android';

/**
 * The picture that is due, or null while the last one is still right.
 * An iPhone plays by the clock. Android goes one picture further each time it's asked, so it's asked only when due.
 */
export function pictureDue(video: Video, clock: number, drawn: number): SkImage | null {
  'worklet';
  if (android ? video.currentTime() > clock : video.currentTime() === drawn) return null;
  const picture = video.nextImage();
  if (!picture || !android) return picture;
  // Android uses the same memory again for the next picture
  const copy = picture.makeNonTextureImage();
  picture.dispose();
  return copy;
}
