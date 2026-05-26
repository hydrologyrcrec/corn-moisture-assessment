import { Pressable, Text } from 'react-native'
import { router } from 'expo-router'
import type { SettingsOption } from '../types/settings'

type Props = {
  option: SettingsOption
}

export function SettingsOptionRow({ option }: Props) {
  return (
    <Pressable
      onPress={() => router.push(option.navigateTo)}
      style={{
        paddingVertical: 8,
        paddingHorizontal: 8,
      }}
    >
      <Text
        style={{
          fontSize: 18,
          fontWeight: '600',
          color: '#111',
        }}
      >
        {option.label}
      </Text>
    </Pressable>
  )
}
