import { useWindowDimensions } from 'react-native';

// Cover screens on foldables can be narrower than a typical phone.
export const COMPACT_MAX_WIDTH = 360;
// Unfolded foldables and small tablets should use the split list + detail layout.
export const WIDE_LAYOUT_MIN_WIDTH = 600;
export const CONTENT_MAX_WIDTH = 760;

export function useAppLayout() {
  const { width, height } = useWindowDimensions();
  const isCompact = width < COMPACT_MAX_WIDTH;
  const isWideLayout = width >= WIDE_LAYOUT_MIN_WIDTH;
  const isLandscape = width > height;
  const horizontalPadding = isCompact ? 10 : 16;

  return {
    width,
    height,
    isCompact,
    isWideLayout,
    isLandscape,
    horizontalPadding,
  };
}
