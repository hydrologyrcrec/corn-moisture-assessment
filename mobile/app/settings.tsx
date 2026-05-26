import { View } from 'react-native'
import { SettingsList } from '@/src/components/SettingsList'

export default function SettingsScreen() {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#fff',
        paddingHorizontal: 12,
        paddingBottom: 100,
      }}
    >
      <SettingsList />
    </View>
  )
}
