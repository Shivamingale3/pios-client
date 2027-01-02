import * as Haptics from 'expo-haptics';

// A phone without vibration, or with it turned off, simply stays still
const ignore = () => undefined;

/** A key was pressed. */
export const feelTap = () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(ignore);

/** The app unlocked. */
export const feelWake = () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(ignore);

/** The PIN was wrong. */
export const feelWrong = () =>
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(ignore);
