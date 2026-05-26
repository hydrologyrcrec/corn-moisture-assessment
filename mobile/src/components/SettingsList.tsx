import { View } from 'react-native'
import { settingsOptions } from '@/constants/AppConstants'
import { SettingsOptionRow } from './SettingsOptionRow'

export function SettingsList() {
  return (
    <View
      style={{
        paddingTop: 16,
      }}
    >
      {settingsOptions.map((option) => (
        <View key={option.id}>
          <SettingsOptionRow option={option} />

          <View
            style={{
              height: 1,
              backgroundColor: '#E5E7EB',
              marginHorizontal: 0,
            }}
          />
        </View>
      ))}
    </View>
  )
}
