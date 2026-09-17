import { Text, View } from 'react-native'

export default function InstructionList({ items }: { items: string[] }) {
  return (
    <View style={{ gap: 8 }}>
      {items.map((item, index) => (
        <View key={item} style={{ flexDirection: 'row', gap: 8 }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: 'black' }}>
            {index + 1}.
          </Text>
          <Text
            style={{ flex: 1, fontSize: 15, color: 'black', lineHeight: 21 }}
          >
            {item}
          </Text>
        </View>
      ))}
    </View>
  )
}
