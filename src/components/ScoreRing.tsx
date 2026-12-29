import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'

interface ScoreRingProps {
  score: number
  color: string
  size?: number
}

export function ScoreRing({ score, color, size = 84 }: ScoreRingProps) {
  const strokeWidth = 8
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const progress = Math.max(0, Math.min(100, score)) / 100
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <View
      style={[styles.wrapper, { width: size, height: size }]}
      accessibilityLabel={`Health score ${score} out of 100`}
    >
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#e8ede5"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.scoreNumber}>{score}</Text>
        <Text style={styles.scoreUnit}>/100</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#193d33',
    lineHeight: 24,
  },
  scoreUnit: {
    fontSize: 10,
    fontWeight: '600',
    color: '#819088',
  },
})
