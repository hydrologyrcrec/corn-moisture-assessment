import { Button, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'

import InfoSection from './ui/info/InfoSection'
import InstructionList from './ui/info/InstructionList'
import ExampleCaptureCard from './ui/info/ExampleCaptureCard'

const beforeCaptureItems = [
  'Break the corn ear from the middle to expose the kernels clearly.',
  'Hold the phone approximately 25 cm (10 inches) away from the corn ear.',
  'Ensure the kernels are clearly visible and in focus.',
  'Capture the image under good lighting conditions.',
  'Avoid shadows, blur, or obstructed views.',
]

const howToUseItems = [
  'Prepare the corn ear by breaking it from the center.',
  'Press the Capture button.',
  'Align the exposed kernels within the camera frame.',
  'Keep a steady distance of about 25 cm.',
  'Capture the image for moisture prediction.',
]

export default function InfoScreenContent() {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#f8fafc' }}
      contentContainerStyle={{
        padding: 20,
        paddingBottom: 120,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ marginBottom: 18 }}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a' }}>
          Corn Moisture Prediction Guide
        </Text>

        <Text
          style={{ marginTop: 8, fontSize: 15, color: 'black', lineHeight: 22 }}
        >
          This app estimates corn moisture content from captured corn ear images
          to support harvest and silage management decisions.
        </Text>
      </View>

      <ExampleCaptureCard />

      <InfoSection title="Before Capturing the Image">
        <InstructionList items={beforeCaptureItems} />
      </InfoSection>

      <InfoSection title="How to Use">
        <InstructionList items={howToUseItems} />
      </InfoSection>

      <View style={{ marginTop: 6 }}>
        <Button title="Go to Capture" onPress={() => router.push('/capture')} />
      </View>
    </ScrollView>
  )
}
