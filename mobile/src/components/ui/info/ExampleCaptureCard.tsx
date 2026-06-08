import { Image, Text, View } from 'react-native'

export default function ExampleCaptureCard() {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 16, fontWeight: '700', marginBottom: 8 }}>
        Example Capture
      </Text>

      <Image
        source={require('@/assets/images/example-corn-capture.jpg')}
        style={{
          width: '100%',
          height: 220,
          borderRadius: 16,
          backgroundColor: '#e5e7eb',
        }}
        resizeMode="cover"
      />

      <Text
        style={{ marginTop: 8, fontSize: 13, color: '#64748b', lineHeight: 19 }}
      >
        Use this as a reference for distance, lighting, and kernel visibility.
      </Text>
    </View>
  )
}
