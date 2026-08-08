import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Platform, RefreshControl } from 'react-native';

import { colors as dsColors } from '@/constants/Theme';

const PULL_THRESHOLD = 56;
const MAX_PULL = 88;

type Options = {
  refreshing: boolean;
  onRefresh: () => void;
  tintColor?: string;
};

export function usePullToRefresh({
  refreshing,
  onRefresh,
  tintColor = dsColors.yellow,
}: Options) {
  const isWeb = Platform.OS === 'web';
  const touchStartY = useRef<number | null>(null);
  const scrollY = useRef(0);
  const pastThreshold = useRef(false);
  const [translateY] = useState(() => new Animated.Value(0));
  const [spinnerOpacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!isWeb || refreshing) return;
    Animated.timing(spinnerOpacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [refreshing, isWeb, spinnerOpacity]);

  const getY = (e: any): number => {
    const touches = e?.nativeEvent?.touches;
    const changed = e?.nativeEvent?.changedTouches;
    return (
      touches?.[0]?.clientY ??
      changed?.[0]?.clientY ??
      e?.nativeEvent?.clientY ??
      e?.nativeEvent?.pageY ??
      0
    );
  };

  const onScroll = useCallback(
    (e: any) => {
      if (isWeb) scrollY.current = e.nativeEvent.contentOffset.y;
    },
    [isWeb]
  );

  const onTouchStart = useCallback(
    (e: any) => {
      if (!isWeb || scrollY.current > 0) return;
      touchStartY.current = getY(e);
      pastThreshold.current = false;
    },
    [isWeb]
  );

  const onTouchMove = useCallback(
    (e: any) => {
      if (!isWeb || touchStartY.current == null) return;
      if (scrollY.current > 0) {
        touchStartY.current = null;
        translateY.setValue(0);
        spinnerOpacity.setValue(0);
        return;
      }
      const delta = getY(e) - touchStartY.current;
      if (delta > 0) {
        const next = Math.min(delta, MAX_PULL);
        pastThreshold.current = next >= PULL_THRESHOLD;
        translateY.setValue(next);
        spinnerOpacity.setValue(next / MAX_PULL);
      } else {
        translateY.setValue(0);
        spinnerOpacity.setValue(0);
      }
    },
    [isWeb, translateY, spinnerOpacity]
  );

  const endPull = useCallback(() => {
    if (!isWeb) return;
    touchStartY.current = null;
    const wasPast = pastThreshold.current;
    pastThreshold.current = false;
    if (wasPast && !refreshing) {
      spinnerOpacity.setValue(1);
      onRefresh();
    }
    Animated.timing(translateY, {
      toValue: 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [isWeb, refreshing, onRefresh, translateY, spinnerOpacity]);

  const gestureProps = isWeb
    ? {
        onScroll,
        onTouchStart,
        onTouchMove,
        onTouchEnd: endPull,
        onTouchCancel: endPull,
      }
    : {};

  const refreshControl = isWeb
    ? undefined
    : (
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={tintColor}
          colors={[tintColor]}
        />
      );

  const indicator = isWeb ? (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 20,
        alignSelf: 'center',
        opacity: spinnerOpacity,
      }}>
      <ActivityIndicator size="small" color={tintColor} />
    </Animated.View>
  ) : null;

  return {
    refreshControl,
    gestureProps,
    indicator,
    translateY,
    isWeb,
  };
}
