import { Text } from '@react-navigation/elements'
import { Image, Pressable } from 'react-native'
import { Href, useRouter } from 'expo-router'

export default function Feature(props: {
  name: string
  icon: any
  navigateTo?: Href
  isActive?: boolean
}) {
  const router = useRouter()

  return (
    <Pressable
      style={{
        flexDirection: 'column',
        alignItems: 'center',
        opacity: props.isActive ? 1 : 0.6,
      }}
      disabled={!props.navigateTo}
      onPress={() => props.navigateTo && router.push(props.navigateTo)}
    >
      <Image
        source={props.icon}
        style={{
          width: 24,
          height: 24,
          tintColor: props.isActive ? 'black' : '#555',
        }}
      />

      <Text
        style={{
          marginTop: 4,
          fontWeight: props.isActive ? '700' : '400',
          color: 'black',
        }}
      >
        {props.name}
      </Text>
    </Pressable>
  )
}
